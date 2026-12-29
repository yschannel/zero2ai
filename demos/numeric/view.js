// 3.2 数值梯度的 demo。在页面里写 <Demo name="numeric/approach" />。
import { setup } from '../shelf/dom.js';
import { CELLS, axes, fix } from '../plot/math.js';
import { biggest, canvasPic, choose, guess, paint, range, still, ticker } from '../plot/dom.js';
import { formula } from '../plot/formula.js';
import { G0, NAMES } from '../gradient/math.js';
import { AT, EXACT, PARAMS, PICK, TRUE, cube, measure, moved, partsOf, rightDigits, same, slopes, tangent } from './math.js';
import { tr } from '../i18n/index.js';

const on = (lit, ...names) => (lit && !names.includes(lit) ? ' off' : '');
const at = (v, x, f = cube) => [v.X(x), v.Y(f(x))];
const seg = (cls, [x1, y1], [x2, y2]) => `<path class="${cls}" d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}"/>`;
const word = (cls, x, y, anchor, text) => `<text class="lab ${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}">${text}</text>`;
const dot = (cls, [x, y], r = 4.5) => `<circle class="${cls}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`;
const signed = (x, n = 2) => (x > 0 ? '+' : '') + fix(x, n);
/** 过 (x0, y0)、斜率 k 的直线，画在 a 到 b 之间 */
const ruled = (v, cls, x0, k, a, b) => seg(cls, at(v, a, (x) => cube(x0) + k * (x - x0)), at(v, b, (x) => cube(x0) + k * (x - x0)));
/** 两条都经过 w 的直线，中间夹着的那一片就是误差 */
const wedge = (v, cls, k, end) => { const [p, q, r] = [at(v, AT), at(v, end, tangent), at(v, end, (x) => 8 + k * (x - AT))]; return `<path class="${cls}" d="M${p.map((n) => n.toFixed(1))}L${q.map((n) => n.toFixed(1))}L${r.map((n) => n.toFixed(1))}Z"/>`; };
/** 横着量 ε 的细线，两头有小竖线 */
const span = (v, a, b, y, text) => `<path class="run" d="M${v.X(a).toFixed(1)} ${y - 4}v8m0 -4H${v.X(b).toFixed(1)}m0 -4v8"/>${word('run', v.X((a + b) / 2), y + 18, 'middle', text)}`;
/** 底下三根对齐的细条：真的、误差、量出的 */
function bars(y, lit, bend, rest) {
  const X = (s) => 12 + s * 10.5, s = TRUE + bend + rest, row = (k) => y + k * 20;
  return `<path class="guide" d="M${X(TRUE)} ${row(0) - 8}V${row(2) + 6}M${X(s).toFixed(1)} ${row(1) - 6}V${row(2) + 6}"/>
    <g class="${on(lit, 'real')}">${seg('real', [X(0), row(0)], [X(TRUE), row(0)])}${word('real', 232, row(0) + 4, 'start', tr`真的 ${fix(TRUE)}`)}</g>
    <g class="${on(lit, 'bend', 'rest')}">${bend ? `<g class="${on(lit, 'bend')}">${seg('bend', [X(TRUE), row(1)], [X(TRUE + bend), row(1)])}</g>` : ''}<g class="${on(lit, 'rest')}">${seg('rest', [X(TRUE + bend), row(1) + (bend < 0 ? 4 : 0)], [X(s), row(1) + (bend < 0 ? 4 : 0)])}</g>${word(bend ? 'bend' : 'rest', 232, row(1) + 4, 'start', tr`误差 ${signed(bend + rest)}`)}</g>
    <g class="${on(lit, 'all')}">${seg('all', [X(0), row(2)], [X(s), row(2)])}${word('all', 232, row(2) + 4, 'start', tr`量出 ${fix(s)}`)}</g>`;
}

