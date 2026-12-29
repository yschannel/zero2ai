// 3.5 softmax 回归的 demo。在页面里写 <Demo name="blame/shove" />。
import { make, setup } from '../shelf/dom.js';
import { fix } from '../plot/math.js';
import { canvasPic, choose, paint, press, range, still, ticker } from '../plot/dom.js';
import { dot, on, seg, short, signed, word } from '../plot/draw.js';
import { formula } from '../plot/formula.js';
import { CW, RH, brackets, cell, follow, paintNum, par, pickable, tag } from '../plot/matrix.js';
import { H, W } from '../nearest/math.js';
import { NAMES } from '../gradient/math.js';
import { PARAMS } from '../numeric/math.js';
import { softmax } from '../softmax/math.js';
import { E, ERR, G, MODEL, NEW6, PICS, SCORES, SMALL_W, SEEN, TRUTH, X, compare, lossOfScores, mixed, push, scoresOf } from './math.js';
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
/** 在一张小图上框出第 j 个特征 */
const aim = (x0, y0, w, j, cls) => { const s = w / W, m = 2.5; return ['halo', cls].map((c) => `<rect class="aim ${c}" x="${(x0 + (j % W) * s - m).toFixed(1)}" y="${(y0 + Math.floor(j / W) * s - m).toFixed(1)}" width="${(s + 2 * m).toFixed(1)}" height="${(s + 2 * m).toFixed(1)}" rx="2"/>`).join(''); };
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

// ---------- W_kj 是哪一个数：k 挑一套权重，j 挑一个特征 ----------
function weight(root) {
  const I = 3, x = PICS[I], best = MODEL.W[1].reduce((m, w, j) => (w * x[j] > MODEL.W[1][m] * x[m] ? j : m), 0);
  const $ = setup(root, `<small class="cap">${tr`左边是第 4 张图，右边是三套权重。点右边换 k，点左边或拖滑块换 j`}</small><div id="top"></div>${range('j', [1, W * H, 1], best + 1, tr`第 j 个特征`)}<p class="ask small tight" id="sum" aria-live="polite"></p><p class="note tall" id="note"></p>`, 'mid');
  const pic = image(x, 9), maps = MODEL.W.map((w) => image(w, 9 / 500)), Y = 44, big = 104, w0 = 60, at = (k) => 124 + k * 66;
  let k = 1;
  const draw = () => {
    const j = Number($('j').value) - 1, w = MODEL.W[k][j], v = x[j], name = tr(NAMES[k]);
    $('jV').textContent = String(j + 1);
    $('top').innerHTML = `<svg class="pl fine mx" data-small viewBox="0 0 320 146" role="group" aria-label="${tr`一张图和三套权重，同一个特征在四张图里都框了出来`}">${tag(big / 2, 14, tr`图 X`)}${tag(big / 2, 32, `i=${I + 1}`, 'now')}${tag(at(1) + w0 / 2, 14, tr`权重 W`)}
      <g data-pic>${thumb(pic, 0, Y, big)}</g>${aim(0, Y, big, j, 'b')}
      ${maps.map((href, c) => `<g class="pickmap ${c === k ? '' : 'far'}" data-pick="${c}" role="button" tabindex="0" aria-label="${tr`${tr(NAMES[c])}的权重`}">${thumb(href, at(c), Y, w0)}${aim(at(c), Y, w0, j, 'y')}</g>${tag(at(c) + w0 / 2, 32, `k=${c + 1}`, c === k ? 'now' : '')}${tag(at(c) + w0 / 2, Y + 72, tr(NAMES[c]), c === k ? 'now' : '')}`).join('')}</svg>`;
    $('sum').innerHTML = `<i class="yl">W = ${fix(w, 3)}</i> &emsp;<i class="bl">X = ${v}</i> &emsp;<i class="gn">${tr`相乘`} ${fix(w * v, 3)}</i>`;
    $('note').textContent = !w ? tr`k = ${k + 1}，j = ${j + 1}：${name}那套权重里，管第 ${j + 1} 个特征的是 0。它亮不亮，${name}的得分都不变。` : !v ? tr`k = ${k + 1}，j = ${j + 1}：权重是 ${fix(w, 3)}，可这张图的这一格没亮，这次用不上。` : tr`k = ${k + 1}，j = ${j + 1}：${name}那套权重里，管第 ${j + 1} 个特征的那一个。它给${name}加了 ${fix(w * v, 3)} 分。`;
  };
  pickable($('top'), (d) => { k = Number(d.pick); draw(); });
  $('top').addEventListener('click', (e) => { const g = e.target.closest('[data-pic]'); if (!g) return; const r = g.getBoundingClientRect(), q = (v, n) => Math.min(n - 1, Math.max(0, Math.floor(v * n))); $('j').value = q((e.clientY - r.top) / r.height, H) * W + q((e.clientX - r.left) / r.width, W) + 1; draw(); });
  $('j').addEventListener('input', draw);
  draw();
}

