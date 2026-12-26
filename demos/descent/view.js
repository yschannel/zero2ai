// 5.3 梯度下降和学习率的 demo。在页面里写 <Demo name="descent/hop" />。
import { make, setup } from '../shelf/dom.js';
import { axes, clamp, fix } from '../plot/math.js';
import { choose, guess, plot, press, range, ticker } from '../plot/dom.js';
import { BEST, FLOOR, LIMIT, STEEP, factor, mse, ring, run, toy } from './math.js';
import { tr } from '../i18n/index.js';

// ---------- 一条山谷，步子大小自己调 ----------
function hop(root) {
  const a = axes({ x: [-3, 9], y: [0, 36], h: 210 });
  const $ = setup(root, `<div class="tabs" id="tabs"></div><div id="plot"></div>${range('lr', [0.01, 1.15, 0.01], 0.1, tr`学习率`)}<p class="ask small" id="val" aria-live="polite"></p><div class="acts"><button class="act" id="one" type="button">${tr`走一步`}</button><button class="btn" id="zero" type="button">${tr`回到起点`}</button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const MARKS = [0.01, 0.5, 0.9, 1.1];
  let ws = [0];
  const draw = () => {
    const lr = Number($('lr').value), q = factor(lr), w = ws.at(-1), inside = ws.filter((v) => v >= -3 && v <= 9);
    $('lrV').textContent = lr.toFixed(2);
    $('plot').innerHTML = plot(a, { xs: [0, 3, 6], ys: [0, 9, 25], x: 'w', y: tr`损失`, label: tr`(w − 3)² 的曲线和一路走过的点` }, `<path class="line" d="${a.path(toy)}"/><path class="hops" d="${a.line(inside.map((v) => [v, toy(v)]))}"/>${inside.map((v) => `<circle class="spot" cx="${a.X(v)}" cy="${a.Y(toy(v))}" r="3"/>`).join('')}${w >= -3 && w <= 9 ? `<circle class="ball" cx="${a.X(w)}" cy="${a.Y(toy(w))}" r="6"/>` : ''}`);
    $('val').innerHTML = `1 − 2×${lr.toFixed(2)} = <b>${fix(q)}</b>`;
    $('note').textContent = tr`走了 ${ws.length - 1} 步，离谷底 ${Math.abs(w - 3) > 99 ? '99+' : Math.abs(w - 3).toFixed(2)}。每走一步，距离就乘一次 ${fix(q)}。` + (Math.abs(q) < 0.02 ? tr`一步到底。` : q > 0 ? (q > 0.9 ? tr`太慢了。` : tr`稳稳地往下。`) : q > -1 ? tr`负号是说跳到了对面，不过越跳越近。` : tr`越跳越远，这就是发散。`);
    press(tabs, MARKS.indexOf(lr));
    $('one').disabled = Math.abs(w - 3) > 1e4;
  };
  const tabs = MARKS.map((v) => make('btn', String(v), () => { $('lr').value = v; ws = [0]; draw(); }));
  $('tabs').append(...tabs);
  $('lr').addEventListener('input', () => { ws = [0]; draw(); });
  $('one').addEventListener('click', () => { ws.push(3 + (ws.at(-1) - 3) * factor(Number($('lr').value))); draw(); });
  $('zero').addEventListener('click', () => { ws = [0]; draw(); });
  draw();
}

// ---------- 真的那只碗，从上往下看 ----------
function bowl(root) {
  const a = axes({ w: 320, h: 270, x: [-1, 7], y: [-3, 14], l: 30 }), b = axes({ w: 320, h: 130, x: [0, 100], y: [-0.7, 4], l: 30 });
  const RATES = [0.004, 0.05, 0.093, 0.105];
  const $ = setup(root, `<div class="tabs" id="tabs"></div><div id="top"></div><div id="low"></div><div class="acts"><button class="act" id="go" type="button"></button><button class="btn" id="one" type="button">${tr`走一步`}</button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let k = 1, n = 0, path = run(RATES[1], 100);
  const RINGS = [1, 5, 15, 35, 70, 120].map((c) => a.line(ring(STEEP, BEST, c)));
  const lg = (L) => clamp(Math.log10(L), -0.7, 4);
  const draw = () => {
    const now = path.slice(0, n + 1), [w, c] = path[n], L = mse(w, c), id = `clip${k}`;
    $('top').innerHTML = plot(a, { xs: [0, 3, 6], ys: [0, 6, 12], x: 'w', y: 'b', label: tr`从上往下看平方误差的碗，一圈一圈是等高线` }, `<clipPath id="${id}"><rect x="${a.l}" y="${a.t}" width="${a.w - a.l - a.r}" height="${a.h - a.t - a.b}"/></clipPath><g clip-path="url(#${id})">${RINGS.map((d) => `<path class="ring" d="${d}"/>`).join('')}<path class="hops" d="${a.line(now.map((p) => p.map((v) => clamp(v, -99, 99))))}"/>${now.map(([u, v]) => (Math.abs(u) < 99 ? `<circle class="spot" cx="${a.X(u)}" cy="${a.Y(v)}" r="2.2"/>` : '')).join('')}<path class="star" d="M${a.X(BEST[0]) - 6} ${a.Y(BEST[1])}h12M${a.X(BEST[0])} ${a.Y(BEST[1]) - 6}v12"/>${Math.abs(w) < 99 ? `<circle class="ball" cx="${a.X(w)}" cy="${a.Y(c)}" r="5"/>` : ''}</g>`);
    $('low').innerHTML = plot(b, { xs: [0, 50, 100], ys: [[0, '1'], [2, '100'], [4, '10⁴']], x: tr`步数`, y: tr`损失`, label: tr`损失随步数的变化` }, `<path class="faint" d="M${b.l} ${b.Y(lg(FLOOR))}H${b.w - b.r}"/><path class="gold" d="${b.line(now.map(([u, v], i) => [i, lg(mse(u, v))]))}"/>`);
    $('go').textContent = t.on ? tr`停` : n >= 100 ? tr`重来` : tr`连着走`;
    $('note').textContent = !n ? tr`绿十字是正规方程一步算出的答案。从 w = 0、b = 0 出发，看能不能走到。` : tr`第 ${n} 步，损失 ${L > 1e4 ? L.toExponential(1) : L.toFixed(3)}。` + [tr`方向对，就是太慢。`, tr`先快后慢：掉进谷里很快，沿着谷底慢慢挪。`, tr`先在陡的方向来回跳，开头反而慢，后面才追上来。`, tr`才大了一点点，就越跳越高，再也回不来。`][k];
    press(tabs, k);
  };
  const t = ticker((dt) => { wait -= dt; if (wait > 0) return true; wait = n < 12 ? 170 : 45; n++; if (n >= 100) t.on = false; draw(); return n < 100; });
  let wait = 0;
  const load = (i) => { t.stop(); k = i; n = 0; path = run(RATES[i], 100); draw(); };
  const tabs = RATES.map((v, i) => make('btn', String(v), () => load(i)));
  $('tabs').append(...tabs);
  $('go').addEventListener('click', () => { if (t.on) t.stop(); else { if (n >= 100) n = 0; t.start(); } draw(); });
  $('one').addEventListener('click', () => { t.stop(); if (n < 100) n++; draw(); });
  draw();
  return () => t.stop();
}
export const LIMITS = LIMIT;

const alias = guess({ ask: '走完以后，w0 还是 [0, 0, 0] 吗？', code: 'w0 = np.zeros(3)\nw = w0\nw -= 0.1 * grad(w)', options: ['还是', '也被改了', '报错'], right: 1 });
const quiz = choose([
  { ask: '损失一路往上涨，你先查什么？', options: ['直接把学习率调小', '先在头几步做梯度检验，过了再怪学习率', '多训练一会儿'], right: 1, why: '公式的正负号反了，损失也会涨，这时调学习率没有用。检验过了，才轮到学习率。' },
  { ask: '损失是 (w − 3)²，学习率 0.9，每走一步，离谷底的距离变成原来的几倍？', options: ['0.8 倍，而且跳到对面', '1.8 倍', '0.1 倍'], right: 0, why: '1 − 2 × 0.9 = −0.8。绝对值小于 1，所以还是越来越近。' },
  { ask: '学习率不变，为什么越走步子越小？', options: ['学习率会自动变小', '越靠近谷底，梯度越小', '电脑的误差'], right: 1, why: '一步的长度是学习率乘梯度。谷底附近很平，梯度小，步子自己就小了。' }
]);

export const mounts = { hop, bowl, alias, quiz };
