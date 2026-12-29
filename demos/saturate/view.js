// 3.4 逻辑回归的 demo。在页面里写 <Demo name="saturate/squash" />。
import { setup } from '../shelf/dom.js';
import { axes, clamp, fix, sigmoid } from '../plot/math.js';
import { choose, range, still, ticker } from '../plot/dom.js';
import { dot, on, seg, tangentAt, word } from '../plot/draw.js';
import { formula } from '../plot/formula.js';
import { RIPE, WAYS, slopeOfSigmoid, squashed, straight } from './math.js';
import { tr } from '../i18n/index.js';

// ---------- 开头：直线冲出 0 到 1，压一压就成了概率 ----------
function squash(root) {
  const a = axes({ w: 320, h: 230, x: [-3.2, 3.2], y: [-0.5, 1.5], l: 26, r: 10, t: 12, b: 26 });
  const $ = setup(root, `<small class="cap">${tr`8 根香蕉，1 是熟了，0 是没熟`}</small><div id="top"></div>${range('w', [0.1, 0.6, 0.02], 0.3, tr`坡度`)}<div class="acts"><button class="act" id="go" type="button"></button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let mix = 0, to = 0;
  const draw = () => {
    const w = Number($('w').value), f = (x) => (1 - mix) * straight(w, x) + mix * squashed(w, x), ends = [f(-3.2), f(3.2)];
    $('wV').textContent = fix(w);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 230" role="img" aria-label="${tr`横着是香蕉有多黄，竖着是猜的概率`}">
      <rect class="void" x="26" y="12" width="284" height="${(a.Y(1) - 12).toFixed(1)}"/><rect class="void" x="26" y="${a.Y(0)}" width="284" height="${(204 - a.Y(0)).toFixed(1)}"/>
      ${[0, 1].map((v) => `<path class="faint" d="M26 ${a.Y(v)}H310"/><text x="20" y="${a.Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}<text x="32" y="28">${tr`比 1 还大，不是概率`}</text><text x="304" y="198" text-anchor="end">${tr`比 0 还小，也不是`}</text><text x="310" y="222" text-anchor="end">${tr`越来越黄 →`}</text>
      <path class="${mix > 0.5 ? 'g' : 'p'}" d="${a.path(f, 80)}"/>${RIPE.map(([x, y]) => dot(y ? 'fy' : 'fv', [a.X(x), a.Y(y)])).join('')}</svg>`;
    $('go').textContent = to ? tr`变回直线` : tr`压到 0 和 1 之间`;
    $('note').textContent = to ? tr`两头被压平，永远碰不到 0 和 1；中间的坡度没变。` : ends[1] > 1 ? tr`最黄的猜成了 ${fix(ends[1])}，最青的猜成了 ${fix(ends[0])}，都当不了概率。` : tr`坡度小了是不出界，可谁都猜得模棱两可。`;
  };
  const t = ticker((dt) => { mix = still() ? to : clamp(mix + (to ? 1 : -1) * dt / 500, 0, 1); draw(); return mix !== to; });
  $('go').addEventListener('click', () => { to = to ? 0 : 1; t.start(); draw(); });
  $('w').addEventListener('input', draw);
  draw();
  return () => t.stop();
}

// ---------- 损失对得分的斜率，拆成两段，乘起来还剩多少 ----------
function factors(root, way, bind) {
  const mse = way === 'mse', { loss, first, slope } = WAYS[way], a = axes({ w: 320, h: 290, x: [-8, 5], y: mse ? [0, 1.15] : [0, 8.4], l: 12, r: 12, t: 22, b: 128 });
  const $ = setup(root, `<small class="cap">${tr`正确答案是 1，得分 z 越小，错得越离谱`}</small><div id="top"></div>${range('z', [-8, 4, 0.1], -6, tr`起点的得分 z`)}<div class="acts"><button class="act" id="go" type="button"></button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let z = -6, n = 0, lit = '';
  const U = 88, bar = (cls, y, v) => { const len = Math.abs(v) * U, cut = len > 196; return `${seg(`${cls} bar3`, [12, y], [12 + Math.max(1.5, Math.min(len, 190)), y])}${cut ? `<path class="${cls}" d="M206 ${y - 5}l5 5l-5 5M213 ${y - 5}l5 5l-5 5"/>` : ''}`; };
  const draw = () => {
    const f1 = first(z), f2 = slopeOfSigmoid(z), all = slope(z), key = lit === 'same' ? 'all' : lit, say = (v) => (Math.abs(v) >= 100 ? fix(v, 0) : Math.abs(v) >= 0.1 ? fix(v, 3) : Number(v.toPrecision(3)).toString().replace('-', '−')), py = a.Y(loss(z));
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 290" role="img" aria-label="${tr`上面是损失随得分的变化，下面三根条是两段斜率和它们的乘积`}"><path class="axis" d="M12 22V${a.Y(0)}H308"/><text x="18" y="16">${tr`↑ 损失`}</text><text x="308" y="${a.Y(0) + 15}" text-anchor="end">z →</text>
      <path class="curve" d="${a.path(loss, 80)}"/><g class="${on(key, 'all')}">${tangentAt('g', a, z, loss(z), all, 38)}</g>${dot('fn', [a.X(z), a.Y(loss(z))], 5.5)}<text x="${clamp(a.X(z), 36, 270)}" y="${(py > a.Y(0) - 30 ? py - 12 : py + 22).toFixed(1)}" text-anchor="middle">p = ${sigmoid(z).toFixed(z < -5 ? 4 : 3)}</text>
      <g class="${on(key, 'err')}">${bar('p', 206, f1)}${word('p', 226, 210, 'start', say(f1))}</g><g class="${on(key, 'sig')}">${bar('b', 234, f2)}${word('b', 226, 238, 'start', `× ${say(f2)}`)}</g><g class="${on(key, 'all')}">${bar('g', 262, all)}${word('g', 226, 266, 'start', `= ${say(all)}`)}</g></svg>`;
    for (const [k, v] of [['all', all], ['err', f1], ['sig', f2], ['same', all]]) eq.set(k, say(v));
    $('go').textContent = t.on ? tr`停` : tr`松手`;
    $('note').textContent = lit === 'sig' ? tr`蓝：σ 两头是平的，得分离 0 越远，它越接近 0。最大也只有 0.25。`
      : lit === 'err' ? (mse ? tr`粉：p 在 0 和 1 之间，所以它再大也到不了 −2。` : tr`粉：p 越接近 0，它越大，没有上限。`)
      : n && !t.on && z < -3 && mse ? tr`走了 ${n} 步，几乎没动。错得最离谱，反而最学不动。`
      : n ? tr`走了 ${n} 步，得分到了 ${fix(z, 1)}。`
      : z < -3 ? (mse ? tr`粉色到顶了，蓝色却快没了，乘起来几乎是 0。松手试试。` : tr`蓝色快没了，粉色正好大到能补回来，乘起来接近 −1。松手试试。`) : tr`起点不太离谱时，斜率都还在。往左拖试试。`;
  };
  const t = ticker(() => { z = clamp(z - 0.12 * slope(z), -8, 4.5); n++; if (n >= 300) t.on = false; draw(); return n < 300; });
  const reset = () => { t.stop(); n = 0; z = Number($('z').value); $('zV').textContent = fix(z, 1); draw(); };
  const eq = bind((name) => { lit = name; draw(); });
  $('z').addEventListener('input', reset);
  $('go').addEventListener('click', () => { if (t.on) { t.stop(); draw(); return; } if (n >= 300) reset(); t.start(); draw(); });
  reset();
  return () => t.stop();
}
function stuck(root, eqEl) { return factors(root, 'mse', (pick) => formula(eqEl, ['all green', 'err pink', 'sig blue'], pick)); }
function rescue(root, eqEl) { return factors(root, 'ce', (pick) => formula(eqEl, ['all green', 'err pink', 'sig blue', 'same green'], pick, { opens: [tr`约掉 p`] })); }

// ---------- 一层一层往回传，信号还剩多少 ----------
function layers(root) {
  const $ = setup(root, `${range('z', [-6, 6, 0.5], 0, tr`每层的 z`)}<div class="fall" id="out"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const draw = () => {
    const v = Number($('z').value), s = slopeOfSigmoid(v), left = Array.from({ length: 11 }, (_, k) => s ** k);
    $('zV').textContent = fix(v, 1);
    $('out').innerHTML = left.map((q, k) => `<div><i style="height:${Math.max(1, 130 * q).toFixed(1)}px"></i><small>${k}</small></div>`).join('');
    $('note').textContent = tr`每过一层乘一次 ${s.toFixed(3)}，过了 10 层，只剩 ${left[10].toExponential(1).replace('-', '−')} 倍。` + (v ? '' : tr`这已经是最好的情况了。`);
  };
  $('z').addEventListener('input', draw);
  draw();
}

const quiz = choose([
  { ask: '2 个样本，2 个特征，w 全是 0。梯度是多少？', code: 'X = [[1, 2],\n     [3, 1]]\ny = [1, 0]\np = [0.5, 0.5]', options: ['[0.5, −0.25]', '[−0.5, 0.25]', '[1, −0.5]'], right: 0, why: 'p − y = [−0.5, 0.5]。第一列点乘它是 1，第二列是 −0.5，再除以 n = 2。忘了除以 n，就会得到 [1, −0.5]。' },
  { ask: 'n 个样本，d 个特征。损失对得分 z 的梯度是什么 shape？', options: ['(n,)', '(d,)', '(n, d)'], right: 0, why: '对谁求导，梯度就和谁一样大。z 是一个样本一个，所以是 (n,)。对 w 求导才是 (d,)。' },
  { ask: 'σ 后面接交叉熵，梯度里为什么没有 σ′？', options: ['交叉熵不用 σ', '−1/p 里的 p 和 σ′ 里的 p 约掉了', 'σ′ 太小，忽略不计'], right: 1, why: '(−1/p) · p(1 − p) = p − 1。p 越小，−1/p 越大，正好把变小的 σ′ 补了回来。' }
]);

export const mounts = { squash, stuck, rescue, layers, quiz };
