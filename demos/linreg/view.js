// 5.1 偏置的 demo。在页面里写 <Demo name="linreg/pinned" />。
import { setup } from '../shelf/dom.js';
import { axes, clamp, fix, sum } from '../plot/math.js';
import { choose, range } from '../plot/dom.js';
import { dot, on, seg, short, signed, word } from '../plot/draw.js';
import { formula } from '../plot/formula.js';
import { CW, RH, brackets, cell, follow, pickable, tag } from '../plot/matrix.js';
import { BEST, FLOOR, HAT, N, NOBIAS, W3, WITH1, X, Y, errors, mse } from './math.js';
import { tr } from '../i18n/index.js';

const chart = (h = 230) => axes({ w: 320, h, x: [0, 5.6], y: [0, 27], l: 12, r: 12, t: 24, b: 26 });
const ground = (a) => `<path class="axis" d="M12 ${a.t}V${a.Y(0)}H308"/><text x="18" y="16">${tr`↑ 总价`}</text><text x="308" y="${a.Y(0) + 16}" text-anchor="end">${tr`斤数 →`}</text>${[1, 2, 3].map((v) => `<text x="${a.X(v)}" y="${a.Y(0) + 16}" text-anchor="middle">${v}</text>`).join('')}`;
const line = (a, w, b) => `<path class="curve" d="${a.path((x) => w * x + b, 1, 0, Math.min(5.6, w ? (27 - b) / w : 5.6))}"/>`;

// ---------- 开头：只有 w，线被钉在原点 ----------
function pinned(root) {
  const a = chart();
  const $ = setup(root, `<small class="cap">${tr`8 份外卖订单，黄点是真的总价`}</small><div id="top"></div>${range('w', [0, 8, 0.05], 2, tr`每斤多少钱 w`)}<p class="ask small" id="val" aria-live="polite"></p><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const draw = () => {
    const w = Number($('w').value), e = errors(w, 0);
    $('wV').textContent = w.toFixed(2);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 230" role="img" aria-label="${tr`8 个点和一条过原点的线，粉线是每一单的误差`}">${ground(a)}${line(a, w, 0)}${X.map((x, i) => `${seg('p', [a.X(x), a.Y(Y[i])], [a.X(x), a.Y(Math.min(27, w * x))])}${dot('fy', [a.X(x), a.Y(Y[i])], 4)}`).join('')}${dot('fn', [a.X(0), a.Y(0)], 4)}</svg>`;
    $('val').innerHTML = `${tr`误差的平方，取平均`} <b>${mse(w, 0).toFixed(2)}</b>`;
    $('note').textContent = Math.abs(w - NOBIAS) < 0.06 ? tr`最好也就这样了：左边 5 单全猜低，右边 3 单全猜高。` : w < NOBIAS ? tr`整体偏低。再调大一点。` : tr`右边越来越高了。调小一点。`;
    if (e.every((v) => v < 0)) $('note').textContent = tr`每一单都猜低了。调大 w。`;
  };
  $('w').addEventListener('input', draw);
  draw();
}

