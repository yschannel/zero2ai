// 3.3 线性回归的 demo。在页面里写 <Demo name="residual/guess" />。
import { make, setup } from '../shelf/dom.js';
import { axes, fix } from '../plot/math.js';
import { choose, press, range, still } from '../plot/dom.js';
import { dot, on, seg, short, signed, tangentAt, word } from '../plot/draw.js';
import { formula } from '../plot/formula.js';
import { BIG, ONE, X, Y, errors, gradOf, guessOf, loss, one, terms } from './math.js';
import { tr } from '../i18n/index.js';

// ---------- 开头：两个旋钮，两单一起动 ----------
function guess(root) {
  const $ = setup(root, `<div id="top"></div>${range('a', [0, 3, 0.1], 2, tr`每斤多少钱 w₁`)}${range('b', [0, 3, 0.1], 1, tr`每公里多少钱 w₂`)}<p class="ask small" id="val" aria-live="polite"></p><p class="note tall" id="note"></p>`, 'mid');
  const P = (v) => 14 + v * 23.5;
  const draw = () => {
    const w = [Number($('a').value), Number($('b').value)], r = errors(w), hat = guessOf(w);
    $('aV').textContent = fix(w[0], 1); $('bV').textContent = fix(w[1], 1);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 196" role="img" aria-label="${tr`两单外卖，猜的价钱和真的价钱`}">${X.map((x, i) => {
      const y = 48 + i * 98, m = w[0] * x[0];
      return `<text class="big" x="14" y="${y - 30}">${tr`第 ${i + 1} 单：${x[0]} 斤，${x[1]} 公里`}</text>
        ${seg('b bar', [P(0), y], [P(m), y])}${seg('o bar', [P(m), y], [P(hat[i]), y])}${word('n', Math.min(P(hat[i]) + 6, 262), y - 9, 'start', tr`猜 ${short(hat[i], 1)} 元`)}
        ${seg('y bar', [P(0), y + 15], [P(Y[i]), y + 15])}${word('y', P(Y[i]) + 8, y + 19, 'start', tr`真的 ${Y[i]} 元`)}
        <path class="guide" d="M${P(Y[i])} ${y - 6}V${y + 34}M${P(hat[i]).toFixed(1)} ${y - 6}V${y + 34}"/>${seg('p', [P(Y[i]), y + 32], [P(hat[i]), y + 32])}${P(hat[i]) > 236 ? word('p', P(Y[i]) - 8, y + 36, 'end', tr`误差 ${signed(r[i], 1)}`) : word('p', P(Math.max(Y[i], hat[i])) + 8, y + 36, 'start', tr`误差 ${signed(r[i], 1)}`)}`;
    }).join('')}</svg>`;
    $('val').innerHTML = `${tr`误差的平方，取平均`} <b>${fix(loss(w))}</b>`;
    $('note').textContent = loss(w) < 1e-9 ? tr`两单都猜准了：每斤 0.6 元，每公里 2.2 元。` : loss(w) < 0.3 ? tr`很接近了。` : tr`动一个权重，两单的误差都跟着变。`;
  };
  for (const k of ['a', 'b']) $(k).addEventListener('input', draw);
  draw();
}

// ---------- 一单、一个权重：w → r → L，两段斜率相乘 ----------
function pass(root, eqEl) {
  const a = axes({ w: 320, h: 190, x: [0, 3], y: [-5, 6], l: 12, r: 176, t: 22, b: 22 }), b = axes({ w: 320, h: 190, x: [-5, 6], y: [-3, 27], l: 184, r: 6, t: 22, b: 22 });
  const $ = setup(root, `<small class="cap">${tr`只看第 2 单：${ONE.x} 斤，${ONE.y} 元`}</small><div id="top"></div>${range('w', [0, 3, 0.1], 2, tr`权重 w`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const draw = () => {
    const w = Number($('w').value), v = one(w), key = { err2: 'err', feat2: 'feat' }[lit] ?? lit;
    $('wV').textContent = fix(w, 1);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 190" role="img" aria-label="${tr`左图是误差随权重变化，右图是损失随误差变化`}">
      <path class="axis" d="M12 22V168M12 ${a.Y(0)}H144M184 168H314M${b.X(0)} 22V168"/><text x="18" y="16">↑ r</text><text x="144" y="${a.Y(0) + 14}" text-anchor="end">w →</text><text x="${b.X(0) + 6}" y="16">↑ L</text><text x="314" y="182" text-anchor="end">r →</text>
      <g class="${on(key, 'feat', 'all')}"><path class="b" d="${a.path((x) => x * ONE.x - ONE.y, 1, 0, 3)}"/>${word('b', a.X(2.05), a.Y(-3.4), 'start', tr`斜率 ${ONE.x}`)}</g>
      <g class="${on(key, 'err', 'all')}"><path class="curve" d="${b.path((r) => r * r, 60, -5, 5.1)}"/>${tangentAt('p', b, v.r, v.L, v.dLdr)}${word('p', b.X(v.r > 0 ? -4.8 : 1.9), b.Y(1.5), 'start', tr`斜率 ${short(v.dLdr, 1)}`)}</g>
      <path class="guide" d="M${a.X(w)} ${a.Y(0)}V${a.Y(v.r)}M${b.X(v.r)} 168V${b.Y(v.L)}"/>${dot('fn', [a.X(w), a.Y(v.r)])}${dot('fn', [b.X(v.r), b.Y(v.L)])}</svg>`;
    for (const [n, x] of [['all', v.dLdw], ['err', v.dLdr], ['feat', v.drdw], ['err2', v.dLdr], ['feat2', v.drdw]]) eq.set(n, short(x, 1));
    $('note').textContent = key === 'feat' ? tr`蓝：w 每动 1，误差动 ${ONE.x}，正好是斤数。` : key === 'err' ? tr`粉：误差每动 1，损失动 2r。误差越大，这一段越陡。` : Math.abs(v.r) < 0.11 ? tr`误差几乎是 0，右边是平的，乘出来也是 0。` : tr`w 先推动误差，误差再推动损失。两段斜率乘起来：${short(v.dLdr, 1)} × ${ONE.x} = ${short(v.dLdw, 1)}。`;
  };
  const eq = formula(eqEl, ['all green', 'err pink', 'feat blue', 'err2 pink', 'feat2 blue'], (name) => { lit = name; draw(); }, { opens: [tr`代进去`] });
  $('w').addEventListener('input', draw);
  draw();
}

// ---------- 三张矩阵图共用：4 单 × 3 个特征，照数学书的样子排，方括号里只有数 ----------
const { X: A, Y: PAID, w: WB, r: RB } = BIG, ROWS = A.length, COLS = WB.length, CW = 28, RH = 30;
const par = (v) => (v < 0 ? `(${short(v)})` : short(v));
const num = (n) => ['₁', '₂', '₃', '₄'][n];
/** 一对方括号，里面 rows 行 cols 列，(x, y) 是左上角 */
const brackets = (x, y, rows, cols, cw = CW) => { const w = cols * cw + 10, h = rows * RH; return `<path class="brk" d="M${x + 5} ${y}H${x}V${y + h}H${x + 5}M${x + w - 5} ${y}H${x + w}V${y + h}H${x + w - 5}"/>`; };
/** 一格数。state：on 点亮，cur 正算到它，off 淡下去 */
const cell = (tone, x, y, text, state = '', data = '', cw = CW) => `<g class="num t${tone} ${state}" ${data}><rect x="${x + 1}" y="${y + 2}" width="${cw - 2}" height="${RH - 4}" rx="5"/><text x="${x + cw / 2}" y="${y + RH / 2 + 5}" text-anchor="middle">${text}</text></g>`;
const tag = (x, y, text, state = '', tone = '', anchor = 'middle') => `<text class="mark ${tone} ${state}" x="${x}" y="${y}" text-anchor="${anchor}">${text}</text>`;
/** 点了公式的零件：是它就点亮，不是就淡下去；没点的时候，标出现在的 i、j */
const state = (lit, name, now) => (lit ? (lit === name && now ? 'on' : 'off') : now ? 'cur' : '');
/** 底下那行算式也跟着亮：公式的零件 → 算式里的颜色 */
const TONE = { err: 'pk', r: 'pk', feat: 'bl', xt: 'bl', weight: 'yl', sum: 'or', grad: 'gn' };
const follow = (el, lit) => { el.dataset.lit = TONE[lit] ?? ''; };
/** 点格子选 i、j，键盘也能用 */
const pickable = (box, go) => {
  const hit = (e) => { const t = e.target.closest('[data-pick]'); if (t) { e.preventDefault(); go(t.dataset); box.querySelector(`[data-pick="${t.dataset.pick}"]`)?.focus?.({ preventScroll: true }); } };
  box.addEventListener('click', hit);
  box.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') hit(e); });
};
const spot = (i, j) => `data-pick="${i},${j}" data-i="${i}" data-j="${j}" role="button" tabindex="0" aria-label="${tr`第 ${i + 1} 单，第 ${j + 1} 个特征`}"`;

// ---------- r = Xw − y 摊开：i 选一行，j 选一列 ----------
function expand(root, eqEl) {
  const $ = setup(root, `<small class="cap">${tr`4 单，3 个特征：斤数、公里数、袋子数。点 X 的一格，换 i 和 j`}</small><div id="top"></div><p class="ask small tight" id="sum" aria-live="polite"></p><p class="note tall" id="note"></p>`, 'mid');
  const x0 = 30, y0 = 44, xw = x0 + COLS * CW + 20, xy = xw + CW + 34, xr = xy + CW + 34, mid = y0 + (ROWS * RH) / 2 + 6;
  let i = 1, j = 0, lit = '';
  const draw = () => {
    $('top').innerHTML = `<svg class="pl fine mx" viewBox="0 0 320 172" role="group" aria-label="${tr`X 乘 w，减去 y，等于 r`}">
      ${A.map((_, m) => tag(12, y0 + m * RH + 20, `i=${m + 1}`, m === i ? 'now' : '')).join('')}${WB.map((_, k) => tag(x0 + 5 + k * CW + CW / 2, y0 - 8, `j=${k + 1}`, k === j ? 'now' : '')).join('')}
      ${tag(x0 + 5 + (COLS * CW) / 2, 14, 'X (4, 3)')}${tag(xw + 19, 14, 'w (3,)')}${tag(xy + 19, 14, 'y (4,)')}${tag(xr + 19, 14, 'r (4,)')}
      ${brackets(x0, y0, ROWS, COLS)}${A.flatMap((row, m) => row.map((v, k) => cell('b', x0 + 5 + k * CW, y0 + m * RH, v, lit === 'each' ? (m === i ? 'on' : 'off') : lit === 'feat' ? (m === i && k === j ? 'on' : 'off') : state(lit, 'feat', m === i) + (!lit && m === i && k === j ? ' key' : ''), spot(m, k)))).join('')}
      ${brackets(xw, y0 + RH / 2, COLS, 1)}${WB.map((v, k) => cell('y', xw + 5, y0 + RH / 2 + k * RH, v, lit === 'each' ? 'on' : lit ? (lit === 'weight' && k === j ? 'on' : 'off') : `cur${k === j ? ' key' : ''}`)).join('')}
      <text class="op" x="${xy - 12}" y="${mid}" text-anchor="middle">−</text>${brackets(xy, y0, ROWS, 1)}${PAID.map((v, m) => cell('n', xy + 5, y0 + m * RH, v, state(lit, 'paid', m === i))).join('')}
      <text class="op" x="${xr - 12}" y="${mid}" text-anchor="middle">=</text>${brackets(xr, y0, ROWS, 1)}${RB.map((v, m) => cell('p', xr + 5, y0 + m * RH, short(v), state(lit, 'err', m === i))).join('')}</svg>`;
    follow($('sum'), lit);
    $('sum').innerHTML = `r${num(i)} = ${A[i].map((v, k) => `<span class="${k === j ? 'term' : ''}"><i class="bl">${v}</i>×<i class="yl">${WB[k]}</i></span>`).join(' + ')} − ${PAID[i]} = <i class="pk">${short(RB[i])}</i>`;
    eq.set('err', short(RB[i])); eq.set('feat', String(A[i][j])); eq.set('weight', String(WB[j])); eq.set('paid', String(PAID[i])); eq.set('each', 'j = 1, 2, 3');
    $('note').textContent = lit === 'each' ? tr`i 不动，j 走完这一行：每个特征乘上自己的权重，加起来。`
      : lit === 'feat' ? tr`X 的第 ${i + 1} 行、第 ${j + 1} 列：第 ${i + 1} 单的第 ${j + 1} 个特征。` : lit === 'weight' ? tr`w${num(j)} 是第 ${j + 1} 个特征的权重，四单共用。`
      : lit === 'err' ? tr`第 ${i + 1} 单的误差。` : lit === 'paid' ? tr`第 ${i + 1} 单真的付了 ${PAID[i]} 元。` : tr`w${num(j)} 只出现在画线的那一项里，前面乘的是 ${A[i][j]}。`;
  };
  const eq = formula(eqEl, ['err pink', 'each', 'feat blue', 'weight gold', 'paid'], (name) => { lit = name; draw(); });
  pickable($('top'), (d) => { i = Number(d.i); j = Number(d.j); draw(); });
  draw();
}

// ---------- 盯住一列，一单一单往下加 ----------
function add(root, eqEl) {
  const $ = setup(root, `<div class="tabs" id="tabs"></div><div id="top"></div><p class="ask small tight" id="sum" aria-live="polite"></p><div class="acts"><button class="act" id="go" type="button"></button></div><p class="note tall" id="note"></p>`, 'mid');
  const x0 = 30, y0 = 44, xr = x0 + COLS * CW + 18, xp = xr + CW + 26, xs = xp + 62, end = y0 + ROWS * RH, G = gradOf(A, RB);
  let j = 0, i = 0, lit = '', wait = 0;
  const draw = () => {
    const t = terms(A, RB, j), so = t.map((_, m) => t.slice(0, m + 1).reduce((a, b) => a + b, 0)), done = i === ROWS - 1, walk = lit === 'sum';
    const seen = (m, s) => (m > i ? 'wait' : s);
    $('top').innerHTML = `<svg class="pl fine mx" viewBox="0 0 320 204" role="group" aria-label="${tr`X 的一列和误差，一行一行相乘，再往下累加`}">
      ${A.map((_, m) => tag(12, y0 + m * RH + 20, `i=${m + 1}`, walk ? (m === i ? 'now or' : '') : m === i ? 'now' : '')).join('')}${WB.map((_, k) => tag(x0 + 5 + k * CW + CW / 2, y0 - 8, `j=${k + 1}`, k === j ? 'now' : '')).join('')}
      ${tag(x0 + 5 + (COLS * CW) / 2, 14, 'X (4, 3)')}${tag(xr + 19, 14, 'r (4,)')}${tag(xp + 22, 14, tr`相乘`)}${tag(xs + 22, 14, tr`加到`)}
      ${brackets(x0, y0, ROWS, COLS)}${A.flatMap((row, m) => row.map((v, k) => cell('b', x0 + 5 + k * CW, y0 + m * RH, v, walk ? (k === j ? (m <= i ? 'on' : 'cur') : 'off') : lit ? (lit === 'feat' && k === j && m === i ? 'on' : 'off') : k === j ? `cur${m === i ? ' key' : ''}` : 'far', spot(m, k)))).join('')}
      ${brackets(xr, y0, ROWS, 1)}${RB.map((v, m) => cell('p', xr + 5, y0 + m * RH, short(v), walk ? (m <= i ? 'on' : 'cur') : lit ? (lit === 'err' && m === i ? 'on' : 'off') : `cur${m === i ? ' key' : ''}`)).join('')}
      ${t.map((v, m) => cell('n', xp, y0 + m * RH, short(v), seen(m, walk || !lit ? '' : 'off'), '', 44)).join('')}${so.map((v, m) => cell('o', xs, y0 + m * RH, short(v), seen(m, walk ? (m === i ? 'on' : '') : lit ? 'off' : m === i ? 'key' : ''), '', 44)).join('')}
      <path class="guide" d="M${xp} ${end + 6}H${xs + 44}"/>${tag(xs - 4, end + 27, '×', done ? (lit && lit !== 'two' ? 'off' : '') : 'wait', '', 'end')}${cell('n', xs, end + 7, `2/${ROWS}`, done ? state(lit, 'two', Boolean(lit)) : 'wait', '', 44)}
      ${tag(xp - 6, end + 27, `∂L/∂w${num(j)} =`, done ? (lit && lit !== 'grad' ? 'off' : 'now') : 'wait', 'gr', 'end')}${done ? cell('g', xp - 2, end + 7, short(G[j]), lit === 'grad' ? 'on' : lit ? 'off' : 'cur', '', 40) : ''}</svg>`;
    follow($('sum'), lit);
    $('sum').innerHTML = `${t.map((_, m) => `<span class="${m > i ? 'later' : m === i ? 'term' : ''}"><i class="pk">${par(RB[m])}</i>×<i class="bl">${A[m][j]}</i></span>`).join(' + ')} = <i class="or">${done ? short(so[ROWS - 1]) : '…'}</i>`;
    eq.set('grad', done ? short(G[j]) : '…'); eq.set('two', `2/${ROWS}`); eq.set('sum', `i = ${i + 1}`); eq.set('err', short(RB[i])); eq.set('feat', String(A[i][j]));
    $('go').textContent = done ? tr`从头再加` : tr`加下一单`;
    $('note').textContent = lit === 'feat' ? tr`第 ${i + 1} 行、第 ${j + 1} 列，是 ${A[i][j]}。i 往下走，它也往下走，但一直在第 ${j + 1} 列。`
      : lit === 'err' ? tr`第 ${i + 1} 单的误差，是 ${short(RB[i])}。` : lit === 'two' ? tr`2 来自平方求导，${ROWS} 是单数。` : walk ? tr`j 不动，i 从 1 走到 ${ROWS}，每一单加一项。`
      : done ? (G[j] > 0 ? tr`加完了。结果是正的，w${num(j)} 该调小。` : tr`加完了。结果是负的，w${num(j)} 该调大。`) : tr`第 ${i + 1} 单：${par(RB[i])} × ${A[i][j]} = ${short(t[i])}，加到 ${short(so[i])}。`;
    press(tabs, j);
  };
  const stop = () => clearInterval(wait);
  const play = () => { stop(); i = still() ? ROWS - 1 : 0; wait = setInterval(() => { if (i < ROWS - 1) { i++; draw(); } if (i >= ROWS - 1) stop(); }, 700); };
  const tabs = WB.map((_, k) => make('btn', `j = ${k + 1}`, () => { stop(); j = k; i = 0; draw(); }));
  $('tabs').append(...tabs);
  $('go').addEventListener('click', () => { stop(); i = i === ROWS - 1 ? 0 : i + 1; draw(); });
  const eq = formula(eqEl, ['grad green', 'two', 'sum orange', 'err pink', 'feat blue'], (name) => { lit = name; if (name === 'sum') play(); else stop(); if (name === 'grad' || name === 'two') i = ROWS - 1; draw(); });
  pickable($('top'), (d) => { stop(); i = Number(d.i); j = Number(d.j); draw(); });
  draw();
  return stop;
}

// ---------- 三个 j 一起算：X 的列转成行，就是一次矩阵乘法 ----------
function turn(root, eqEl) {
  const G = gradOf(A, RB), y0 = 34, H = ROWS * RH, xg = 2, xx = 92, xr = xx + ROWS * CW + 20, mid = y0 + H / 2 + 6, off = (rows) => y0 + ((ROWS - rows) * RH) / 2;
  const $ = setup(root, `<div id="top"><svg class="pl fine mx" viewBox="0 0 320 172" role="group" aria-label="${tr`梯度等于 2/4 乘 X 的转置，再乘 r`}">${tag(xg + 24, 14, '∇L (3,)')}<text class="mark" id="xn" x="${xx + 5 + (ROWS * CW) / 2}" y="14" text-anchor="middle"></text>${tag(xr + 19, 14, 'r (4,)')}
    ${brackets(xg, off(COLS), COLS, 1, 38)}${G.map((v, k) => cell('g', xg + 5, off(COLS) + k * RH, short(v), '', `data-g="${k}" data-pick="g${k}" data-j="${k}" role="button" tabindex="0" aria-label="${tr`梯度第 ${k + 1} 格`}"`, 38)).join('')}
    <text class="op" x="59" y="${mid}" text-anchor="middle">=</text><g class="two" id="two"><text x="79" y="${mid - 13}" text-anchor="middle">2</text><path d="M71 ${mid - 6}H87"/><text x="79" y="${mid + 9}" text-anchor="middle">${ROWS}</text></g>
    <g id="brk"></g>${A.flatMap((row, m) => row.map((v, k) => `<g class="slide" data-x="${m},${k}">${cell('b', 0, 0, v)}</g>`)).join('')}${brackets(xr, y0, ROWS, 1)}${RB.map((v, m) => cell('p', xr + 5, y0 + m * RH, short(v), '', 'data-r')).join('')}</svg></div>
    <p class="ask small tight" id="sum" aria-live="polite"></p><div class="acts"><button class="act" id="flip" type="button"></button></div><p class="note tall" id="note"></p>`, 'mid');
  let j = 0, flipped = false, lit = '';
  const paintNum = (g, tone, s) => g.setAttribute('class', `num t${tone} ${s}`);
  const draw = () => {
    root.querySelectorAll('[data-x]').forEach((g) => { const [m, k] = g.dataset.x.split(',').map(Number), pad = flipped ? 0 : CW / 2; g.style.transform = `translate(${xx + 5 + pad + (flipped ? m : k) * CW}px,${flipped ? off(COLS) + k * RH : y0 + m * RH}px)`; paintNum(g.firstElementChild, 'b', lit === 'xt' ? 'on' : lit ? 'off' : k === j ? 'cur key' : 'far'); });
    root.querySelectorAll('[data-r]').forEach((g) => paintNum(g, 'p', lit === 'r' ? 'on' : lit ? 'off' : 'cur'));
    root.querySelectorAll('[data-g]').forEach((g, k) => paintNum(g, 'g', lit === 'grad' ? 'on' : lit ? 'off' : k === j ? 'cur key' : 'far'));
    $('two').setAttribute('class', `two ${lit === 'two' ? 'lit' : lit ? 'off' : ''}`);
    $('brk').innerHTML = flipped ? brackets(xx, off(COLS), COLS, ROWS) : brackets(xx + CW / 2, y0, ROWS, COLS);
    $('xn').textContent = flipped ? 'Xᵀ (3, 4)' : 'X (4, 3)';
    const all = terms(A, RB, j).reduce((a, b) => a + b, 0);
    follow($('sum'), lit);
    $('sum').innerHTML = `${A.map((row, m) => `<i class="bl">${row[j]}</i>×<i class="pk">${par(RB[m])}</i>`).join(' + ')} = ${short(all)}<br>2/${ROWS} × ${par(all)} = <i class="gn">${short(G[j])}</i>`;
    $('flip').textContent = flipped ? tr`转回去` : tr`把列转成行`;
    $('note').textContent = lit === 'grad' ? tr`三个权重，三个偏导数，和 w 一样大。点一格看它怎么来的。` : lit === 'xt' ? tr`原来的 3 列，现在是 3 行。` : lit === 'r' ? tr`四单的误差，每一格梯度都用到全部四个。` : lit === 'two' ? tr`每一格都乘同一个 2/n，所以放在最外面。`
      : flipped ? tr`第 ${j + 1} 行去碰 r，得到第 ${j + 1} 格。这就是一次普通的矩阵乘法。` : tr`第 ${j + 1} 格梯度，用的是 X 的第 ${j + 1} 列。可 @ 只会拿左边的行去碰。`;
  };
  pickable($('top'), (d) => { j = Number(d.j); draw(); });
  $('flip').addEventListener('click', () => { flipped = !flipped; draw(); });
  const eq = formula(eqEl, ['grad green', 'two', 'xt blue', 'r pink'], (name) => { lit = name; if (name === 'xt') flipped = true; draw(); });
  eq.set('two', `2/${ROWS}`);
  draw();
}

const quiz = choose([
  { ask: '2 单，3 个特征，误差是 [1, 1]。梯度是多少？', code: 'X = [[1, 0, 2],\n     [0, 1, 1]]\nr = [1, 1]', options: ['[1, 1, 3]', '[3, 2]', '[2, 2]'], right: 0, why: '三个权重，梯度就有三格。每一格是 X 的一列点乘 r：1、1、3，再乘 2/n = 1。[3, 2] 是按行加的，走错了方向。' },
  { ask: 'X 是 (8, 3)，y 是 (8,)。误差 r 和梯度各是什么 shape？', options: ['(8,) 和 (3,)', '(3,) 和 (8,)', '都是 (8, 3)'], right: 0, why: '一单一个误差，8 个；一个权重一个偏导数，3 个。梯度总是和 w 一样大。' },
  { ask: '为什么是 Xᵀ，不是 X？', options: ['不转的话 shape 对不上', '每一格梯度，要拿 X 的一列去碰误差', '写成这样比较整齐'], right: 1, why: '@ 只会拿左边的一行去碰。要用列，就得先把列转成行。shape 对得上只能说明没写反，不是原因。' }
]);

export const mounts = { guess, pass, expand, add, turn, quiz };
