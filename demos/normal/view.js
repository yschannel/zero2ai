// 5.2 正规方程的 demo。在页面里写 <Demo name="normal/seek" />。
import { make, setup } from '../shelf/dom.js';
import { axes, clamp, fix, sum } from '../plot/math.js';
import { choose, drag, press, range, surface } from '../plot/dom.js';
import { dot, on, seg, word } from '../plot/draw.js';
import { formula } from '../plot/formula.js';
import { CW, RH, brackets, cell, pickable, tag } from '../plot/matrix.js';
import { eigen, ring } from '../descent/math.js';
import { A, BEST3, BEST4, C, H4, JIN3, KG3, ONE3, X4, XB, Y3, Y4, inner, lay, miss, mse4, rest, slopes4 } from './math.js';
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

// ---------- 两列张成一张平面，最近的那一点，误差垂直于平面 ----------
const vec = (r) => `(${r.map((v) => fix(v, 1).replace(/\.0$/, '')).join(', ')})`;
/** 一支细箭头，从 p 到 q（画面上的点） */
const ray = (cls, p, q, head = 8) => {
  const t = Math.atan2(q[1] - p[1], q[0] - p[0]), len = Math.hypot(q[0] - p[0], q[1] - p[1]), h = Math.min(head, len * 0.6);
  return len < 1 ? '' : seg(cls, p, q) + [2.7, -2.7].map((d) => seg(cls, q, [q[0] + h * Math.cos(t + d), q[1] + h * Math.sin(t + d)])).join('');
};
function plane(root, eqEl) {
  const $ = setup(root, `<small class="cap">${tr`左右拖动图，可以转着看`}</small><div id="top"></div>${range('w', [0, 4, 0.1], 3, 'w')}${range('b', [0, 8, 0.1], 2, 'b')}<div class="trio" id="val" aria-live="polite"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 186" role="img" aria-label="${tr`两个列向量张成一张平面，真实的价钱在平面外面`}"><g id="in"></g></svg>`;
  let turn = 0.3, lit = '', from = 0;
  const M = [14, 4.5], at = ([x, y, z]) => { const u = x - M[0], v = y - M[1], cs = Math.cos(turn), sn = Math.sin(turn); return [160 + 9.8 * (u * cs - v * sn), 112 - 9.8 * (0.5 * (u * sn + v * cs) + 0.87 * z)]; };
  const flat = (x, y) => at([x, y, 0]);
  const draw = () => {
    const w = Number($('w').value), b = Number($('b').value), r = miss(JIN3, ONE3, w, b), O = flat(0, 0), one = at(lay(ONE3.map((v) => v * b))), hat = lay(r.map((v, i) => v + Y3[i])), H = at([hat[0], hat[1], 0]), Y = at(lay(Y3)), dots = [inner(JIN3, r), inner(ONE3, r)], done = Math.hypot(...dots) < 0.01;
    $('wV').textContent = w.toFixed(1); $('bV').textContent = b.toFixed(1);
    const grid = [0, 7, 14, 21, 28].map((x) => seg('faint', flat(x, -1.5), flat(x, 10.5))).join('') + [-1.5, 2.5, 6.5, 10.5].map((y) => seg('faint', flat(0, y), flat(28, y))).join('');
    const [fx, fy] = lay(Y3), k = 1.5, angle = done ? [[[fx - k, fy, 0], [fx - k, fy, k], [fx, fy, k]], [[fx, fy - k, 0], [fx, fy - k, k], [fx, fy, k]]].map((t) => `<path class="n" d="M${t.map((q) => at(q).map((v) => v.toFixed(1)).join(' ')).join('L')}"/>`).join('') : '';
    $('in').innerHTML = `<path class="fv area" d="M${[[0, -1.5], [28, -1.5], [28, 10.5], [0, 10.5]].map((q) => flat(...q).map((v) => v.toFixed(1)).join(' ')).join('L')}Z"/>${grid}
      <g class="${on(lit, 'one')}">${ray('o', O, one)}</g><g class="${on(lit, 'jin')}">${ray('b', one, H)}</g><g class="${on(lit, 'hat')}">${ray('g', O, H)}</g><g class="${on(lit, 'r')}">${seg('p', H, Y)}</g>${angle}${dot('fg', H, 4.5)}${dot('fn', Y, 5)}${dot('fn', O, 2.5)}${word('n', Y[0] + 9, Y[1] - 4, 'start', 'y')}${word('g', H[0] + 8, H[1] + 16, 'start', 'ŷ')}`;
    eq.set('jin', tr`${w.toFixed(1)} 份`); eq.set('one', tr`${b.toFixed(1)} 份`);
    $('val').innerHTML = [[tr`误差的平方和`, sum(r.map((v) => v * v))], [tr`a₁ · 误差`, dots[0]], [tr`a₂ · 误差`, dots[1]]].map(([n, v]) => `<div><small>${n}</small><code>${fix(v, 1)}</code></div>`).join('');
    $('note').textContent = done ? tr`最近了。误差 ${vec(r)} 和两列都垂直，点积都是 0。` : lit === 'hat' ? tr`ŷ = ${vec(r.map((v, i) => v + Y3[i]))}。随便调，它都离不开这张平面。` : tr`粉线是误差。调 w 和 b，让它最短。`;
  };
  const eq = formula(eqEl, ['hat green', 'jin blue', 'one orange'], (name) => { lit = name; draw(); });
  ['w', 'b'].forEach((id) => $(id).addEventListener('input', draw));
  drag(root.querySelector('svg'), (x, _, first) => { if (!first) turn = clamp(turn + (x - from) * 0.006, -0.45, 0.6); from = x; draw(); });
  draw();
}

// ---------- 对照：两列方向不同，和两列在同一条线上 ----------
function twins(root) {
  const SETS = [[JIN3, ONE3], [JIN3, KG3]], W = 150, S = 7, spot = (k) => ([x, y]) => [k * 166 + 8 + x * S, 122 - y * S];
  const $ = setup(root, `<small class="cap">${tr`从正上方看。绿点是垂足，走到它就是最好`}</small><div id="top"></div>${range('u', [0, 4, 0.1], 0.5, tr`第一列走几份`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const draw = () => {
    const u = Number($('u').value);
    $('uV').textContent = u.toFixed(1);
    const parts = SETS.map(([p, q], k) => {
      const v = rest(p, q, u), P = spot(k), one = lay(p.map((x) => x * u)), end = lay(p.map((x, i) => x * u + q[i] * v)), top = k ? 4 : BEST3[0], goal = lay(p.map((x, i) => x * top + q[i] * rest(p, q, top))), r = miss(p, q, u, v), hit = Math.hypot(end[0] - goal[0], end[1] - goal[1]) < 0.01;
      return { v, hit, loss: sum(r.map((x) => x * x)), art: `<text class="big" x="${8 + k * 166}" y="14">${k ? tr`斤和公斤：一条线` : tr`斤和 1：一张平面`}</text>${k ? seg('axis', P([0, 0]), P(lay(p.map((x) => x * 4.7)))) : `<rect class="fv area" x="${4 + k * 166}" y="24" width="${W}" height="108"/>`}
        ${dot('fg', P(goal), 6)}${ray('b', P([0, 0]), P(one))}${ray('o', P(one), P(end))}${hit ? '' : seg('p dash', P(end), P(goal))}${dot('fn', P([0, 0]), 2.5)}
        ${word('b', 8 + k * 166, 152, 'start', tr`第一列 ${u.toFixed(1)} 份`)}${word('o', 8 + k * 166, 168, 'start', tr`第二列 ${v.toFixed(1)} 份`)}${word(hit ? 'g' : 'p', 8 + k * 166, 184, 'start', hit ? tr`走到了` : tr`还差一点`)}` };
    });
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 192" role="img" aria-label="${tr`左边两列方向不同，只有一种走法；右边两列在同一条线上，怎么走都到`}">${parts.map((p) => p.art).join('')}</svg>`;
    $('note').textContent = parts[0].hit ? tr`左边只有这一种走法：2 份和 6 份。` : tr`第二列已经替你选了最好的份数。左边走不到，右边总能走到。`;
  };
  $('u').addEventListener('input', draw);
  draw();
}

const quiz = choose([
  { ask: '10000 份订单，每份 5 个特征。Xᵀ X 有多大？', options: ['(10000, 10000)', '(5, 5)', '(10000, 5)'], right: 1, why: '(5, 10000) @ (10000, 5)。它只和特征的个数有关，订单再多也是 5 × 5。' },
  { ask: '在最好的 w 那里，误差 Xw − y 和 X 的每一列点乘，得多少？', options: ['都是 0', '都是 1', '要看数据'], right: 0, why: '误差和每一列都垂直。把这几个 0 摞起来，就是正规方程。' },
  { ask: 'Xw = y 无解。正规方程 Xᵀ X w = Xᵀ y 呢？', options: ['也无解', '一定有解', '要看数据'], right: 1, why: '垂足在各列张成的平面里，总有一种走法能到。至于是一种还是无穷多种，看列是不是线性相关。' },
  { ask: '下面哪种情况，Xᵀ X 一定不可逆？', options: ['数据有误差', '只有 3 份订单，却有 5 个特征', '特征里有负数'], right: 1, why: '3 个条件定不下 5 个未知数，能让误差一样小的答案有无穷多个。' },
  { ask: '为什么写 np.linalg.solve(A, c)，不写 np.linalg.inv(A) @ c？', options: ['inv 算出来是错的', '少绕一步，更快，误差也更小', '两个没有区别'], right: 1, why: '好比算 6 ÷ 3，先算 1/3 ≈ 0.333 再乘 6，绕了路，还多丢了一点精度。A 接近不可逆时，这点误差会被放得很大。' }
]);

export const mounts = { seek, build, cross, plane, twins, quiz };