// ---------- 加上 b：先抬高一截，再按斤数往上加 ----------
function lift(root, eqEl) {
  const a = chart(250);
  const $ = setup(root, `<div id="top"></div>${range('w', [0, 7, 0.05], 1.5, tr`每斤多少钱 w`)}${range('b', [0, 12, 0.05], 2, tr`起步价 b`)}${range('i', [1, N, 1], 6, tr`看第几单`)}<div class="acts"><button class="btn" id="best" type="button">${tr`放到最好`}</button></div><p class="ask small" id="val" aria-live="polite"></p><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const draw = () => {
    const w = Number($('w').value), b = Number($('b').value), i = Number($('i').value) - 1, x = X[i], hat = w * x + b, L = mse(w, b), P = (v) => a.Y(Math.min(27, v)), far = x > 4 ? -1 : 1;
    $('wV').textContent = w.toFixed(2); $('bV').textContent = b.toFixed(2); $('iV').textContent = i + 1;
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 250" role="img" aria-label="${tr`选中的一单：橙色是起步价，蓝色是斤数的钱，接起来是绿色的预测`}">${ground(a)}${line(a, w, b)}<g class="${on(lit, 'base')}"><path class="guide" d="M12 ${P(b)}H308"/>${seg('o bar3', [a.X(0), a.Y(0)], [a.X(0), P(b)])}</g>
      ${X.map((v, k) => (k === i ? '' : dot('fy', [a.X(v), a.Y(Y[k])], 3))).join('')}
      <g class="${on(lit, 'base')}">${seg('o bar3', [a.X(x), a.Y(0)], [a.X(x), P(b)])}</g><g class="${on(lit, 'slope')}">${seg('b bar3', [a.X(x), P(b)], [a.X(x), P(hat)])}</g><g class="${on(lit, 'hat')}">${seg('g bar3', [a.X(x) - far * 7, a.Y(0)], [a.X(x) - far * 7, P(hat)])}</g>
      ${seg('p', [a.X(x) + far * 6, a.Y(Y[i])], [a.X(x) + far * 6, P(hat)])}${dot('fy', [a.X(x), a.Y(Y[i])], 5)}</svg>`;
    const m = Number((w * x).toFixed(2)), c = Number(b.toFixed(2));
    eq.set('hat', fix(m + c)); eq.set('slope', fix(m)); eq.set('base', fix(c));
    $('val').innerHTML = `${tr`误差的平方，取平均`} <b>${L.toFixed(2)}</b>`;
    $('note').textContent = lit === 'base' ? tr`橙：买几斤都一样，每一单都有这一截。` : lit === 'slope' ? tr`蓝：${short(x)} 斤，每斤 ${w.toFixed(2)} 元。` : lit === 'hat' ? tr`绿：两截接起来，就是这一单的预测。` : L < FLOOR + 0.02 ? tr`最好的一条：每斤 2.99 元，起步 6.06 元。没有 b 时最好是 9.42，现在是 0.46。` : tr`w 管斜率，b 管上下。粉色的误差越短越好。`;
  };
  const eq = formula(eqEl, ['hat green', 'slope blue', 'base orange'], (name) => { lit = name; draw(); });
  $('best').addEventListener('click', () => { $('w').value = BEST[0]; $('b').value = BEST[1]; draw(); });
  ['w', 'b', 'i'].forEach((id) => $(id).addEventListener('input', draw));
  draw();
}

// ---------- b 的梯度：8 个误差加起来 ----------
function level(root, eqEl) {
  const a = axes({ w: 320, h: 210, x: [0.2, N + 0.8], y: [-7, 7], l: 12, r: 12, t: 24, b: 14 });
  const $ = setup(root, `<small class="cap">${tr`w 固定在 2.99，只动 b。一根线是一单的误差`}</small><div id="top"></div>${range('b', [0, 12, 0.05], 9, tr`起步价 b`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const draw = () => {
    const b = Number($('b').value), e = errors(BEST[0], b), S = Number(sum(e).toFixed(2)), g = S * 2 / N, m = clamp(S / N, -7, 7);
    $('bV').textContent = b.toFixed(2);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 210" role="img" aria-label="${tr`8 单的误差，虚线是它们的平均`}"><path class="axis" d="M12 ${a.Y(0)}H308"/><text x="18" y="16">${tr`↑ 猜高了`}</text><text x="18" y="206">${tr`↓ 猜低了`}</text>
      <g class="${on(lit, 'all')}">${e.map((v, i) => `${seg('p bar3', [a.X(i + 1), a.Y(0)], [a.X(i + 1), a.Y(clamp(v, -7, 7))])}${dot('fp', [a.X(i + 1), a.Y(clamp(v, -7, 7))], 3.5)}`).join('')}</g>
      <g class="${on(lit, 'grad', 'two')}">${seg('g dash', [12, a.Y(m)], [308, a.Y(m)])}${word('g', 308, 16, 'end', tr`平均 ${signed(S / N)}`)}</g></svg>`;
    eq.set('grad', fix(g)); eq.set('two', `2/${N}`); eq.set('all', fix(S));
    $('note').textContent = lit === 'all' ? tr`粉：b 动 1，8 根全都动 1，所以每一单前面乘的都是 1。` : lit === 'two' ? tr`8 单求平均，再乘 2。2 来自平方求导。` : Math.abs(S) < 0.3 ? tr`有高有低，正好抵消，平均是 0。b 不用再动了。` : S > 0 ? tr`整体猜高了，梯度是正的，b 该调小。` : tr`整体猜低了，梯度是负的，b 该调大。`;
  };
  const eq = formula(eqEl, ['grad green', 'two', 'all pink'], (name) => { lit = name; draw(); });
  $('b').addEventListener('input', draw);
  draw();
}

