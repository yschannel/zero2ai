// 3.5 softmax 回归的 demo。在页面里写 <Demo name="blame/shove" />。
import { make, setup } from '../shelf/dom.js';
import { CELLS, KNOWN, fix } from '../plot/math.js';
import { canvasPic, choose, paint, press, ticker } from '../plot/dom.js';
import { dot, on, seg, short, signed, word } from '../plot/draw.js';
import { formula } from '../plot/formula.js';
import { CW, RH, brackets, cell, follow, paintNum, par, pickable, tag } from '../plot/matrix.js';
import { NAMES } from '../gradient/math.js';
import { PARAMS } from '../numeric/math.js';
import { softmax } from '../softmax/math.js';
import { E, G, NEW6, REAL, SCORES, SEEN, TRUTH, X, compare, lossOfScores, push } from './math.js';
import { tr } from '../i18n/index.js';

// ---------- 开头：模型给一张图的三个概率 ----------
function look(root) {
  const $ = setup(root, `<div class="glance">${canvasPic('pic')}<div class="bars" id="bars"></div></div><div class="acts"><button class="btn" id="new" type="button">${tr`换一张图`}</button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let i = 3;
  const draw = () => {
    const p = SEEN[i], right = TRUTH[i], best = p.indexOf(Math.max(...p));
    paint($('pic'), NEW6[i], 9);
    $('bars').innerHTML = NAMES.map((name, j) => `<div class="${j === right ? 'best' : ''}"><span>${tr(name)}</span><i><u style="width:${(p[j] * 100).toFixed(1)}%"></u></i><code>${fix(p[j])}</code></div>`).join('');
    $('note').textContent = (best === right ? tr`猜对了，可是只有 ${fix(p[right])}，` : tr`猜错了，`) + tr`还不到 1。${tr(NAMES[right])}的得分该往上，另外两个该往下。`;
  };
  $('new').addEventListener('click', () => { i = (i + 1) % SEEN.length; draw(); });
  draw();
}

// ---------- 三个得分，该往哪边推：概率到答案差多少，就推多少 ----------
function shove(root, eqEl) {
  const $ = setup(root, `<div class="tabs" id="tabs"></div><div id="top"></div><div class="acts"><button class="act" id="go" type="button"></button><button class="btn" id="mix" type="button">${tr`换一组得分`}</button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const SETS = [SCORES, [3, -1, 0], [0, 0, 0], [-2, 3, 1]], P = (v) => 62 + v * 150;
  let o = [...SETS[0]], n = 0, right = 0, lit = '';
  const draw = () => {
    const p = softmax(o), e = push(o, right);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 206" role="img" aria-label="${tr`每个答案一行，圆点是概率，圆圈是答案，中间的粉线是差`}"><text x="${P(0)}" y="14" text-anchor="middle">0</text><text x="${P(1)}" y="14" text-anchor="middle">1</text><text x="318" y="14" text-anchor="end">p − y</text>
      ${NAMES.map((name, j) => { const y = 48 + j * 58, goal = j === right ? 1 : 0; return `<text class="big" x="0" y="${y + 4}">${tr(name)}</text>${seg('faint', [P(0), y], [P(1), y])}
        <g class="${on(lit, 'push')}">${seg('p', [P(goal), y], [P(p[j]), y])}${word('p', 318, y + 4, 'end', signed(e[j]))}</g>
        <g class="${on(lit, 'ans')}"><circle class="ring" cx="${P(goal)}" cy="${y}" r="7"/></g><g class="${on(lit, 'prob')}">${dot('fb', [P(p[j]), y], 5)}${word('b', P(p[j]), y - 12, 'middle', fix(p[j]))}</g>
        <text x="${P(0)}" y="${y + 24}">${tr`得分 ${fix(o[j])}`} ${Math.abs(e[j]) < 0.02 ? '' : e[j] < 0 ? '↑' : '↓'}</text>`; }).join('')}</svg>`;
    $('go').textContent = t.on ? tr`停` : tr`松手，让得分自己动`;
    $('note').textContent = Math.abs(e[right]) < 0.03 ? tr`猜得很准，几乎不推了。损失 ${lossOfScores(o, right).toFixed(3)}。` : tr`正确答案是${tr(NAMES[right])}，它的得分往上推，另外两个往下压。三个数加起来是 0。损失 ${lossOfScores(o, right).toFixed(3)}。`;
    press(tabs, right);
  };
  const t = ticker((dt) => { push(o, right).forEach((e, j) => { o[j] -= e * dt * 0.0022; }); const go = Math.abs(push(o, right)[right]) > 0.02; if (!go) t.on = false; draw(); return go; });
  const tabs = NAMES.map((name, j) => make('btn', tr`答案是${tr(name)}`, () => { right = j; draw(); }));
  $('tabs').append(...tabs);
  $('go').addEventListener('click', () => { if (t.on) t.stop(); else t.start(); draw(); });
  $('mix').addEventListener('click', () => { t.stop(); n = (n + 1) % SETS.length; o = [...SETS[n]]; draw(); });
  formula(eqEl, ['push pink', 'prob blue', 'ans gold'], (name) => { lit = name; draw(); });
  draw();
  return () => t.stop();
}

// ---------- 三张图，三个误差，混成一张梯度 ----------
function mixer(root, eqEl) {
  const $ = setup(root, `<div class="tabs" id="tabs"></div><div class="mixer" id="box">${NAMES.map((n, i) => `<div>${canvasPic(`c${i}`)}<input class="seek" id="e${i}" type="range" min="-1" max="1" step="0.01" aria-label="${tr`${tr(n)}那张图的误差`}"><code id="v${i}"></code></div>`).join('')}
    <span class="eq">=</span><div class="sum">${canvasPic('sum')}<b>${tr`加起来`}</b></div></div><p class="note tall" id="note" aria-live="polite"></p>`, 'wide');
  let j = 0;
  const draw = () => {
    const e = NAMES.map((_, i) => Number($(`e${i}`).value)), real = e.every((v, i) => Math.abs(v - REAL[i][j]) < 0.006), all = new Float64Array(CELLS);
    KNOWN.forEach((x, i) => { paint($(`c${i}`), x.map((v) => v * e[i]), 8); $(`v${i}`).textContent = `× ${fix(e[i])}`; x.forEach((v, k) => { all[k] += v * e[i]; }); });
    paint($('sum'), all, 6);
    press(tabs, real ? j : -1);
    $('note').textContent = real ? tr`权重全是 0 时，“${tr(NAMES[j])}”这套权重的真实误差。混出来的，就是 3.1 里它的那张梯度图。` : e.every((v) => Math.abs(v) < 0.01) ? tr`误差全是 0，梯度也是 0，权重不用动了。` : tr`误差多大，这张图就混进去多少；误差是负的，就反着混。`;
  };
  const load = (n) => { j = n; REAL.forEach((row, i) => { $(`e${i}`).value = row[n]; }); draw(); };
  const tabs = NAMES.map((n, i) => make('btn', tr`${tr(n)}的权重`, () => load(i)));
  $('tabs').append(...tabs);
  NAMES.forEach((_, i) => $(`e${i}`).addEventListener('input', draw));
  formula(eqEl, ['sum green', 'mean', 'err pink', 'img blue'], (name) => { $('box').dataset.lit = name; });
  load(0);
}

// ---------- 同一张梯度，竖着放和横着放：两个因子各自转置、对调，结果也就转置 ----------
function layouts(root, eqEl) {
  const n = X.length, K = X[0].length, J = E[0].length, CE = 36, y0 = 40, y1 = 204, xa = 26;
  // 竖着：Xᵀ (4,3) 在左，E (3,2) 在右；横着：Eᵀ (2,3) 在左，X (3,4) 在右。第 i 张图始终是左边的列、右边的行
  const L = { tall: { a: [K, n, CW], b: [n, J, CE], g: [K, J], left: 'Xᵀ (4, 3)', right: 'E (3, 2)', out: 'Xᵀ E (4, 2)' }, wide: { a: [J, n, CE], b: [n, K, CW], g: [J, K], left: 'Eᵀ (2, 3)', right: 'X (3, 4)', out: 'Eᵀ X (2, 4)' } };
  const slide = (data, inner) => `<g class="slide" ${data}>${inner}</g>`;
  const $ = setup(root, `<small class="cap">${tr`3 张图（i），每张 4 格（k），2 个答案（j）。点一格梯度`}</small><div id="top"><svg class="pl fine mx" data-small viewBox="0 0 320 336" role="group" aria-label="${tr`上面两个矩阵相乘，下面是乘出来的梯度`}"><g id="frame"></g>
    ${X.flatMap((row, i) => row.map((v, k) => slide(`data-x="${i},${k}"`, cell('b', 0, 0, v)))).join('')}${E.flatMap((row, i) => row.map((v, j) => slide(`data-e="${i},${j}"`, cell('p', 0, 0, short(v, 1), '', '', CE)))).join('')}
    ${G.flatMap((row, j) => row.map((v, k) => slide(`data-g="${j},${k}"`, cell('g', 0, 0, short(v, 1), '', `data-pick="${j},${k}" role="button" tabindex="0" aria-label="${tr`第 ${j + 1} 个答案，第 ${k + 1} 格`}"`, CE)))).join('')}</svg></div>
    <p class="ask small tight" id="sum" aria-live="polite"></p><div class="acts"><button class="act" id="flip" type="button"></button></div><p class="note tall" id="note"></p>`, 'mid');
  let j = 0, k = 1, wide = false, lit = '';
  const each = (name, go) => root.querySelectorAll(`[data-${name}]`).forEach((g) => { const [a, b] = g.dataset[name].split(',').map(Number), [x, y, s] = go(a, b); g.style.transform = `translate(${x}px,${y}px)`; paintNum(g.firstElementChild, { x: 'b', e: 'p', g: 'g' }[name], s); });
  const draw = () => {
    const m = wide ? L.wide : L.tall, [ra, ca, wa] = m.a, [rb, cb, wb] = m.b, [rg, cg] = m.g, mid = 60, ya = y0 + mid - (ra * RH) / 2, yb = y0 + mid - (rb * RH) / 2, xb = xa + ca * wa + 10 + (wide ? 4 : 26), xg = xa;
    const show = (name, hit) => (lit ? (lit === name ? 'on' : 'off') : hit ? 'cur key' : 'far');
    each('x', (i, q) => (wide ? [xb + 5 + q * wb, yb + i * RH, show('x', q === k)] : [xa + 5 + i * wa, ya + q * RH, show('x', q === k)]));
    each('e', (i, q) => (wide ? [xa + 5 + i * wa, ya + q * RH, show('e', q === j)] : [xb + 5 + q * wb, yb + i * RH, show('e', q === j)]));
    each('g', (a, b) => [xg + 5 + (wide ? b : a) * CE, y1 + (wide ? a : b) * RH, show('g', a === j && b === k)]);
    const rows = (x, y, count, name, now) => Array.from({ length: count }, (_, q) => tag(x, y + q * RH + 20, `${name}=${q + 1}`, q === now ? 'now' : '')).join(''), cols = (x, y, count, w, name, now) => Array.from({ length: count }, (_, q) => tag(x + 5 + q * w + w / 2, y, `${name}=${q + 1}`, q === now ? 'now' : '')).join('');
    $('frame').innerHTML = `${tag(xa + 5 + (ca * wa) / 2, 12, m.left)}${tag(xb + 5 + (cb * wb) / 2, 12, m.right)}${brackets(xa, ya, ra, ca, wa)}${brackets(xb, yb, rb, cb, wb)}${rows(12, ya, ra, wide ? 'j' : 'k', wide ? j : k)}${cols(xb, yb - 6, cb, wb, wide ? 'k' : 'j', wide ? k : j)}
      ${tag(xg + 5 + (cg * CE) / 2, y1 - 24, `= ${m.out}`)}${brackets(xg, y1, rg, cg, CE)}${rows(12, y1, rg, wide ? 'j' : 'k', wide ? j : k)}${cols(xg, y1 - 8, cg, CE, wide ? 'k' : 'j', wide ? k : j)}`;
    follow($('sum'), lit);
    $('sum').innerHTML = `${X.map((row, i) => `<i class="bl">${row[k]}</i>×<i class="pk">${par(E[i][j])}</i>`).join(' + ')} = <i class="gn">${short(G[j][k], 1)}</i>`;
    $('flip').textContent = wide ? tr`换成一列一个答案` : tr`换成一行一个答案`;
    $('note').textContent = lit === 'x' ? tr`X 的数一个没变，只是躺下或者站起来。` : lit === 'e' ? tr`每张图对每个答案的误差，概率减答案。` : lit === 'g' ? tr`同样的 8 个数，这里还没有除以 n。`
      : wide ? tr`一行一个答案，和香蕉模型的 W 一样放。第 ${j + 1} 行碰第 ${k + 1} 列，算的还是那几个数。` : tr`一列一个答案。第 ${k + 1} 行碰第 ${j + 1} 列：第 ${k + 1} 格在三张图里的数，乘三张图对第 ${j + 1} 个答案的误差。`;
  };
  pickable($('top'), (d) => { [j, k] = d.pick.split(',').map(Number); draw(); });
  $('flip').addEventListener('click', () => { wide = !wide; draw(); });
  formula(eqEl, ['g green', 'x blue', 'e pink'], (name) => { lit = name; draw(); });
  draw();
}

// ---------- 逐个量和用公式，当场各算一遍 ----------
function speed(root) {
  const $ = setup(root, `<div class="acts"><button class="act" id="go" type="button">${tr`两种都算一遍`}</button></div><div class="trio" id="trio"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const show = (r) => {
    const ms = (v) => (v >= 10 ? v.toFixed(0) : v >= 1 ? v.toFixed(1) : v.toFixed(3));
    $('trio').innerHTML = [[tr`逐个量`, r ? tr`${ms(r.slow)} 毫秒` : '?'], [tr`用公式`, r ? tr`${ms(r.fast)} 毫秒` : '?'], [tr`快了`, r && r.fast > 0 ? tr`${Math.round(r.slow / r.fast)} 倍` : '?']].map(([a, b]) => `<div><small>${a}</small><code>${b}</code></div>`).join('');
    $('note').textContent = r ? tr`${PARAMS} 个偏导数，两边最多只差 ${r.gap.toExponential(0).replace('-', '−')}。时间是在你的设备上现测的。` : tr`从 W = 0、b = 0 出发，${PARAMS} 个偏导数，两种办法各算一遍。`;
  };
  $('go').addEventListener('click', () => show(compare()));
  show(null);
}

const quiz = choose([
  { ask: '概率是 [0.7, 0.2, 0.1]，正确答案是第 2 个。损失对三个得分的梯度是？', options: ['[0.7, −0.8, 0.1]', '[−0.3, 0.2, 0.1]', '[0.7, 0.2, 0.1]'], right: 0, why: '概率减答案：[0.7, 0.2, 0.1] − [0, 1, 0]。只有正确答案那一格是负的，它的得分该往上加。' },
  { ask: 'n 张图、528 格、3 个答案，W 是 (3, 528)。哪个能算出同样 shape 的梯度？', options: ['(P - Y) @ X', '(P - Y).T @ X', 'X.T @ (P - Y)'], right: 1, why: '(3, n) @ (n, 528) → (3, 528)。最后一个算出来是 (528, 3)，数是一样的，只是竖着放。' },
  { ask: '某一格在所有图里都是 0，这一格权重的梯度是？', options: ['0', '等于误差', '不一定'], right: 0, why: '误差再大，乘上 0 还是 0。没亮过的格子，什么也学不到。' }
]);

export const mounts = { look, shove, mixer, layouts, speed, quiz };
