// 3.5 softmax 回归的 demo。在页面里写 <Demo name="blame/shove" />。
import { make, setup } from '../shelf/dom.js';
import { fix } from '../plot/math.js';
import { canvasPic, choose, paint, press, still, ticker } from '../plot/dom.js';
import { dot, on, seg, short, signed, word } from '../plot/draw.js';
import { formula } from '../plot/formula.js';
import { CW, RH, brackets, cell, follow, paintNum, par, pickable, tag } from '../plot/matrix.js';
import { H, W } from '../nearest/math.js';
import { NAMES } from '../gradient/math.js';
import { PARAMS } from '../numeric/math.js';
import { softmax } from '../softmax/math.js';
import { E, ERR, G, NEW6, PICS, SCORES, SEEN, TRUTH, X, compare, lossOfScores, mixed, push } from './math.js';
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

// ---------- 误差表和混图共用：4 张新图，i 往下是图，k 往右是答案 ----------
const image = (flat, scale) => { const c = Object.assign(document.createElement('canvas'), { width: W, height: H }); paint(c, flat, scale); return c.toDataURL(); };
const thumb = (href, x, y, w, cls = '') => `<image class="${cls}" href="${href}" x="${x}" y="${y}" width="${w}" height="${(w * H) / W}"/>`;
const sub = (...n) => n.map((v) => '₀₁₂₃₄'[v]).join('');

// ---------- E = P − Y，一格一个误差 ----------
function table(root, eqEl) {
  const $ = setup(root, `<small class="cap">${tr`一行一张图，一列一个答案。点一格，换 i 和 k`}</small><div id="top"></div><p class="ask small tight" id="sum" aria-live="polite"></p><div class="acts"><button class="btn" id="down" type="button">${tr`↓ 下一张图`}</button><button class="btn" id="right" type="button">${tr`→ 下一个答案`}</button></div><p class="note tall" id="note"></p>`, 'mid');
  const pics = PICS.map((x) => image(x, 9)), x0 = 52, y0 = 36, cw = 84, rh = 46, P = (k, v) => x0 + 5 + k * cw + 12 + v * 60;
  let i = 3, k = 2, lit = '';
  const draw = () => {
    const p = SEEN[i][k], e = ERR[i][k], y = TRUTH[i] === k ? 1 : 0;
    $('top').innerHTML = `<svg class="pl fine mx" data-small viewBox="0 0 320 224" role="group" aria-label="${tr`误差表：4 行是 4 张图，3 列是 3 个答案`}">
      ${NAMES.map((name, c) => `${tag(P(c, 0.5), 12, `k=${c + 1}`, c === k ? 'now' : '')}${tag(P(c, 0.5), 27, tr(name), c === k ? 'now' : '')}`).join('')}${pics.map((href, r) => `${tag(10, y0 + r * rh + 27, `i=${r + 1}`, r === i ? 'now' : '')}${thumb(href, 23, y0 + r * rh + 11, 26)}`).join('')}
      ${brackets(x0, y0, (4 * rh) / RH, 3, cw)}${ERR.flatMap((row, r) => row.map((v, c) => {
        const top = y0 + r * rh, line = top + 15, goal = TRUTH[r] === c ? 1 : 0, here = r === i && c === k;
        return `<g class="spot ${here ? 'here' : r === i || c === k ? '' : 'far'}" data-pick="${r},${c}" role="button" tabindex="0" aria-label="${tr`第 ${r + 1} 张图，第 ${c + 1} 个答案`}"><rect x="${x0 + 6 + c * cw}" y="${top + 2}" width="${cw - 2}" height="${rh - 4}" rx="6"/>${seg('faint', [P(c, 0), line], [P(c, 1), line])}
          <g class="${on(lit, 'err')}">${seg('p', [P(c, goal), line], [P(c, SEEN[r][c]), line])}<text class="lab p" x="${P(c, 0.5)}" y="${top + 37}" text-anchor="middle">${fix(v, 3)}</text></g><g class="${on(lit, 'ans')}"><circle class="ring" cx="${P(c, goal)}" cy="${line}" r="5.5"/></g><g class="${on(lit, 'prob')}">${dot('fb', [P(c, SEEN[r][c]), line], 3.6)}</g></g>`; })).join('')}</svg>`;
    follow($('sum'), lit);
    $('sum').innerHTML = `E${sub(i + 1, k + 1)} = <i class="bl">${fix(p, 3)}</i> − <i class="yl">${y}</i> = <i class="pk">${fix(e, 3)}</i>`;
    eq.set('err', fix(e, 3)); eq.set('prob', fix(p, 3)); eq.set('ans', String(y));
    $('note').textContent = tr`第 ${i + 1} 张图画的是${tr(NAMES[TRUTH[i]])}。` + (y ? tr`${tr(NAMES[k])}该是 1，只给了 ${fix(p, 3)}，少了 ${fix(-e, 3)}。` : tr`${tr(NAMES[k])}该是 0，却给了 ${fix(p, 3)}，全是多的。`);
  };
  pickable($('top'), (d) => { [i, k] = d.pick.split(',').map(Number); draw(); });
  $('down').addEventListener('click', () => { i = (i + 1) % PICS.length; draw(); });
  $('right').addEventListener('click', () => { k = (k + 1) % NAMES.length; draw(); });
  const eq = formula(eqEl, ['err pink', 'prob blue', 'ans gold'], (name) => { lit = name; draw(); });
  draw();
}