// ---------- 给 X 添一列 1，b 就成了 w 的最后一格 ----------
function column(root, eqEl) {
  const $ = setup(root, `<small class="cap">${tr`3.3 的 4 单，特征是斤数和公里数。点一行，换一单`}</small><div id="top"></div><p class="ask small tight" id="sum" aria-live="polite"></p><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const R = WITH1.length, C = W3.length, x0 = 34, y0 = 44, xw = x0 + C * CW + 26, xh = xw + CW + 40, mid = y0 + (R * RH) / 2 + 6, TONE = ['b', 'p', 'o'], KEY = ['jin', 'km', 'one'];
  let i = 1, lit = '';
  const draw = () => {
    const st = (name, now) => (lit ? (lit === name && now ? 'on' : 'off') : now ? 'cur' : 'far');
    $('top').innerHTML = `<svg class="pl fine mx" viewBox="0 0 320 172" role="group" aria-label="${tr`添了一列 1 的 X，乘 w，等于预测`}">${tag(x0 + 5 + (C * CW) / 2, 14, 'Xb (4, 3)')}${tag(xw + 19, 14, 'w (3,)')}${tag(xh + 24, 14, 'ŷ (4,)')}
      ${WITH1.map((_, m) => tag(14, y0 + m * RH + 20, `i=${m + 1}`, m === i ? 'now' : '')).join('')}${brackets(x0, y0, R, C)}${WITH1.flatMap((row, m) => row.map((v, k) => cell(TONE[k], x0 + 5 + k * CW, y0 + m * RH, v, st(KEY[k], m === i), `data-pick="${m},${k}" data-i="${m}" role="button" tabindex="0" aria-label="${tr`第 ${m + 1} 单`}"`))).join('')}
      ${brackets(xw, y0 + RH / 2, C, 1)}${W3.map((v, k) => cell(TONE[k], xw + 5, y0 + RH / 2 + k * RH, v, st(KEY[k], true))).join('')}${tag(xw + 46, y0 + RH / 2 + 2 * RH + 20, 'b', lit && lit !== 'one' ? 'off' : 'now or', '', 'start')}
      <text class="op" x="${xh - 11}" y="${mid - 14}" text-anchor="middle">=</text>${brackets(xh, y0, R, 1, 38)}${HAT.map((v, m) => cell('g', xh + 5, y0 + m * RH, v, st('hat', m === i), '', 38)).join('')}</svg>`;
    follow($('sum'), '');
    const [p, q, o] = WITH1[i].map((v, k) => v * W3[k]);
    $('sum').innerHTML = `${WITH1[i].map((v, k) => `<i class="${['bl', 'pk', 'or'][k]}">${v}×${W3[k]}</i>`).join(' + ')} = <i class="gn">${HAT[i]}</i>`;
    eq.set('hat', String(HAT[i])); eq.set('jin', String(p)); eq.set('km', String(q)); eq.set('one', String(o));
    $('note').textContent = lit === 'one' ? tr`1 × b 还是 b。每一单都加上同样的 6 元。` : lit === 'hat' ? tr`一行乘一列，就是一单的预测。` : tr`多了一列，式子还是 X 乘 w。b 不用再单独写了。`;
  };
  const eq = formula(eqEl, ['hat green', 'jin blue', 'km pink', 'one orange'], (name) => { lit = name; draw(); });
  pickable($('top'), (d) => { i = Number(d.i); draw(); });
  draw();
}

const quiz = choose([
  { ask: 'X 是 (8, 1)，8 份订单，每份一个特征。添上一列 1 以后，shape 是？', code: 'np.hstack((X, np.ones((8, 1))))', options: ['(9, 1)', '(8, 2)', '(8, 1)'], right: 1, why: '每一层多了一格，层数不变。w 也从 (1,) 变成 (2,)，最后那个就是 b。' },
  { ask: '下面哪个能造出一列 1？', options: ['np.ones(8, 1)', 'np.ones(8)', 'np.ones((8, 1))'], right: 2, why: 'shape 是一个元组，要多写一层括号。np.ones(8) 是一排，(8,)，和 (8, 1) 拼不到一起。' },
  { ask: '一条线把所有点都高估了，w 和 b 的梯度是正还是负？斤数都是正的。', options: ['都是正的', '都是负的', '一正一负'], right: 0, why: '误差是预测减真实，全是正的；乘上正的斤数，还是正的。往反方向走，两个都调小。' }
]);

export const mounts = { pinned, lift, level, column, quiz };
