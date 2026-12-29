// 3.2 数值梯度的 demo。在页面里写 <Demo name="numeric/approach" />。
import { setup } from '../shelf/dom.js';
import { CELLS, axes, fix } from '../plot/math.js';
import { biggest, canvasPic, choose, guess, paint, range, still, ticker } from '../plot/dom.js';
import { formula } from '../plot/formula.js';
import { G0, NAMES } from '../gradient/math.js';
import { AT, CURVE, EXACT, PARAMS, PICK, TRUE, bound, cube, measure, moved, partsOf, same, slopes, tangent } from './math.js';
import { tr } from '../i18n/index.js';

const on = (lit, ...names) => (lit && !names.includes(lit) ? ' off' : '');
const seg = (cls, [x1, y1], [x2, y2]) => `<path class="${cls}" d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}"/>`;
const word = (cls, x, y, anchor, text) => `<text class="lab ${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}">${text}</text>`;
const dot = (cls, [x, y], r = 5.5) => `<circle class="${cls}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`;
const signed = (x, n = 2) => (x > 0 ? '+' : '') + fix(x, n);

// ---------- 开头：把第二个点挪过来，挪到重合就算不出来了 ----------
function approach(root) {
  const v = axes({ w: 320, h: 230, x: [1.5, 3.15], y: [2, 30], l: 14, r: 12, t: 20, b: 24 });
  const $ = setup(root, `<div id="top"></div>${range('h', [0, 1, 0.05], 0.8, tr`两个点的距离`)}<div class="trio" id="trio"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const draw = () => {
    const h = Number($('h').value), s = h ? slopes(h).forward : 0, P = [v.X(AT), v.Y(cube(AT))], Q = [v.X(AT + h), v.Y(cube(AT + h))], at = (x) => [v.X(x), v.Y(cube(AT) + s * (x - AT))];
    $('hV').textContent = h.toFixed(2);
    $('top').innerHTML = `<svg class="pl diff" viewBox="0 0 320 230" role="img" aria-label="${tr`一条曲线和上面的两个点`}"><path class="axis" d="M14 20V206H308"/><text x="20" y="16">↑ L</text><text x="308" y="222" text-anchor="end">w →</text>
      <path class="curve" d="${v.path(cube, 60, 1.5, 3.08)}"/>${h ? `${seg('measured thin', at(1.6), at(Math.min(3.1, AT + 21 / s)))}${seg('run', P, [Q[0], P[1]])}${seg('rise', [Q[0], P[1]], Q)}` : ''}${dot('here', P, 6.5)}${dot('there', Q, 6.5)}</svg>`;
    $('trio').innerHTML = [[tr`w 动了`, h ? signed(h) : '0'], [tr`L 变了`, h ? signed(cube(AT + h) - 8) : '0'], [tr`两者的比`, h ? fix(s) : '0 ÷ 0']].map(([a, b]) => `<div><small>${a}</small><code>${b}</code></div>`).join('');
    $('note').textContent = !h ? tr`两个点重合，只剩 0 ÷ 0，算不出来。` : h <= 0.2 ? tr`比值快稳下来了。再近一点？` : tr`离得远，量到的是一大段的平均，不是脚下。`;
  };
  $('h').addEventListener('input', draw);
  draw();
}

// ---------- 前向差分：右边一把尺子，量“往右走 1 升多少”，刚好就是斜率 ----------
/** 尺子：真的斜率、弯曲、剩下的，一段接一段；旁边的绿线是量出的总和 */
function ruler(v, lit, { real, bend, rest }, base) {
  const x = v.X(AT + 1) + 6, y = (h) => v.Y(base + h), s = real + bend + rest, side = bend < 0 ? 9 : 0;
  return `<g class="${on(lit, 'real')}">${seg('real', [x, y(0)], [x, y(real)])}${word('real', x + 16, y(real * (bend < 0 ? 0.1 : 0.45)), 'start', fix(real))}</g>
    <g class="${on(lit, 'bend')}">${seg('bend', [x + side, y(real)], [x + side, y(real + bend)])}${Math.abs(bend) > 1.2 ? word('bend', x + 16, y(real + bend / 2) + 4, 'start', signed(bend)) : ''}</g>
    <g class="${on(lit, 'rest')}">${seg('rest', [x + side, y(real + bend)], [x + side, y(s)])}</g>
    <g class="${on(lit, 'all')}">${seg('all', [x - 8, y(0)], [x - 8, y(s)])}${word('all', x + 16, bend < 0 ? y(s) + 14 : y(s) - 2, 'start', fix(s))}</g>`;
}

function forward(root, eqEl) {
  const v = axes({ w: 320, h: 300, x: [1.6, 3], y: [3, 28], l: 12, r: 72, t: 22, b: 40 });
  const $ = setup(root, `<small class="cap">${tr`L = w³，从 w = 2 往右量。斜率就是往右走 1，升了多少`}</small><div id="top"></div>${range('e', [0.05, 1, 0.05], 0.6, 'ε')}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const draw = () => {
    const e = Number($('e').value), q = partsOf(e), s = q.real + q.bend + q.rest, P = [v.X(AT), v.Y(8)], Q = [v.X(AT + e), v.Y(cube(AT + e))], floor = v.Y(3);
    $('eV').textContent = e.toFixed(2);
    $('top').innerHTML = `<svg class="pl diff" viewBox="0 0 320 300" role="img" aria-label="${tr`黄线是切线，绿线连着两个点，右边的尺子把量出的斜率分成三段`}"><path class="axis" d="M12 22V${floor}H${v.X(3)}"/><text x="18" y="16">↑ L</text>
      <path class="curve" d="${v.path(cube, 60, 1.6, 3)}"/><path class="guide" d="M${P[0]} ${P[1]}H${v.X(3)}"/>
      <g class="${on(lit, 'real', 'bend')}">${seg('real thin', P, [v.X(3), v.Y(20)])}</g>
      <g class="${on(lit, 'all', 'bend', 'rest')}">${seg('measured', P, [v.X(3), v.Y(8 + s)])}</g>
      <g class="${on(lit, 'all', 'bend', 'rest')}">${seg('run', [P[0], floor + 14], [Q[0], floor + 14])}${word('run', (P[0] + Q[0]) / 2, floor + 32, 'middle', 'ε')}<path class="guide" d="M${P[0]} ${P[1]}V${floor + 20}M${Q[0]} ${Q[1]}V${floor + 20}"/></g>
      ${ruler(v, lit, q, 8)}${dot('here', P, 6.5)}${dot(`there${on(lit, 'all', 'bend', 'rest')}`, Q, 6.5)}</svg>`;
    for (const [n, x] of [['all', s], ['real', q.real], ['bend', q.bend], ['rest', q.rest]]) eq.set(n, fix(x, 2));
    $('note').textContent = lit === 'all' ? tr`绿：连起两个点，每往右 1，升 ${fix(s)}。` : lit === 'real' ? tr`黄：切线，每往右 1，升 12。这才是要找的。` : lit === 'bend' ? tr`粉：曲线往上弯，绿线就比切线陡。ε 减半，它也减半。` : lit === 'rest' ? tr`橙：${fix(q.rest, 4)}，是 ε²。除以 ε 以后也趋于 0。` : tr`多出来的 ${fix(q.bend + q.rest)}，几乎全是粉色那一段。`;
  };
  const eq = formula(eqEl, ['all green', 'real gold', 'bend pink', 'rest orange'], (name) => { lit = name; draw(); });
  $('e').addEventListener('input', draw);
  draw();
}

// ---------- 中心差分：往左量，误差变号；两边平均，正好抵消 ----------
function central(root, eqEl) {
  const v = axes({ w: 320, h: 310, x: [0.95, 3.05], y: [-6, 29], l: 12, r: 62, t: 22, b: 40 });
  const $ = setup(root, `<div id="top"></div>${range('e', [0.1, 1, 0.05], 0.8, 'ε')}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '', both = false;
  const draw = () => {
    const e = Number($('e').value), q = partsOf(e), floor = v.Y(-6), P = [v.X(AT), v.Y(8)], at = (x, f = cube) => [v.X(x), v.Y(f(x))], R = at(AT - e), Q = at(AT + e), s = both ? q.real + q.rest : q.real - q.bend + q.rest;
    const key = { mid: 'all', real2: 'real', rest2: 'rest' }[lit] ?? lit, chord = (x) => cube(AT - e) + s * (x - AT + e), copy = (x) => cube(AT - e) + TRUE * (x - AT + e), lift = (x) => cube(x) - tangent(x);
    $('eV').textContent = e.toFixed(2);
    const base = `<path class="axis" d="M12 22V${floor}H${v.X(3.05)}"/><text x="18" y="16">↑ L</text><path class="curve" d="${v.path(cube, 60, 0.95, 3.05)}"/>`;
    const run = (from, to, text) => `<g class="${on(key, 'all')}">${seg('run', [v.X(from), floor + 14], [v.X(to), floor + 14])}${word('run', v.X((from + to) / 2), floor + 32, 'middle', text)}</g>`;
    $('top').innerHTML = `<svg class="pl diff" viewBox="0 0 320 310" role="img" aria-label="${both ? tr`连起左右两个点的绿线，和切线几乎平行` : tr`从左边量，绿线比切线平`}">${base}
      <g class="${on(key, 'real', 'bend')}">${seg('real thin', at(1, tangent), at(3, tangent))}</g>
      ${both ? `${run(AT - e, AT + e, '2ε')}
        <g class="${on(key, 'rest', 'real')}">${seg('real thin dash', at(AT - e, copy), at(AT + e, copy))}</g>
        <g class="${on(key, 'bend', 'real')}">${[AT - e, AT + e].map((x) => seg('bend', at(x, tangent), at(x))).join('')}${e > 0.45 ? word('bend', R[0] + 8, v.Y(tangent(AT - e)) + 14, 'start', signed(lift(AT - e))) + word('bend', Q[0] + 20, v.Y(tangent(AT + e)) + 6, 'start', signed(lift(AT + e))) : ''}</g>
        <g class="${on(key, 'all', 'rest')}">${seg('measured', at(AT - e, chord), at(AT + e, chord))}</g>
        <g class="${on(key, 'rest')}">${[at(AT + e, copy), at(AT + e)].map(([x, y]) => [x + 13, y]).reduce((a, b) => seg('rest', a, b))}</g>${dot('there', R, 6.5)}${dot('there', Q, 6.5)}`
      : `${run(AT - e, AT, 'ε')}<path class="guide" d="M${P[0]} ${P[1]}H${v.X(3)}"/><g class="${on(key, 'all', 'bend', 'rest')}">${seg('measured', at(AT - e, chord), [v.X(3), v.Y(8 + s)])}</g>${ruler(v, key, { ...q, bend: -q.bend }, 8)}${dot('there', R, 6.5)}`}
      ${dot('here', P, 6.5)}</svg>`;
    for (const [n, x] of [['all', q.real - q.bend + q.rest], ['real', q.real], ['bend', q.bend], ['rest', q.rest], ['mid', q.real + q.rest], ['real2', q.real], ['rest2', q.rest]]) eq.set(n, fix(x));
    $('note').textContent = both
      ? (key === 'all' ? tr`绿：连起左右两个点，每往右 1，升 ${fix(s)}，正好是两次的平均。` : key === 'real' ? tr`黄虚线和切线平行，也从左边那个点出发。绿线几乎盖住了它。` : key === 'rest' ? tr`橙：抬高的差了一点点，绿线才歪了这么多。` : tr`粉：曲线把两头都抬到切线上面，高度差不多。整条线往上移，斜率几乎不变。`)
      : (key === 'all' ? tr`绿：连起左边的点，每往右 1，只升 ${fix(s)}。` : key === 'real' ? tr`黄：切线，还是 12。` : key === 'bend' ? tr`粉：和往右量时一样长，这次是往下扣。` : key === 'rest' ? tr`橙：${fix(q.rest)}，和往右量时一样。` : tr`往右量，多了 ${fix(q.bend)}；往左量，少了 ${fix(q.bend)}。`);
  };
  const eq = formula(eqEl, ['all green', 'real gold', 'bend pink', 'rest orange', 'mid green', 'real2 gold', 'rest2 orange'], (name) => { lit = name; draw(); }, { opens: [tr`和往右的取平均`], onOpen: () => { both = true; lit = ''; draw(); } });
  $('e').addEventListener('input', draw);
  draw();
}

// ---------- ε 一路缩小，两个损失还剩几位不一样 ----------
const power = (p) => `10<sup>−${p}</sup>`;
const sci = (x) => x.toExponential(1).replace('-', '−').replace('-', '−').replace('+', '');
function digits(root) {
  const $ = setup(root, `${range('p', [1, 16, 1], 2, 'ε')}<div class="twin" id="twin"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const truth = EXACT.W[0][PICK];
  const draw = () => {
    const p = Number($('p').value), e = 10 ** -p, up = moved(e), down = moved(-e), s = (up - down) / (2 * e), A = up.toFixed(17), B = down.toFixed(17), n = same(A, B), S = fix(s, 12), T = fix(truth, 12), k = same(S, T);
    $('pV').innerHTML = power(p);
    $('twin').innerHTML = [['L(w + ε)', A, n], ['L(w − ε)', B, n]].map(([t, x, m]) => `<div><small>${t}</small><code><s>${x.slice(0, m)}</s><b>${x.slice(m)}</b></code></div>`).join('')
      + `<div class="final"><small>${tr`相减，再除以 2ε`}</small><code><b>${S.slice(0, k)}</b><i>${S.slice(k)}</i></code></div><div class="final"><small>${tr`真的斜率`}</small><code><b>${T}</b></code></div>`;
    $('note').textContent = n >= 18 ? tr`两个损失一模一样，相减得 0，什么都没量到。` : p < 5 ? tr`粉色是错的位数。ε 还在变小，对的位数越来越多。` : p < 7 ? tr`对的位数最多，就在这附近。` : tr`两个损失前面全一样（灰色），一减就没了。剩下的几位本来就不准，对的位数反而变少。`;
  };
  $('p').addEventListener('input', draw);
  draw();
}

// ---------- 总误差：两条斜线，一条管右边，一条管左边 ----------
function total(root, eqEl) {
  const v = axes({ w: 320, h: 270, x: [-0.6, -16.4], y: [-13, 1.2], l: 46, r: 10, t: 24, b: 34 });
  const $ = setup(root, `<small class="cap">${tr`圆点是实测：1587 个偏导数一起量，每个 ε 量一遍`}</small><div id="top"></div>${range('p', [1, 16, 1], 3, 'ε')}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const span = (f, a, b) => `M${v.X(a).toFixed(1)} ${v.Y(f(a)).toFixed(1)}L${v.X(b).toFixed(1)} ${v.Y(f(b)).toFixed(1)}`;
  const bend = (x) => Math.log10(bound(10 ** x).bend), round = (x) => Math.log10(bound(10 ** x).round), sum = (x) => { const b = bound(10 ** x); return Math.log10(b.bend + b.round); };
  const draw = () => {
    const p = Number($('p').value), b = bound(10 ** -p), got = CURVE.find((c) => c.p === p).central, x = v.X(-p), floor = v.Y(-13);
    $('pV').innerHTML = power(p);
    $('top').innerHTML = `<svg class="pl diff" viewBox="0 0 320 270" role="img" aria-label="${tr`误差随 ε 变小先降后升，粉线是弯曲，蓝线是舍入`}"><path class="axis" d="M46 24V${floor}H310"/><text x="6" y="14">${tr`相对误差`}</text>
      ${[[0, '1'], [-5, '1e−5'], [-10, '1e−10']].map(([y, t]) => `<path class="grid" d="M46 ${v.Y(y)}H310"/><text x="41" y="${v.Y(y) + 4}" text-anchor="end">${t}</text>`).join('')}${[-1, -5, -10, -15].map((t) => `<text x="${v.X(t)}" y="${floor + 16}" text-anchor="middle">1e−${-t}</text>`).join('')}<text x="310" y="${floor + 30}" text-anchor="end">${tr`ε 越来越小 →`}</text>
      <path class="total${on(lit, 'err')}" d="${Array.from({ length: 80 }, (_, i) => -0.7 - (15.5 * i) / 79).map((t, i) => `${i ? 'L' : 'M'}${v.X(t).toFixed(1)} ${v.Y(sum(t)).toFixed(1)}`).join('')}"/>
      <path class="bend thin${on(lit, 'bend')}" d="${span(bend, -0.7, -6.6)}"/><path class="round thin${on(lit, 'round')}" d="${span(round, -3.2, -16.2)}"/>
      ${lit === 'round' ? '' : word('bend', v.X(-2.1), v.Y(-7.6), 'middle', 'aε²')}${lit === 'bend' ? '' : word('round', v.X(-12.6), v.Y(-7.6), 'middle', 'δ/ε')}
      ${CURVE.map((c) => dot(`dot2${on(lit, 'err')}`, [v.X(-c.p), v.Y(Math.log10(c.central))], 3.5)).join('')}<path class="guide" d="M${x} ${floor}V${v.Y(Math.log10(got))}"/>${dot('here', [x, v.Y(Math.log10(got))], 7)}</svg>`;
    eq.set('err', sci(got));
    eq.set('bend', sci(b.bend));
    eq.set('round', sci(b.round));
    $('note').textContent = lit === 'bend' ? tr`粉：ε 缩到十分之一，它缩到百分之一。` : lit === 'round' ? tr`蓝：ε 缩到十分之一，它放大 10 倍。` : lit === 'err' ? tr`实测的误差是 ${sci(got)}，没有超过两项的和。` : p < 5 ? tr`粉色大得多，误差由弯曲说了算。ε 该再小一点。` : p < 7 ? tr`两项差不多大，误差降到了最低。` : tr`蓝色大得多，误差由舍入说了算。ε 太小了。`;
  };
  const eq = formula(eqEl, ['err', 'bend pink', 'round blue'], (name) => { lit = name; draw(); });
  $('p').addEventListener('input', draw);
  draw();
}

// ---------- 一格一格量完 1587 个 ----------
function sweep(root) {
  const $ = setup(root, `<div class="acts"><button class="act" id="go" type="button">${tr`开始量`}</button></div>
    <div class="three">${NAMES.map((n, j) => `<figure>${canvasPic(`c${j}`)}<figcaption>${tr`${tr(n)}那一层`}</figcaption></figure>`).join('')}</div>
    <div class="trio two" id="trio"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'wide');
  const got = new Float64Array(PARAMS), SIZE = 3 * CELLS, top = biggest(...G0.W);
  let done = 0;
  const draw = () => {
    NAMES.forEach((_, j) => paint($(`c${j}`), got.subarray(j * CELLS, (j + 1) * CELLS), top));
    $('trio').innerHTML = [[tr`量好的偏导数`, `${done} / ${PARAMS}`], [tr`算过的损失`, tr`${done * 2} 次`]].map(([a, b]) => `<div><small>${a}</small><code>${b}</code></div>`).join('');
    $('go').textContent = done === PARAMS ? tr`再量一遍` : t.on ? tr`停一下` : done ? tr`接着量` : tr`开始量`;
    $('note').textContent = done === PARAMS ? tr`量完了，参数还一步没走。每走一步，都要这样从头量一遍。` : done ? tr`一格挪两下，算两次损失，再挪回去，换下一格。` : tr`从 W = 0、b = 0 出发，真的去量，不用公式。`;
  };
  const t = ticker(() => { const to = still() ? PARAMS : Math.min(PARAMS, done + 7); for (; done < to; done++) got[done] = measure(done); if (done === PARAMS) t.on = false; draw(); return t.on; });
  $('go').addEventListener('click', () => { if (t.on) { t.stop(); draw(); return; } if (done === PARAMS) { done = 0; got.fill(0); } t.start(); draw(); });
  draw();
  return () => t.stop();
}

const count = guess({ ask: '1587 个参数，两边都挪，算一次梯度要算几次损失？', options: ['2 次', '1587 次', '3174 次'], right: 2 });
const quiz = choose([
  { ask: 'f(w) = w²，在 w = 3，ε = 0.1。两边都挪，算出来的斜率是多少？', code: '(3.1**2 - 2.9**2) / 0.2', options: ['6.1', '6', '5.9'], right: 1, why: '(9.61 − 8.41) ÷ 0.2 = 6，和 2w 一点不差。二次函数上，两边的误差正好完全抵消。' },
  { ask: 'f(w) = w[0]² + 3·w[0]·w[1]，w = [1, 2]。只挪 w[1]，斜率是多少？', options: ['8', '3', '11'], right: 1, why: 'w[0] 固定是 1，f 就是 1 + 3·w[1]，斜率是 3。w[0] 的那个才是 8。' },
  { ask: '为什么 ε 不能取 1e-20？', options: ['电脑记不住这么小的数', '加到权重上，权重根本没变', '算得太慢'], right: 1, why: '1e-20 本身记得住，可是小数只记得住约 16 位有效数字，1.0 + 1e-20 还是 1.0，两次损失一模一样。' }
]);

export const mounts = { approach, forward, central, digits, total, sweep, count, quiz };