// ---------- 开头：两点连线近似切线，越近越像，重合就算不出来 ----------
function approach(root) {
  const v = axes({ w: 320, h: 236, x: [1.3, 3.15], y: [-1, 30], l: 14, r: 12, t: 20, b: 24 });
  const $ = setup(root, `<div id="top"></div>${range('h', [0, 1, 0.05], 1, tr`两个点的距离`)}<div class="trio" id="trio"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const draw = () => {
    const h = Number($('h').value), s = h ? slopes(h).forward : 0, far = (k) => Math.min(3.1, AT + 21 / k);
    $('hV').textContent = h.toFixed(2);
    // 拖过的地方留下淡淡的连线，看得出它们在往切线上靠
    $('top').innerHTML = `<svg class="pl diff" viewBox="0 0 320 236" role="img" aria-label="${tr`绿线连着两个点，黄线是切线。两个点越近，绿线越贴近黄线`}"><path class="axis" d="M14 20V212H308"/><text x="20" y="16">↑ L</text><text x="308" y="228" text-anchor="end">w →</text>
      <path class="curve" d="${v.path(cube, 60, 1.3, 3.08)}"/>${ruled(v, 'real', AT, TRUE, 1.3, 3.1)}
      ${[1, 0.8, 0.6, 0.4, 0.2].filter((g) => g > h + 1e-9).map((g) => { const k = slopes(g).forward; return ruled(v, 'ghost', AT, k, AT - 8 / k, far(k)); }).join('')}
      ${h ? ruled(v, 'all', AT, s, AT - 8 / s, far(s)) : ''}${dot('there', at(v, AT + h))}${dot('here', at(v, AT))}</svg>`;
    $('trio').innerHTML = [[tr`w 动了`, h ? signed(h) : '0'], [tr`L 变了`, h ? signed(cube(AT + h) - 8) : '0'], [tr`连线的斜率`, h ? fix(s) : '0 ÷ 0']].map(([a, b]) => `<div><small>${a}</small><code>${b}</code></div>`).join('');
    $('note').textContent = h ? tr`黄线是切线，斜率 12。绿线还差 ${fix(s - TRUE)}。` : tr`两个点重合，连不成线，只剩 0 ÷ 0。`;
  };
  $('h').addEventListener('input', draw);
  draw();
}

// ---------- 前向、后向差分：两条线夹着的那一片，就是误差 ----------
function oneSide(root, dir, bind) {
  const v = axes({ w: 320, h: 330, x: dir > 0 ? [1.6, 3.1] : [0.9, 2.5], y: dir > 0 ? [2, 29] : [-6, 17], l: 12, r: 12, t: 20, b: 112 });
  const [left, right] = dir > 0 ? [1.6, 3.05] : [0.95, 2.5], end = dir > 0 ? AT + 1 : AT - 1;
  const $ = setup(root, `<small class="cap">${dir > 0 ? tr`L = w³，w = 2，往右挪` : tr`还是 L = w³，w = 2，往左挪`}</small><div id="top"></div>${range('e', [0.05, 1, 0.05], 1, 'ε')}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const draw = () => {
    const e = Number($('e').value), { bend, rest } = partsOf(e), s = TRUE + dir * bend + rest, floor = v.h - 112, to = AT + dir * e;
    $('eV').textContent = e.toFixed(2);
    $('top').innerHTML = `<svg class="pl diff" viewBox="0 0 320 330" role="img" aria-label="${tr`绿线连着两个点，黄线是切线，中间夹着的是误差`}"><path class="axis" d="M12 20V${floor}H308"/><text x="18" y="16">↑ L</text>
      ${wedge(v, `wedge${on(lit, 'bend', 'rest')}`, s, end)}<path class="curve" d="${v.path(cube, 60, left, dir > 0 ? 3.05 : 2.5)}"/>
      <g class="${on(lit, 'real', 'bend', 'rest')}">${ruled(v, 'real', AT, TRUE, dir > 0 ? 1.6 : 1, dir > 0 ? 3.05 : 2.5)}</g><g class="${on(lit, 'all', 'bend', 'rest')}">${ruled(v, 'all', AT, s, left, dir > 0 ? Math.min(3.05, AT + 20 / s) : right)}</g>
      <path class="guide" d="M${v.X(AT)} ${v.Y(8)}V${floor + 10}M${v.X(to)} ${v.Y(cube(to))}V${floor + 10}"/>${span(v, Math.min(AT, to), Math.max(AT, to), floor + 14, e > 0.12 ? 'ε' : '')}
      ${dot('there', at(v, to))}${dot('here', at(v, AT))}${bars(floor + 56, lit, dir * bend, rest)}</svg>`;
    for (const [n, x] of [['all', s], ['real', TRUE], ['bend', bend], ['rest', rest]]) eq.set(n, fix(x));
    $('note').textContent = lit === 'all' ? tr`绿：两点连线的斜率。` : lit === 'real' ? tr`黄：切线的斜率，这才是要找的。` : lit === 'bend' ? (dir > 0 ? tr`粉：曲线往上弯，右边的点偏高，连线就偏陡。ε 减半，它也减半。` : tr`粉：曲线往上弯，左边的点也偏高，连线就偏平。和往右量时一样大，只是反了过来。`) : lit === 'rest' ? tr`橙：剩下的一点点，ε 变小时它消失得更快。` : dir > 0 ? tr`把 ε 拖小，看两条线中间那一片合上。` : tr`往右量偏大，往左量偏小。`;
  };
  const eq = bind((name) => { lit = name; draw(); });
  $('e').addEventListener('input', draw);
  draw();
}
function forward(root, eqEl) { oneSide(root, 1, (pick) => formula(eqEl, ['all green', 'real gold', 'bend pink', 'rest orange'], pick)); }
function backward(root, eqEl) { oneSide(root, -1, (pick) => formula(eqEl, ['all green', 'real gold', 'bend pink', 'rest orange'], pick)); }

// ---------- 中心差分：连起左右两个点，和切线几乎平行 ----------
function central(root, eqEl) {
  const v = axes({ w: 320, h: 330, x: [0.9, 3.1], y: [-6, 29], l: 12, r: 12, t: 20, b: 112 });
  const $ = setup(root, `<small class="cap">${tr`还是 L = w³，w = 2，两边都挪`}</small><div id="top"></div>${range('e', [0.05, 1, 0.05], 1, 'ε')}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const draw = () => {
    const e = Number($('e').value), { rest } = partsOf(e), s = TRUE + rest, floor = v.h - 112;
    $('eV').textContent = e.toFixed(2);
    $('top').innerHTML = `<svg class="pl diff" viewBox="0 0 320 330" role="img" aria-label="${tr`绿线连着左右两个点，和黄色的切线几乎平行`}"><path class="axis" d="M12 20V${floor}H308"/><text x="18" y="16">↑ L</text>
      <path class="curve" d="${v.path(cube, 60, 0.95, 3.05)}"/><g class="${on(lit, 'real', 'rest')}">${ruled(v, 'real', AT, TRUE, 1, 3.05)}</g><g class="${on(lit, 'all', 'rest')}">${ruled(v, 'all', AT - e, s, Math.max(0.95, AT - e - 0.25), Math.min(3.05, AT + e + 0.25, AT - e + (28.5 - cube(AT - e)) / s))}</g>
      <path class="guide" d="M${v.X(AT - e)} ${v.Y(cube(AT - e))}V${floor + 10}M${v.X(AT + e)} ${v.Y(cube(AT + e))}V${floor + 10}"/>${span(v, AT - e, AT + e, floor + 14, '2ε')}
      ${dot('there', at(v, AT - e))}${dot('there', at(v, AT + e))}${dot('here', at(v, AT))}${bars(floor + 56, lit, 0, rest)}</svg>`;
    for (const [n, x] of [['all', s], ['real', TRUE], ['rest', rest]]) eq.set(n, fix(x, e < 0.1 && n === 'rest' ? 4 : 2));
    $('note').textContent = lit === 'all' ? tr`绿：左右两个点连线的斜率。` : lit === 'real' ? tr`黄：切线的斜率。` : lit === 'rest' ? tr`橙：只剩 ${fix(rest, 4)}。ε 减半，它只剩四分之一。` : tr`两条线几乎平行。往右量时，误差是 ${fix(slopes(e).forward - TRUE)}；现在只剩 ${fix(rest)}。`;
  };
  const eq = formula(eqEl, ['all green', 'real gold', 'rest orange'], (name) => { lit = name; draw(); });
  $('e').addEventListener('input', draw);
  draw();
}

// ---------- ε 一路缩小：两个损失越来越像，相减以后剩不下几位 ----------
const power = (p) => `10<sup>−${p}</sup>`;
function digits(root) {
  const $ = setup(root, `<div id="hill"></div>${range('p', [1, 15, 1], 2, 'ε')}<div class="twin" id="twin"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const T = fix(EXACT.W[0][PICK], 12), all = Array.from({ length: 15 }, (_, i) => rightDigits(i + 1)), best = Math.max(...all);
  const draw = () => {
    const p = Number($('p').value), e = 10 ** -p, up = moved(e), down = moved(-e), A = up.toFixed(16), B = down.toFixed(16), n = same(A, B), gap = Math.abs(up - down).toFixed(16), S = fix((up - down) / (2 * e), 12), k = same(S, T), zero = gap.match(/^[0.]*/)[0].length;
    $('pV').innerHTML = power(p);
    $('hill').innerHTML = `<svg class="pl diff" viewBox="0 0 320 150" role="img" aria-label="${tr`每个 ε 量出的斜率对了几位，中间最多，两头少`}"><text x="12" y="12">${tr`量出的斜率，对了几位`}</text>
      ${all.map((d, i) => { const x = 14 + i * 20; return `<rect class="${i + 1 === p ? 'pick' : 'bar'}" x="${x}" y="${(118 - d * 8.6).toFixed(1)}" width="13" height="${Math.max(1, d * 8.6).toFixed(1)}" rx="2"/>${d === best || i + 1 === p ? `<text class="lab${i + 1 === p ? ' all' : ''}" x="${x + 6.5}" y="${(112 - d * 8.6).toFixed(1)}" text-anchor="middle">${d}</text>` : ''}`; }).join('')}
      <text x="14" y="134">${tr`ε = 0.1`}</text><text x="${14 + 4 * 20 + 6.5}" y="134" text-anchor="middle">1e-5</text><text x="${14 + 9 * 20 + 6.5}" y="134" text-anchor="middle">1e-10</text><text x="${14 + 14 * 20 + 13}" y="134" text-anchor="end">1e-15</text></svg>`;
    $('twin').innerHTML = [['L(w + ε)', A, n], ['L(w − ε)', B, n], [tr`两个相减`, gap, zero]].map(([t, x, m]) => `<div><small>${t}</small><code><s>${x.slice(0, m)}</s><b>${x.slice(m)}</b></code></div>`).join('')
      + `<div class="final"><small>${tr`除以 2ε，就是量出的斜率`}</small><code><b>${S.slice(0, k)}</b><i>${S.slice(k)}</i></code></div><div class="final"><small>${tr`真的斜率`}</small><code><b>${T}</b></code></div>`;
    $('note').textContent = p < 5 ? tr`ε 还大，连线没贴住切线。再缩小，对的位数还会变多。` : p < 8 ? tr`对的位数最多的，就在这一带。` : tr`两个损失前面一大截都一样（灰色），一减就没了，只剩末尾 ${gap.length - zero} 位。剩下的越少，斜率错得越多（粉色）。`;
  };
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

export const mounts = { approach, forward, backward, central, digits, sweep, count, quiz };
