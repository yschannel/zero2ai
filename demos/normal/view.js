// 5.2 正规方程的 demo。在页面里写 <Demo name="normal/seek" />。
import { make, setup } from '../shelf/dom.js';
import { axes, clamp, fix, sum } from '../plot/math.js';
import { choose, drag, press, range, surface } from '../plot/dom.js';
import { dot, on } from '../plot/draw.js';
import { formula } from '../plot/formula.js';
import { CW, RH, brackets, cell, pickable, tag } from '../plot/matrix.js';
import { eigen, ring } from '../descent/math.js';
import { A, BEST4, C, H4, RIDGE, X4, XB, Y4, mse4, slopes4, twin } from './math.js';
import { tr } from '../i18n/index.js';

// ---------- 开头：把球推到碗底，盯着两个斜率 ----------
function seek(root) {
  const $ = setup(root, `<small class="cap">${tr`4 单：1、2、4、5 斤，9、13、17、21 元`}</small><canvas class="hill" id="c" role="img" aria-label="${tr`w 和 b 组成的平方误差曲面，可以拖着转`}"></canvas>${range('w', [0, 6, 0.1], 5, 'w')}${range('b', [0, 14, 0.1], 11, 'b')}<div class="trio" id="val" aria-live="polite"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const s = surface($('c'), { f: mse4, box: [[0, 6], [0, 14]], top: 160, names: ['w', 'b'], turn: 0.6 });
  const draw = () => {
    const w = Number($('w').value), b = Number($('b').value), [p, q] = slopes4(w, b), flat = [p, q].map((v) => Math.abs(v) < 0.75);
    $('wV').textContent = w.toFixed(1); $('bV').textContent = b.toFixed(1);
    s.draw({ ball: [w, b] });
    $('val').innerHTML = [[tr`损失`, fix(mse4(w, b))], [tr`w 的斜率`, fix(p, 1)], [tr`b 的斜率`, fix(q, 1)]].map(([n, v]) => `<div><small>${n}</small><code>${v}</code></div>`).join('');
    $('note').textContent = flat[0] && flat[1] ? tr`到底了。两个斜率同时是 0，往哪边走都不会更低。` : flat[0] || flat[1] ? tr`一个方向平了，另一个还斜着，不是碗底。` : tr`调 w 和 b，把球放到碗底。`;
  };
  ['w', 'b'].forEach((id) => $(id).addEventListener('input', draw));
  draw();
  return () => s.stop();
}

// ---------- XᵀX 和 Xᵀy：点一格，看它是哪一行碰哪一列 ----------
function build(root, eqEl) {
  const $ = setup(root, `<small class="cap">${tr`点绿格或粉格，看它怎么来的`}</small><div id="top"></div><p class="ask small tight" id="sum" aria-live="polite"></p><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const n = X4.length, x0 = 2, xx = x0 + n * CW + 16, xa = xx + 2 * CW + 32, y1 = 34, y2 = y1 + n * RH + 40, cols = [X4, X4.map(() => 1)];
  let pick = 'a0,0', lit = '';
  const draw = () => {
    const isA = pick[0] === 'a', r = Number(pick[1]), k = isA ? Number(pick[3]) : -1;
    const st = (name, now) => (lit ? (lit === name ? 'on' : 'off') : now ? 'cur' : 'far');
    const XT = (y, on1) => `${brackets(x0, y, 2, n)}${cols.flatMap((row, m) => row.map((v, c) => cell('b', x0 + 5 + c * CW, y + m * RH, v, st('-', on1 && m === r)))).join('')}`;
    $('top').innerHTML = `<svg class="pl fine mx" viewBox="0 0 320 ${y2 + n * RH + 8}" role="group" aria-label="${tr`X 的转置乘 X，X 的转置乘 y`}">
      ${tag(x0 + 5 + (n * CW) / 2, 14, 'Xᵀ (2, 4)')}${tag(xx + 5 + CW, 14, 'X (4, 2)')}${tag(xa + 41, 14, 'XᵀX (2, 2)')}${XT(y1 + RH, isA)}${brackets(xx, y1, n, 2)}${XB.flatMap((row, m) => row.map((v, c) => cell('b', xx + 5 + c * CW, y1 + m * RH, v, st('-', isA && c === k)))).join('')}
      <text class="op" x="${xa - 11}" y="${y1 + 2 * RH + 6}" text-anchor="middle">=</text>${brackets(xa, y1 + RH, 2, 2, 36)}${A.flatMap((row, m) => row.map((v, c) => cell('g', xa + 5 + c * 36, y1 + (m + 1) * RH, v, lit ? st('a') : `cur${isA && m === r && c === k ? ' key' : ''}`, `data-pick="a${m},${c}" role="button" tabindex="0" aria-label="${tr`第 ${m + 1} 行第 ${c + 1} 列`}"`, 36))).join('')}
      ${tag(xx + 19, y2 - 12, 'y (4,)')}${tag(xa + 24, y2 - 12, 'Xᵀy (2,)')}${XT(y2 + RH, !isA)}${brackets(xx, y2, n, 1)}${Y4.map((v, m) => cell('n', xx + 5, y2 + m * RH, v, st('-', !isA))).join('')}
      <text class="op" x="${xa - 11}" y="${y2 + 2 * RH + 6}" text-anchor="middle">=</text>${brackets(xa, y2 + RH, 2, 1, 38)}${C.map((v, m) => cell('p', xa + 5, y2 + (m + 1) * RH, v, lit ? st('c') : `cur${!isA && m === r ? ' key' : ''}`, `data-pick="c${m}" role="button" tabindex="0" aria-label="${tr`第 ${m + 1} 行`}"`, 38)).join('')}</svg>`;
    const L = cols[r], Q = isA ? cols[k] : Y4;
    $('sum').innerHTML = `${L.map((v, i) => `<i class="bl">${v}</i>×${isA ? `<i class="bl">${Q[i]}</i>` : Q[i]}`).join(' + ')} = <i class="${isA ? 'gn' : 'pk'}">${sum(L.map((v, i) => v * Q[i]))}</i>`;
    $('note').textContent = lit === 'w' ? tr`要找的就是它：w 和 b，两个数。` : tr`X 有两列，斤数和 1。订单再多，绿的也只有 2 × 2，粉的只有 2 个数。`;
  };
  formula(eqEl, ['a green', 'w gold', 'c pink'], (name) => { lit = name; draw(); });
  pickable($('top'), (d) => { pick = d.pick; draw(); });
  draw();
}

// ---------- 两个方程是两条线，交点就是碗底 ----------
function cross(root, eqEl) {
  const a = axes({ w: 320, h: 270, x: [0, 6], y: [0, 14], l: 12, r: 12, t: 24, b: 26 }), DIRS = eigen(H4), RINGS = [2, 10, 26, 52, 90, 140].map((c) => a.line(ring(DIRS, BEST4, c)));
  const $ = setup(root, `<small class="cap">${tr`从碗的正上方往下看。拖动那个点`}</small><div id="top"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 270" role="img" aria-label="${tr`等高线，蓝线上 w 的斜率是 0，橙线上 b 的斜率是 0`}"><clipPath id="cx"><rect x="12" y="24" width="296" height="220"/></clipPath><g clip-path="url(#cx)" id="in"></g><path class="axis" d="M12 24V244H308"/><text x="18" y="16">↑ b</text><text x="308" y="260" text-anchor="end">w →</text></svg>`;
  let at = [4.6, 11], lit = '';
  const L = A.map(([p, q], r) => (w) => (C[r] - p * w) / q);
  const draw = () => {
    const s = slopes4(...at), gap = Math.hypot((at[0] - BEST4[0]) / 6, (at[1] - BEST4[1]) / 14), flat = s.map((v, k) => Math.abs(v) < [3, 1][k]);
    $('in').innerHTML = `${RINGS.map((d) => `<path class="faint" d="${d}"/>`).join('')}<g class="${on(lit, 'eqw')}"><path class="b" d="${a.path(L[0], 1, 0, 6)}"/></g><g class="${on(lit, 'eqb')}"><path class="o" d="${a.path(L[1], 1, 0, 6)}"/></g>${dot('fg', [a.X(BEST4[0]), a.Y(BEST4[1])], 5)}${dot('fn', [a.X(at[0]), a.Y(at[1])], 6)}`;
    eq.set('eqw', tr`斜率 ${fix(s[0], 1)}`); eq.set('eqb', tr`斜率 ${fix(s[1], 1)}`);
    $('note').textContent = gap < 0.03 ? tr`两条线的交点：w = 2.8，b = 6.6。两个斜率同时是 0，只有这里。` : lit === 'eqw' || (!lit && flat[0]) ? tr`蓝线上，w 的斜率是 0。可 b 还能让损失更低。` : lit === 'eqb' || (!lit && flat[1]) ? tr`橙线上，b 的斜率是 0。可 w 还能让损失更低。` : tr`把点拖到一条线上，再拖到交点上。`;
  };
  const eq = formula(eqEl, ['eqw blue', 'eqb orange'], (name) => { lit = name; draw(); });
  drag(root.querySelector('svg'), (x, y) => { at = [clamp(a.toX(x), 0, 6), clamp(a.toY(y), 0, 14)]; if (Math.hypot((at[0] - BEST4[0]) / 6, (at[1] - BEST4[1]) / 14) < 0.03) at = [...BEST4]; draw(); });
  draw();
}

// ---------- 对照：有一列是多余的，碗变成沟 ----------
function twins(root) {
  const $ = setup(root, `<div class="tabs" id="tabs"></div><canvas class="hill" id="c" role="img" aria-label="${tr`两个参数和平方误差组成的曲面，可以拖着转`}"></canvas><pre class="code2" id="two"></pre><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let s = null;
  const show = (k) => {
    s?.stop();
    const old = $('c'), c = old.cloneNode();
    old.replaceWith(c);
    c.id = 'c';
    if (k) { s = surface(c, { f: twin, box: [[0, 7], [-4, 10]], top: 160, names: [tr`斤的权重`, tr`公斤的权重`], turn: 0.9 }); s.draw({ trail: Array.from({ length: 9 }, (_, i) => { const u = 0.2 + i * 0.75; return [u, (RIDGE - u) * 2]; }) }); } else { s = surface(c, { f: mse4, box: [[0, 6], [0, 14]], top: 160, names: ['w', 'b'], turn: 0.6 }); s.draw({ ball: BEST4 }); }
    $('two').textContent = k ? '46 w₁ + 23   w₂ = 208\n23 w₁ + 11.5 w₂ = 104' : '46 w + 12 b = 208\n12 w +  4 b =  60';
    $('note').textContent = k ? tr`第二个方程就是第一个的一半，等于只有一个方程。黄线上每一点都是底，一样低。` : tr`两个方程，两条不同的线，一个交点，一个底。`;
    press(tabs, k);
  };
  const tabs = [tr`一列斤数，一列 1`, tr`斤数写了两遍`].map((t, k) => make('btn', t, () => show(k)));
  $('tabs').append(...tabs);
  show(0);
  return () => s?.stop();
}

const quiz = choose([
  { ask: '10000 份订单，每份 5 个特征。Xᵀ X 有多大？', options: ['(10000, 10000)', '(5, 5)', '(10000, 5)'], right: 1, why: '(5, 10000) @ (10000, 5)。它只和特征的个数有关，订单再多也是 5 × 5。' },
  { ask: '下面哪种情况，Xᵀ X 一定不可逆？', options: ['数据有误差', '只有 3 份订单，却有 5 个特征', '特征里有负数'], right: 1, why: '3 个条件定不下 5 个未知数，能让误差一样小的答案有无穷多个。' },
  { ask: '为什么写 np.linalg.solve(A, c)，不写 np.linalg.inv(A) @ c？', options: ['inv 算出来是错的', '少绕一步，更快，误差也更小', '两个没有区别'], right: 1, why: '好比算 6 ÷ 3，先算 1/3 ≈ 0.333 再乘 6，绕了路，还多丢了一点精度。A 接近不可逆时，这点误差会被放得很大。' }
]);

export const mounts = { seek, build, cross, twins, quiz };