// ---------- 小例子，只看第 1 张图：W 的第 k 行乘这张图；给一个权重加 1 ----------
function score(root, eqEl) {
  const $ = setup(root, `<small class="cap">${tr`小例子：4 个特征，2 个答案，只看第 1 张图。点 W 的一格，换 k 和 j`}</small><div id="top"></div><p class="ask small tight" id="sum" aria-live="polite"></p><div class="acts"><button class="act" id="go" type="button"></button></div><p class="note tall" id="note"></p>`, 'mid');
  const x = X[0], J = x.length, K = SMALL_W.length, cw = 32, y0 = 44, yw = y0 + ((J - K) * RH) / 2, xw = 34, xx = xw + J * cw + 10 + 30, xo = xx + CW + 10 + 34, mid = y0 + (J * RH) / 2 + 6;
  let k = 1, j = 0, up = false, lit = '';
  const draw = () => {
    const now = SMALL_W.map((w, r) => w.map((v, c) => v + (up && r === k && c === j ? 1 : 0))), was = scoresOf(0), o = scoresOf(0, now);
    const st = (name, hit, key) => (lit === 'each' && name !== 'score' ? (hit ? 'on' : 'off') : lit ? (lit === name && key ? 'on' : 'off') : hit ? `cur${key ? ' key' : ''}` : 'far');
    $('top').innerHTML = `<svg class="pl fine mx" viewBox="0 0 320 172" role="group" aria-label="${tr`W 乘第 1 张图，等于两个得分`}">${tag(xw + 5 + (J * cw) / 2, 14, 'W (2, 4)')}${tag(xx + 19, 14, 'x₁ (4,)')}${tag(xo + 19, 14, 'o₁ (2,)')}
      ${now.map((_, r) => tag(14, yw + r * RH + 20, `k=${r + 1}`, r === k ? 'now' : '')).join('')}${x.map((_, c) => tag(xw + 5 + c * cw + cw / 2, yw - 8, `j=${c + 1}`, c === j ? 'now' : '')).join('')}
      ${brackets(xw, yw, K, J, cw)}${now.flatMap((row, r) => row.map((v, c) => cell('y', xw + 5 + c * cw, yw + r * RH, short(v), st('weight', r === k, r === k && c === j), `data-pick="${r},${c}" role="button" tabindex="0" aria-label="${tr`第 ${r + 1} 个答案，第 ${c + 1} 个特征`}"`, cw))).join('')}
      ${x.map((_, c) => tag(xx - 3, y0 + c * RH + 20, `j=${c + 1}`, c === j ? 'now' : '', '', 'end')).join('')}${brackets(xx, y0, J, 1)}${x.map((v, c) => cell('b', xx + 5, y0 + c * RH, v, st('feat', true, c === j))).join('')}
      <text class="op" x="${xo - 17}" y="${mid}" text-anchor="middle">=</text>${brackets(xo, yw, K, 1)}${o.map((v, r) => cell('g', xo + 5, yw + r * RH, short(v), st('score', r === k, r === k))).join('')}${up ? tag(xo + 42, yw + k * RH + 20, `+${o[k] - was[k]}`, 'now', 'gr', 'start') : ''}</svg>`;
    follow($('sum'), { score: 'grad', feat: 'x' }[lit] ?? lit);
    $('sum').innerHTML = `o${sub(1, k + 1)} = ${x.map((v, c) => `<span class="${c === j ? 'term' : ''}"><i class="yl">${par(now[k][c])}</i>×<i class="bl">${v}</i></span>`).join(' + ')} = <i class="gn">${short(o[k])}</i>`;
    eq.set('score', short(o[k])); eq.set('each', 'j = 1 … 4'); eq.set('weight', short(now[k][j])); eq.set('feat', String(x[j]));
    $('go').textContent = up ? tr`改回去` : tr`给 W${sub(k + 1, j + 1)} 加 1`;
    $('note').textContent = up ? (x[j] ? tr`第 ${k + 1} 个得分从 ${was[k]} 变成 ${o[k]}，多了 ${x[j]}，正好是 X${sub(1, j + 1)}。另一个得分没动。` : tr`X${sub(1, j + 1)} 是 0，权重加了 1，得分一点没变。`) : lit === 'each' ? tr`k 不动，j 走完这一行：每个特征乘自己的权重，加起来。` : tr`W${sub(k + 1, j + 1)}：第 ${k + 1} 个答案，给第 ${j + 1} 个特征的权重。它只在画线的那一项里。`;
  };
  const eq = formula(eqEl, ['score green', 'each', 'weight gold', 'feat blue'], (name) => { lit = name; draw(); });
  pickable($('top'), (d) => { [k, j] = d.pick.split(',').map(Number); up = false; draw(); });
  $('go').addEventListener('click', () => { up = !up; draw(); });
  draw();
}