// ---------- 盯住表的一列，一张图一张图往下混 ----------
function mixer(root, eqEl) {
  const $ = setup(root, `<div class="tabs" id="tabs"></div><div id="top"></div><div class="acts"><button class="act" id="go" type="button"></button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const N = PICS.length, y0 = 36, rh = 40, cw = 40, xe = 56, xt = 200, xs = 244, mid = y0 + (N * rh) / 2, pics = PICS.map((x) => image(x, 9));
  let k = 1, i = 0, lit = '', wait = 0;
  const draw = () => {
    const done = i === N - 1, walk = lit === 'mean', dim = (name) => (lit && lit !== name && !walk ? 'off' : '');
    $('top').innerHTML = `<svg class="pl fine mx" data-small viewBox="0 0 320 204" role="img" aria-label="${tr`左边是 4 张图和误差表，右边是按误差染色的图，再一张张加起来`}">
      ${tag(36, 27, 'xᵢ')}${NAMES.map((_, c) => tag(xe + 5 + c * cw + cw / 2, 27, `k=${c + 1}`, c === k ? 'now' : '')).join('')}${tag(xe + 5 + 1.5 * cw, 11, 'E (4, 3)')}${tag(xt + 16, 27, tr`相乘`)}${tag(xs + 37, 27, tr`加到`)}
      ${pics.map((href, r) => `${tag(10, y0 + r * rh + 24, `i=${r + 1}`, r === i ? `now ${walk ? 'or' : ''}` : '')}${thumb(href, 22, y0 + r * rh + 7, 28, dim('img'))}`).join('')}
      ${brackets(xe, y0, (N * rh) / RH, 3, cw)}${ERR.flatMap((row, r) => row.map((v, c) => cell('p', xe + 5 + c * cw, y0 + r * rh + 5, fix(v, 2), c !== k ? (lit ? 'off' : 'far') : lit === 'err' ? 'on' : lit && !walk ? 'off' : r === i ? 'cur key' : 'cur', '', cw))).join('')}
      ${PICS.map((x, r) => (r > i ? '' : thumb(image(x.map((v) => v * ERR[r][k]), 1.8), xt, y0 + r * rh + 6, 32, lit === 'sum' ? 'off' : ''))).join('')}
      ${thumb(image(mixed(k, i), 1.8), xs, mid - 34, 74, lit && lit !== 'sum' && !walk ? 'off' : '')}${tag(xs + 37, mid + 52, done ? `÷ ${N} = ∇L${sub(k + 1)}` : tr`${i + 1} 张`, done ? 'now' : '')}</svg>`;
    eq.set('mean', walk ? `i = ${i + 1}` : `n = ${N}`); eq.set('err', fix(ERR[i][k])); eq.set('img', `i = ${i + 1}`); eq.set('sum', `k = ${k + 1}`);
    $('go').textContent = done ? tr`从头再加` : tr`加下一张`;
    $('note').textContent = lit === 'err' ? tr`k = ${k + 1}，只用第 ${k + 1} 列：4 张图对${tr(NAMES[k])}的误差。` : lit === 'img' ? tr`一张图 528 格。i 换一张，j 在图里走。` : done ? tr`4 张都混完了。权重有 528 格，梯度也是一张图那么大。` : ERR[i][k] < 0 ? tr`第 ${i + 1} 张的误差是 ${fix(ERR[i][k])}，负的，反着混进去，成了紫色。` : tr`第 ${i + 1} 张的误差是 ${fix(ERR[i][k])}，混进去这么多。`;
    press(tabs, k);
  };
  const stop = () => clearInterval(wait);
  const play = () => { stop(); i = still() ? N - 1 : 0; wait = setInterval(() => { if (i < N - 1) { i++; draw(); } if (i >= N - 1) stop(); }, 800); };
  const tabs = NAMES.map((name, c) => make('btn', tr`k=${c + 1} ${tr(name)}`, () => { stop(); k = c; draw(); }));
  $('tabs').append(...tabs);
  $('go').addEventListener('click', () => { stop(); i = (i + 1) % N; draw(); });
  const eq = formula(eqEl, ['sum green', 'mean orange', 'err pink', 'img blue'], (name) => { lit = name; stop(); if (name === 'mean') play(); if (name === 'sum') i = N - 1; draw(); });
  draw();
  return stop;
}

// ---------- 同一张梯度，竖着放和横着放：两个因子各自转置、对调，结果也就转置 ----------
function layouts(root, eqEl) {
  const n = X.length, J = X[0].length, K = E[0].length, CE = 36, y0 = 40, y1 = 204, xa = 26;
  // 竖着：Xᵀ (4,3) 在左，E (3,2) 在右；横着：Eᵀ (2,3) 在左，X (3,4) 在右。第 i 张图始终是左边的列、右边的行
  const L = { tall: { a: [J, n, CW], b: [n, K, CE], g: [J, K], left: 'Xᵀ (4, 3)', right: 'E (3, 2)', out: 'Xᵀ E (4, 2)' }, wide: { a: [K, n, CE], b: [n, J, CW], g: [K, J], left: 'Eᵀ (2, 3)', right: 'X (3, 4)', out: 'Eᵀ X (2, 4)' } };
  const slide = (data, inner) => `<g class="slide" ${data}>${inner}</g>`;
  const $ = setup(root, `<small class="cap">${tr`3 张图（i），每张 4 格（j），2 个答案（k）。点一格梯度`}</small><div id="top"><svg class="pl fine mx" data-small viewBox="0 0 320 336" role="group" aria-label="${tr`上面两个矩阵相乘，下面是乘出来的梯度`}"><g id="frame"></g>
    ${X.flatMap((row, i) => row.map((v, j) => slide(`data-x="${i},${j}"`, cell('b', 0, 0, v)))).join('')}${E.flatMap((row, i) => row.map((v, k) => slide(`data-e="${i},${k}"`, cell('p', 0, 0, short(v, 1), '', '', CE)))).join('')}
    ${G.flatMap((row, k) => row.map((v, j) => slide(`data-g="${k},${j}"`, cell('g', 0, 0, short(v, 1), '', `data-pick="${k},${j}" role="button" tabindex="0" aria-label="${tr`第 ${k + 1} 个答案，第 ${j + 1} 格`}"`, CE)))).join('')}</svg></div>
    <p class="ask small tight" id="sum" aria-live="polite"></p><div class="acts"><button class="act" id="flip" type="button"></button></div><p class="note tall" id="note"></p>`, 'mid');
  let k = 0, j = 1, wide = false, lit = '';
  const each = (name, go) => root.querySelectorAll(`[data-${name}]`).forEach((g) => { const [a, b] = g.dataset[name].split(',').map(Number), [x, y, s] = go(a, b); g.style.transform = `translate(${x}px,${y}px)`; paintNum(g.firstElementChild, { x: 'b', e: 'p', g: 'g' }[name], s); });
  const draw = () => {
    const m = wide ? L.wide : L.tall, [ra, ca, wa] = m.a, [rb, cb, wb] = m.b, [rg, cg] = m.g, mid = 60, ya = y0 + mid - (ra * RH) / 2, yb = y0 + mid - (rb * RH) / 2, xb = xa + ca * wa + 10 + (wide ? 4 : 26), xg = xa;
    const show = (name, hit) => (lit ? (lit === name ? 'on' : 'off') : hit ? 'cur key' : 'far');
    each('x', (i, q) => (wide ? [xb + 5 + q * wb, yb + i * RH, show('x', q === j)] : [xa + 5 + i * wa, ya + q * RH, show('x', q === j)]));
    each('e', (i, q) => (wide ? [xa + 5 + i * wa, ya + q * RH, show('e', q === k)] : [xb + 5 + q * wb, yb + i * RH, show('e', q === k)]));
    each('g', (a, b) => [xg + 5 + (wide ? b : a) * CE, y1 + (wide ? a : b) * RH, show('g', a === k && b === j)]);
    const rows = (x, y, count, name, now) => Array.from({ length: count }, (_, q) => tag(x, y + q * RH + 20, `${name}=${q + 1}`, q === now ? 'now' : '')).join(''), cols = (x, y, count, w, name, now) => Array.from({ length: count }, (_, q) => tag(x + 5 + q * w + w / 2, y, `${name}=${q + 1}`, q === now ? 'now' : '')).join('');
    $('frame').innerHTML = `${tag(xa + 5 + (ca * wa) / 2, 12, m.left)}${tag(xb + 5 + (cb * wb) / 2, 12, m.right)}${brackets(xa, ya, ra, ca, wa)}${brackets(xb, yb, rb, cb, wb)}${rows(12, ya, ra, wide ? 'k' : 'j', wide ? k : j)}${cols(xb, yb - 6, cb, wb, wide ? 'j' : 'k', wide ? j : k)}
      ${tag(xg + 5 + (cg * CE) / 2, y1 - 24, `= ${m.out}`)}${brackets(xg, y1, rg, cg, CE)}${rows(12, y1, rg, wide ? 'k' : 'j', wide ? k : j)}${cols(xg, y1 - 8, cg, CE, wide ? 'j' : 'k', wide ? j : k)}`;
    follow($('sum'), lit);
    $('sum').innerHTML = `${X.map((row, i) => `<i class="bl">${row[j]}</i>×<i class="pk">${par(E[i][k])}</i>`).join(' + ')} = <i class="gn">${short(G[k][j], 1)}</i>`;
    $('flip').textContent = wide ? tr`换成一列一个答案` : tr`换成一行一个答案`;
    $('note').textContent = lit === 'x' ? tr`X 的数一个没变，只是躺下或者站起来。` : lit === 'e' ? tr`每张图对每个答案的误差，概率减答案。` : lit === 'g' ? tr`同样的 8 个数，这里还没有除以 n。`
      : wide ? tr`一行一个答案，和香蕉模型的 W 一样放。第 ${k + 1} 行碰第 ${j + 1} 列，算的还是那几个数。` : tr`一列一个答案。第 ${j + 1} 行碰第 ${k + 1} 列：第 ${j + 1} 格在三张图里的数，乘三张图对第 ${k + 1} 个答案的误差。`;
  };
  pickable($('top'), (d) => { [k, j] = d.pick.split(',').map(Number); draw(); });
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

export const mounts = { look, shove, table, mixer, layouts, speed, quiz };
