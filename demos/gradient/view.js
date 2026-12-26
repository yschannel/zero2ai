// 3.1 梯度的 demo。在页面里写 <Demo name="gradient/nudge" />。
import { make, setup } from '../shelf/dom.js';
import { svg } from '../pixel/math.js';
import { H, W as WIDE } from '../nearest/math.js';
import { CELLS, KNOWN, KNOWN_Y, axes, cloneModel, fix, gradOf, stepDown } from '../plot/math.js';
import { biggest, canvasPic, choose, paint, plot, press, range, still, surface, ticker } from '../plot/dom.js';
import { G0, HILL_STARTS, NAMES, NEW6, RATE, SPOTS, START, TRUTH, cellName, hill, hillGrad, lossAt, report } from './math.js';
import { tr } from '../i18n/index.js';

const picture = (flat) => svg(Array.from({ length: H }, (_, r) => flat.slice(r * WIDE, (r + 1) * WIDE)));

// ---------- 拧一个旋钮 ----------
function nudge(root) {
  const a = axes({ x: [-0.5, 0.5], y: [0.6, 2.8], h: 210 });
  const $ = setup(root, `<div class="tabs" id="tabs"></div><div class="duo"><div class="still aim" id="pic"></div><div id="plot"></div></div>
    ${range('v', [-0.5, 0.5, 0.01], 0, tr`拧它`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'wide');
  let k = SPOTS[0];
  $('pic').innerHTML = `${picture(KNOWN[0])}<i class="mark" id="mark"></i>`;
  const draw = () => {
    const v = Number($('v').value), L = lossAt(k, v), s = (lossAt(k, v + 1e-5) - lossAt(k, v - 1e-5)) / 2e-5, now = KNOWN.map((x) => x[k]);
    $('vV').textContent = `${cellName(k)} = ${fix(v)}`;
    Object.assign($('mark').style, { left: `${((k % WIDE) / WIDE) * 100}%`, top: `${(Math.floor(k / WIDE) / H) * 100}%`, width: `${100 / WIDE}%`, height: `${100 / H}%` });
    $('plot').innerHTML = plot(a, { xs: [-0.5, 0, 0.5], ys: [1, 2], y: tr`损失`, label: tr`这个权重和损失的关系` }, `<path class="line" d="${a.path((x) => lossAt(k, x), 60)}"/>
      <path class="tan" d="M${a.X(v - 0.16)} ${a.Y(L - 0.16 * s)}L${a.X(v + 0.16)} ${a.Y(L + 0.16 * s)}"/><circle class="ball" cx="${a.X(v)}" cy="${a.Y(L)}" r="6"/>`);
    $('note').textContent = tr`损失 ${L.toFixed(3)}，斜率 ${fix(s)}。` + (Math.abs(s) < 1e-3 ? (now.some(Boolean) ? tr`这里已经平了，再拧也没什么用。` : tr`三张图在这一格都是 0，拧它没有任何用。`) : s < 0 ? tr`往大了拧，损失会降。` : tr`往大了拧，损失反而升，该往小了拧。`);
    press(tabs, SPOTS.indexOf(k));
  };
  const aim = (n) => { k = n; $('v').value = 0; draw(); };
  const tabs = [tr`香蕉亮的格子`, tr`苹果亮的格子`, tr`谁都不亮的`].map((t, i) => make('btn', t, () => aim(SPOTS[i])));
  $('tabs').append(...tabs);
  $('pic').addEventListener('click', (e) => { const r = $('pic').getBoundingClientRect(); aim(Math.min(H - 1, Math.floor(((e.clientY - r.top) / r.height) * H)) * WIDE + Math.min(WIDE - 1, Math.floor(((e.clientX - r.left) / r.width) * WIDE))); });
  $('v').addEventListener('input', draw);
  draw();
}

// ---------- 1584 个都拧一遍 ----------
function map(root) {
  const $ = setup(root, `<div class="acts"><button class="act" id="go" type="button">${tr`挨个拧一遍`}</button><button class="btn" id="flip" type="button" aria-pressed="false">${tr`取反方向`}</button></div>
    <div class="three">${NAMES.map((n, j) => `<figure>${canvasPic(`c${j}`)}<figcaption>${tr`${tr(n)}那一层`}</figcaption></figure>`).join('')}</div>
    <p class="keyline"><i class="plus"></i>${tr`正`}<i class="less"></i>${tr`负`}<b id="count"></b></p><p class="note tall" id="note" aria-live="polite"></p>`, 'wide');
  const top = biggest(...G0.W);
  let done = 0, sign = 1;
  const draw = () => {
    G0.W.forEach((g, j) => paint($(`c${j}`), g.map((v, k) => (j * CELLS + k < done ? sign * v : 0)), top));
    $('count').textContent = `${done} / ${3 * CELLS}`;
    $('flip').disabled = done < 3 * CELLS;
    $('flip').setAttribute('aria-pressed', String(sign < 0));
    $('note').textContent = done < 3 * CELLS ? tr`一格一个权重。拧一点，记下斜率，再拧下一个。` : sign > 0 ? tr`这就是梯度：每个权重一个斜率，排得和 W 一模一样。香蕉的形状是反着的，紫色是“往大了拧，损失会降”。` : tr`反过来看，每一层都浮出了自己要认的水果：黄色的该调大，紫色的该调小。`;
  };
  const t = ticker((dt) => { done = Math.min(3 * CELLS, done + Math.round(dt * 0.6)); draw(); return done < 3 * CELLS; });
  $('go').addEventListener('click', () => { t.stop(); sign = 1; done = still() ? 3 * CELLS : 0; draw(); if (!still()) t.start(); });
  $('flip').addEventListener('click', () => { sign = -sign; draw(); });
  draw();
  return () => t.stop();
}

// ---------- 蒙着眼下山 ----------
function descent(root) {
  const $ = setup(root, `<canvas class="hill" id="hill" role="img" aria-label="${tr`两个权重和损失组成的山谷，可以拖着转`}"></canvas>
    <div class="acts"><button class="act" id="go" type="button">${tr`朝反方向走一步`}</button><button class="btn" id="new" type="button">${tr`换个起点`}</button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const s = surface($('hill'), { f: hill, box: [[-2.4, 2.4], [-2.4, 2.4]], top: 2.9, names: ['w₀', 'w₁'], turn: 0.5 });
  let n = 0, trail = [HILL_STARTS[0]];
  const draw = () => {
    const at = trail.at(-1), g = hillGrad(...at), size = Math.hypot(...g), L = hill(...at);
    s.draw({ ball: at, trail, arrow: size > 0.06 ? [at, at.map((v, i) => v - (g[i] / size) * Math.min(0.9, 0.3 + size * 0.4))] : null });
    $('note').textContent = tr`损失 ${L.toFixed(2)}，走了 ${trail.length - 1} 步。` + (size < 0.06 ? (L < 0.9 ? tr`四周都平了，到底了。` : tr`四周也平了，可这是个浅坑，隔壁还有更深的。只看脚下，是看不出来的。`) : tr`白色箭头是梯度的反方向，也就是脚下最陡的下坡。`);
    $('go').disabled = size < 0.06;
  };
  $('go').addEventListener('click', () => { const at = trail.at(-1), g = hillGrad(...at); trail = [...trail, at.map((v, i) => v - 0.45 * g[i])]; draw(); });
  $('new').addEventListener('click', () => { n = (n + 1) % HILL_STARTS.length; trail = [HILL_STARTS[n]]; draw(); });
  draw();
  return s.stop;
}

// ---------- 真的走几步：看权重自己长出来 ----------
function grow(root) {
  const $ = setup(root, `<div class="acts"><button class="act" id="one" type="button">${tr`走 1 步`}</button><button class="btn" id="ten" type="button">${tr`走 10 步`}</button><button class="btn" id="zero" type="button">${tr`回到全 0`}</button></div>
    <div class="three">${NAMES.map((n, j) => `<figure>${canvasPic(`c${j}`)}<figcaption>${tr`${tr(n)}的权重`}</figcaption></figure>`).join('')}</div>
    <p class="ask small" id="loss" aria-live="polite"></p><p class="dim">${tr`6 张没见过的新图`}</p><div class="six" id="six"></div><p class="note tall" id="note"></p>`, 'wide');
  let m = cloneModel(START), n = 0, left = 0;
  const draw = () => {
    const { loss, guess } = report(m), hits = guess.filter((g, i) => g === TRUTH[i]).length;
    m.W.forEach((w, j) => paint($(`c${j}`), w, Math.max(0.0015, biggest(...m.W))));
    $('loss').innerHTML = tr`第 ${n} 步，损失 ${`<b>${loss.toFixed(3)}</b>`}`;
    $('six').innerHTML = NEW6.map((q, i) => `<div class="${n ? (guess[i] === TRUTH[i] ? 'ok' : 'no') : ''}"><div class="still">${picture(q)}</div><small>${n ? tr(NAMES[guess[i]]) : '?'}</small></div>`).join('');
    $('note').textContent = !n ? tr`权重全是 0，三个答案得分一样，等于乱猜。` : hits < 6 ? tr`才走 ${n} 步，新图就认对了 ${hits} 张。` : tr`6 张新图全认对了。没有人告诉它香蕉长什么样，权重是一步一步走出来的。`;
  };
  const t = ticker(() => { stepDown(m, gradOf(m, KNOWN, KNOWN_Y), RATE); n++; left--; draw(); return left > 0; });
  const go = (k) => { left = k; t.start(); };
  $('one').addEventListener('click', () => go(1));
  $('ten').addEventListener('click', () => go(10));
  $('zero').addEventListener('click', () => { t.stop(); m = cloneModel(START); n = 0; draw(); });
  draw();
  return () => t.stop();
}

const quiz = choose([
  { ask: 'W 是 (3, 528)，损失对 W 的梯度是什么 shape？', options: ['()', '(528,)', '(3, 528)'], right: 2, why: '每个权重都有自己的斜率，一个不多一个不少，所以和 W 一样大。' },
  { ask: '某个权重的梯度是 −2。想让损失变小，该怎么动它？', options: ['调大', '调小', '不动'], right: 0, why: '斜率是负的，说明往大了走是下坡。梯度的反方向，就是正方向。' },
  { ask: '某个权重的梯度是 −2，把它调大 0.01，损失大约变多少？', options: ['少 2', '少 0.02', '多 0.02'], right: 1, why: '斜率乘上走的距离：−2 × 0.01 = −0.02。只有走得很小时，这个算法才准。' },
  { ask: '所有参数的梯度都是 0，说明什么？', options: ['损失一定是最小的', '损失一定是 0', '脚下是平的，动一点点损失几乎不变'], right: 2, why: '平的地方可能是最深的谷底，也可能只是一个浅坑，甚至是山顶。' }
]);

export const mounts = { nudge, map, descent, grow, quiz };