// ---------- 一张图的梯度是一张乘法表：左边是误差，上面是特征，每个权重分到一格 ----------
function share(root, eqEl) {
  const $ = setup(root, `<small class="cap">${tr`还是第 1 张图。得分 4 和 3，过 softmax，减答案，就是左边的误差。点一格`}</small><div id="top"></div><p class="ask small tight" id="sum" aria-live="polite"></p><p class="note tall" id="note"></p>`, 'mid');
  const x = X[0], e = E[0], cw = 46, xe = 34, xg = 106, yx = 36, yg = 88;
  let k = 1, j = 0, lit = '';
  const draw = () => {
    const st = (name, hit) => (lit ? (lit === name ? 'on' : 'off') : hit ? 'cur key' : 'far');
    $('top').innerHTML = `<svg class="pl fine mx" data-small viewBox="0 0 320 172" role="group" aria-label="${tr`乘法表：两个误差乘四个特征，得到 2 行 4 列`}">${tag(xg + 5 + 2 * cw, 12, 'x₁ (4,)')}${tag(xe + 5 + cw / 2, yg - 10, 'E₁ (2,)')}${tag(xg + 5 + 2 * cw, 168, tr`(2, 4)，和 W 一样大`)}
      ${x.map((_, c) => tag(xg + 5 + c * cw + cw / 2, yx - 8, `j=${c + 1}`, c === j ? 'now' : '')).join('')}${e.map((_, r) => tag(14, yg + r * RH + 20, `k=${r + 1}`, r === k ? 'now' : '')).join('')}
      ${brackets(xg, yx, 1, 4, cw)}${x.map((v, c) => cell('b', xg + 5 + c * cw, yx, v, st('feat', c === j), '', cw)).join('')}${brackets(xe, yg, 2, 1, cw)}${e.map((v, r) => cell('p', xe + 5, yg + r * RH, short(v), st('err', r === k), '', cw)).join('')}
      ${brackets(xg, yg, 2, 4, cw)}${e.flatMap((a, r) => x.map((b, c) => cell('g', xg + 5 + c * cw, yg + r * RH, short(a * b), st('grad', r === k && c === j), `data-pick="${r},${c}" role="button" tabindex="0" aria-label="${tr`第 ${r + 1} 个答案，第 ${c + 1} 个特征`}"`, cw))).join('')}</svg>`;
    follow($('sum'), lit);
    $('sum').innerHTML = `W${sub(k + 1, j + 1)} → <i class="pk">${par(e[k])}</i>×<i class="bl">${x[j]}</i> = <i class="gn">${short(e[k] * x[j])}</i>`;
    eq.set('grad', short(e[k] * x[j])); eq.set('err', short(e[k])); eq.set('feat', String(x[j]));
    $('note').textContent = !x[j] ? tr`第 ${j + 1} 个特征是 0，W${sub(k + 1, j + 1)} 没起作用，梯度也是 0。` : e[k] > 0 ? tr`第 ${k + 1} 个得分给高了，W${sub(k + 1, j + 1)} 该调小。特征越大，梯度越大。` : tr`第 ${k + 1} 个得分给低了，W${sub(k + 1, j + 1)} 该调大。特征越大，梯度越大。`;
  };
  const eq = formula(eqEl, ['grad green', 'err pink', 'feat blue'], (name) => { lit = name; draw(); });
  pickable($('top'), (d) => { [k, j] = d.pick.split(',').map(Number); draw(); });
  draw();
}

// ---------- 盯住表的一列，一张图一张图往下混 ----------
function mixer(root, eqEl) {
  const N = PICS.length, y0 = 36, rh = 40, cw = 46, xe = 54, xt = 212, xs = 250, ws = 70, mid = y0 + (N * rh) / 2, pics = PICS.map((x) => image(x, 9));
  // 一开始停在这样一个特征上：别的图都亮，只有苹果那张没亮
  const first = Math.max(0, PICS[0].findIndex((_, j) => PICS.every((x, r) => (r === 2 ? !x[j] : x[j]))));
  const $ = setup(root, `<div class="tabs" id="tabs"></div><div id="top"></div>${range('j', [1, W * H, 1], first + 1, tr`盯住第 j 个特征`)}<p class="ask small tight" id="sum" aria-live="polite"></p><div class="acts"><button class="act" id="go" type="button"></button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let k = 1, i = 0, lit = '', wait = 0;
  const draw = () => {
    const done = i === N - 1, walk = lit === 'mean', dim = (name) => (lit && lit !== name && !walk ? 'off' : ''), j = Number($('j').value) - 1, name = tr(NAMES[k]), all = PICS.reduce((a, x, r) => a + Number(ERR[r][k].toFixed(3)) * x[j], 0); // 用写出来的三位小数算，读者照着按计算器对得上
    $('jV').textContent = String(j + 1);
    $('top').innerHTML = `<svg class="pl fine mx" data-small data-tiny viewBox="0 0 320 204" role="img" aria-label="${tr`左边是 4 张图和误差表，右边是按误差染色的图，再一张张加起来`}">
      ${tag(36, 27, 'xᵢ')}${NAMES.map((_, c) => tag(xe + 5 + c * cw + cw / 2, 27, `k=${c + 1}`, c === k ? 'now' : '')).join('')}${tag(xe + 5 + 1.5 * cw, 11, 'E (4, 3)')}${tag(xt + 15, 27, tr`相乘`)}${tag(xs + ws / 2, 27, tr`加到`)}
      ${pics.map((href, r) => `${tag(10, y0 + r * rh + 24, `i=${r + 1}`, r === i ? `now ${walk ? 'or' : ''}` : '')}<g class="${dim('img')}">${thumb(href, 22, y0 + r * rh + 7, 28)}${aim(22, y0 + r * rh + 7, 28, j, 'b')}</g>`).join('')}
      ${brackets(xe, y0, (N * rh) / RH, 3, cw)}${ERR.flatMap((row, r) => row.map((v, c) => cell('p', xe + 5 + c * cw, y0 + r * rh + 5, fix(v, 3), c !== k ? (lit ? 'off' : 'far') : lit === 'err' ? 'on' : lit && !walk ? 'off' : r === i ? 'cur key' : 'cur', '', cw))).join('')}
      ${PICS.map((x, r) => (r > i ? '' : thumb(image(x.map((v) => v * ERR[r][k]), 1.8), xt, y0 + r * rh + 6, 30, lit === 'sum' ? 'off' : ''))).join('')}
      <g class="${dim('sum')}">${thumb(image(mixed(k, i), 1.8), xs, mid - 34, ws)}${aim(xs, mid - 34, ws, j, 'g')}</g>${tag(xs + ws / 2, mid + 48, done ? `÷ ${N} = ∇L${sub(k + 1)}` : tr`${i + 1} 张`, done ? 'now' : '')}</svg>`;
    follow($('sum'), { img: 'x', sum: 'g' }[lit] ?? (walk ? '' : lit));
    $('sum').innerHTML = `${PICS.map((x, r) => `<span class="${r > i ? 'later' : ''}"><i class="pk">${ERR[r][k] < 0 ? `(${fix(ERR[r][k], 3)})` : fix(ERR[r][k], 3)}</i>×<i class="bl">${x[j]}</i></span>`).join(' + ')} = ${done ? fix(all, 3) : '…'}<br>${done ? `${fix(all, 3)} ÷ ${N} = <i class="gn">${fix(all / N, 3)}</i>` : '&nbsp;'}`;
    eq.set('mean', walk ? `i = ${i + 1}` : `n = ${N}`); eq.set('err', fix(ERR[i][k], 3)); eq.set('img', `i = ${i + 1}`); eq.set('sum', `k = ${k + 1}`);
    $('go').textContent = done ? tr`从头再加` : tr`加下一张`;
    $('note').textContent = lit === 'err' ? tr`k = ${k + 1}，看第 ${k + 1} 列：4 张图，各把${name}猜高或猜低了多少。` : lit === 'img' ? tr`一张图 528 个特征，蓝框是第 ${j + 1} 个。`
      : done ? (Math.abs(all) < 0.0005 ? tr`${name}那套权重的第 ${j + 1} 个，梯度是 0，不用动。` : all > 0 ? tr`${name}那套权重的第 ${j + 1} 个，梯度是正的，该调小。每一格都这样算，就是右边那张图。` : tr`${name}那套权重的第 ${j + 1} 个，梯度是负的，该调大。每一格都这样算，就是右边那张图。`)
        : ERR[i][k] < 0 ? tr`第 ${i + 1} 张把${name}猜低了 ${fix(-ERR[i][k], 3)}，乘出来是负的，紫色。` : tr`第 ${i + 1} 张把${name}猜高了 ${fix(ERR[i][k], 3)}，乘出来是正的，黄色。`;
    press(tabs, k);
  };
  const stop = () => clearInterval(wait);
  const play = () => { stop(); i = still() ? N - 1 : 0; wait = setInterval(() => { if (i < N - 1) { i++; draw(); } if (i >= N - 1) stop(); }, 800); };
  const tabs = NAMES.map((name, c) => make('btn', tr`k=${c + 1} ${tr(name)}`, () => { stop(); k = c; draw(); }));
  $('tabs').append(...tabs);
  $('go').addEventListener('click', () => { stop(); i = (i + 1) % N; draw(); });
  $('j').addEventListener('input', draw);
  const eq = formula(eqEl, ['sum green', 'mean orange', 'err pink', 'img blue'], (name) => { lit = name; stop(); if (name === 'mean') play(); if (name === 'sum') i = N - 1; draw(); });
  draw();
  return stop;
}

// ---------- 同一张梯度，竖着放和横着放：两个因子各自转置、对调，结果也就转置 ----------
function layouts(root, eqEl) {
  const n = X.length, J = X[0].length, K = E[0].length, CE = 42, y0 = 40, y1 = 204, xa = 26;
  // 竖着：Xᵀ (4,3) 在左，E (3,2) 在右；横着：Eᵀ (2,3) 在左，X (3,4) 在右。第 i 张图始终是左边的列、右边的行
  const L = { tall: { a: [J, n, CW], b: [n, K, CE], g: [J, K], left: 'Xᵀ (4, 3)', right: 'E (3, 2)', out: 'Xᵀ E (4, 2)' }, wide: { a: [K, n, CE], b: [n, J, CW], g: [K, J], left: 'Eᵀ (2, 3)', right: 'X (3, 4)', out: 'Eᵀ X (2, 4)' } };
  const slide = (data, inner) => `<g class="slide" ${data}>${inner}</g>`;
  const $ = setup(root, `<small class="cap">${tr`还是小例子：3 张图（i），4 个特征（j），2 个答案（k）`}</small><div id="top"><svg class="pl fine mx" data-small viewBox="0 0 320 336" role="group" aria-label="${tr`上面两个矩阵相乘，下面是乘出来的梯度`}"><g id="frame"></g>
    ${X.flatMap((row, i) => row.map((v, j) => slide(`data-x="${i},${j}"`, cell('b', 0, 0, v)))).join('')}${E.flatMap((row, i) => row.map((v, k) => slide(`data-e="${i},${k}"`, cell('p', 0, 0, short(v), '', '', CE)))).join('')}
    ${G.flatMap((row, k) => row.map((v, j) => slide(`data-g="${k},${j}"`, cell('g', 0, 0, short(v), '', `data-pick="${k},${j}" role="button" tabindex="0" aria-label="${tr`第 ${k + 1} 个答案，第 ${j + 1} 个特征`}"`, CE)))).join('')}</svg></div>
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
    $('sum').innerHTML = `${X.map((row, i) => `<i class="bl">${row[j]}</i>×<i class="pk">${par(E[i][k])}</i>`).join(' + ')} = <i class="gn">${short(G[k][j])}</i>`;
    $('flip').textContent = wide ? tr`换成一列一个答案` : tr`换成一行一个答案`;
    $('note').textContent = lit === 'x' ? tr`X 的数一个没变，只是躺下或者站起来。` : lit === 'e' ? tr`每张图对每个答案的误差，概率减答案。` : lit === 'g' ? tr`同样的 8 个数，这里还没有除以 n。`
      : wide ? tr`一行一个答案，和香蕉模型的 W 一样放。第 ${k + 1} 行碰第 ${j + 1} 列，算的还是那几个数。` : tr`一列一个答案。第 ${j + 1} 行碰第 ${k + 1} 列：第 ${j + 1} 个特征在三张图里的数，乘三张图对第 ${k + 1} 个答案的误差。`;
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

export const mounts = { look, shove, table, weight, score, share, mixer, layouts, speed, quiz };
