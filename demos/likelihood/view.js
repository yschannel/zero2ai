// 4.1 似然的 demo。在页面里写 <Demo name="likelihood/suspects" />。
import { setup } from '../shelf/dom.js';
import { axes, fix, sum } from '../plot/math.js';
import { choose, range } from '../plot/dom.js';
import { dot, on, seg, word } from '../plot/draw.js';
import { formula } from '../plot/formula.js';
import { ALL8, PS, ROUNDS, SEEN, TABLE, chance } from './math.js';
import { tr } from '../i18n/index.js';

const face = (c) => (c ? tr`正` : tr`反`);

// ---------- 开头：一个 p 一个 p 地试，试过的地方才画出来 ----------
function suspects(root) {
  const a = axes({ w: 320, h: 170, x: [0, 1], y: [0, 0.17], l: 12, r: 12, t: 22, b: 24 });
  const $ = setup(root, `<div class="coins">${SEEN.map((c, i) => `<span class="coin ${c ? 'h' : ''}">${face(c)}<small id="c${i}"></small></span>`).join('')}</div>${range('p', [0, 1, 0.01], 0.3, tr`假设正面的概率是 p`)}<p class="ask small" id="val" aria-live="polite"></p><div id="top"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const seen = new Set();
  let last = 30;
  const draw = () => {
    const p = Number($('p').value), v = chance(SEEN, p), here = Math.round(p * 100);
    for (let q = Math.min(here, last); q <= Math.max(here, last); q++) seen.add(q);
    last = here;
    $('pV').textContent = p.toFixed(2);
    SEEN.forEach((c, i) => { $(`c${i}`).textContent = (c ? p : 1 - p).toFixed(2); });
    $('val').innerHTML = `${SEEN.map((c) => (c ? p : 1 - p).toFixed(2)).join(' × ')} = <b>${v.toFixed(3)}</b>`;
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 170" role="img" aria-label="${tr`每个 p 算出的数，试过的地方才看得见`}"><path class="axis" d="M12 22V${a.Y(0)}H308"/><text x="18" y="16">${tr`↑ 正正反的概率`}</text><text x="308" y="${a.Y(0) + 16}" text-anchor="end">p →</text>
      ${[...seen].map((q) => `<circle class="fg" cx="${a.X(q / 100).toFixed(1)}" cy="${a.Y(chance(SEEN, q / 100)).toFixed(1)}" r="1.4"/>`).join('')}${dot('fn', [a.X(p), a.Y(v)], 5.5)}</svg>`;
    $('note').textContent = Math.abs(p - 2 / 3) < 0.012 ? tr`最高点就在这里，p 大约是三分之二。` : seen.size < 80 ? tr`从头拖到尾，把每个 p 都试一遍。` : tr`最高的那个 p，最能解释眼前的结果。`;
  };
  $('p').addEventListener('input', draw);
  draw();
}

// ---------- 三次的概率怎么乘出来：每一步，都是上一步的一部分 ----------
function once(root, eqEl) {
  const $ = setup(root, `<div id="top"></div>${range('p', [0.05, 0.95, 0.01], 0.6, tr`正面的概率 p`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const X = (v) => 12 + v * 236, NAMES = ['one', 'two', 'three'], TONE = ['b', 'o', 'p'];
  let lit = '';
  const draw = () => {
    const p = Number($('p').value), f = [p, p, 1 - p], len = [1, p, p * p, p * p * (1 - p)];
    $('pV').textContent = p.toFixed(2);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 190" role="img" aria-label="${tr`三根条，每一根都是上一根的一部分`}">
      ${[0, 1, 2].map((i) => { const y = 34 + i * 46; return `<g class="${on(lit, NAMES[i])}"><text class="big" x="12" y="${y - 12}">${i ? tr`再取其中的 ${fix(f[i])}` : tr`从 1 里取 ${fix(f[i])}`}</text>${seg('faint', [X(0), y], [X(len[i]), y])}${seg(`${TONE[i]} bar`, [X(0), y], [X(len[i + 1]), y])}${word(TONE[i], 318, y + 4, 'end', fix(len[i + 1], 3))}<path class="guide" d="M${X(len[i + 1]).toFixed(1)} ${y}V${y + 46}"/></g>`; }).join('')}
      <g class="${on(lit, 'all', 'sum')}">${seg('g bar', [X(0), 172], [X(len[3]), 172])}${word('g', 318, 176, 'end', fix(len[3], 3))}</g></svg>`;
    eq.set('all', fix(len[3], 3)); eq.set('one', fix(p)); eq.set('two', fix(p)); eq.set('three', fix(1 - p)); eq.set('sum', fix(len[3], 3));
    $('note').textContent = lit === 'one' ? tr`第一次是正面，占全部的 ${fix(p)}。` : lit === 'two' ? tr`第一次是正面的那些里，第二次还是正面的，又占 ${fix(p)}。` : lit === 'three' ? tr`前两次都是正面的那些里，第三次是反面的，占 ${fix(1 - p)}。` : tr`100 轮里，大约有 ${fix(len[3] * 100, 0)} 轮会抛出正正反。`;
  };
  const eq = formula(eqEl, ['all green', 'one blue', 'two orange', 'three pink', 'sum green'], (name) => { lit = name; draw(); }, { opens: [tr`合起来`] });
  $('p').addEventListener('input', draw);
  draw();
}

// ---------- 同一个数，两种读法：左边固定 p，右边固定结果 ----------
function twins(root, eqEl) {
  const T = 0.52, base = 160, Y = (v) => base - (v / T) * 130, a = axes({ w: 320, h: 190, x: [0, 1], y: [0, T], l: 180, r: 10, t: 30, b: 30 });
  const $ = setup(root, `<div id="top"></div>${range('p', [0.2, 0.8, 0.01], 0.6, 'p')}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const draw = () => {
    const p = Number($('p').value), v = chance(SEEN, p);
    $('pV').textContent = p.toFixed(2);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 184" role="img" aria-label="${tr`左边是 8 种结果的概率，右边是正正反的概率随 p 变化。橙色的两段一样高`}">
      <g class="${on(lit, 'par')}"><text class="big" x="6" y="14">${tr`p 固定，结果在变`}</text><path class="axis" d="M6 ${base}H150"/>${ALL8.map((c, i) => { const x = 16 + i * 18; return i === 1 ? '' : seg('n bar foot', [x, base], [x, Y(chance(c, p))]); }).join('')}<text x="150" y="${base + 16}" text-anchor="end">${tr`8 种结果`}</text></g>
      <g class="${on(lit, 'data')}"><text class="big" x="178" y="14">${tr`结果固定，p 在变`}</text><path class="axis" d="M180 ${base}H312"/><path class="curve" d="${a.path((q) => chance(SEEN, q), 60)}"/>${p > 0.7 ? '' : `<text x="312" y="${base + 16}" text-anchor="end">p →</text>`}</g>
      ${seg('o bar', [34, base], [34, Y(v)])}${seg('o bar', [a.X(p), base], [a.X(p), a.Y(v)])}<path class="guide" d="M34 ${Y(v).toFixed(1)}H${a.X(p).toFixed(1)}"/>${word('o', 40, base + 16, 'middle', SEEN.map(face).join(''))}${word('o', a.X(p), base + 16, 'middle', fix(p))}${word('o', 160, Y(v) - 6, 'middle', fix(v, 3))}</svg>`;
    eq.set('data', lit === 'data' ? tr`固定` : lit === 'par' ? tr`在变` : ''); eq.set('par', lit === 'par' ? tr`固定` : lit === 'data' ? tr`在变` : '');
    $('note').textContent = lit === 'par' ? tr`固定 p = ${fix(p)}：还没抛，8 种结果各有多大机会？总会抛出一种，加起来是 1。这是概率。` : lit === 'data' ? tr`固定正正反：已经抛完了，换不同的 p 去解释它，各解释得多好？这是似然。` : tr`橙色两段是同一个数，${fix(v, 3)}。左边比的是结果，右边比的是 p。`;
  };
  const eq = formula(eqEl, ['data orange', 'par blue'], (name) => { lit = name; draw(); });
  $('p').addEventListener('input', draw);
  draw();
}

// ---------- 一张表：横着加是 1，竖着加不是 ----------
function table(root) {
  const $ = setup(root, `<small class="cap">${tr`一行一个 p，一列一种结果：3 次里几次正面。点左边或上面`}</small><div class="cross" id="grid"></div><p class="ask small" id="sum" aria-live="polite"></p><p class="note tall" id="note"></p>`, 'mid');
  let way = 'row', at = 4;
  const draw = () => {
    const col = way === 'col', line = col ? TABLE.map((r) => r[at]) : TABLE[at], top = Math.max(...line);
    $('grid').innerHTML = `<span class="corner">p ╲ ${tr`正面`}</span>${[0, 1, 2, 3].map((k) => `<button type="button" data-c="${k}" aria-pressed="${col && at === k}">${tr`${k} 次`}</button>`).join('')}` + TABLE.map((row, r) => `<button type="button" data-r="${r}" aria-pressed="${!col && at === r}">${PS[r]}</button>${row.map((v, k) => { const hit = col ? k === at : r === at; return `<span class="${hit ? (col && v === top ? 'best' : 'on') : ''}" style="--v:${v}">${v.toFixed(3)}</span>`; }).join('')}`).join('');
    $('sum').innerHTML = `${col ? tr`这一列加起来` : tr`这一行加起来`} <b>${sum(line).toFixed(3)}</b>`;
    $('note').textContent = col ? tr`似然：结果是 ${at} 次正面，比哪个 p 最能解释它。最高的一格是黄色。` : tr`概率：p = ${PS[at]}，四种结果总会发生一种，所以加起来是 1。`;
  };
  $('grid').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; way = b.dataset.c ? 'col' : 'row'; at = Number(b.dataset.c ?? b.dataset.r); draw(); $('grid').querySelector('[aria-pressed="true"]').focus({ preventScroll: true }); });
  draw();
}

// ---------- 三轮一起算：只要数一共几正几反 ----------
function rounds(root, eqEl) {
  const $ = setup(root, `<div id="top"></div>${range('p', [0.05, 0.95, 0.01], 0.5, 'p')}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const all = ROUNDS.flat(), h = sum(all), t = all.length - h;
  let lit = '';
  const draw = () => {
    const p = Number($('p').value), v = chance(all, p);
    $('pV').textContent = p.toFixed(2);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 150" role="img" aria-label="${tr`三轮，每轮三次，一共 ${h} 次正面，${t} 次反面`}">${ROUNDS.map((r, i) => `<text class="big" x="12" y="${32 + i * 46}">${tr`第 ${i + 1} 轮`}</text>${r.map((c, j) => { const x = 110 + j * 68, y = 28 + i * 46; return `<g class="${on(lit, c ? 'head' : 'tail', 'like')}"><circle class="ring ${c ? '' : 'back'}" cx="${x}" cy="${y}" r="17"/>${word(c ? 'y' : 'p', x, y + 5, 'middle', face(c))}</g>`; }).join('')}`).join('')}</svg>`;
    eq.set('like', v < 1e-4 ? v.toExponential(1).replace('-', '−') : v.toFixed(5)); eq.set('head', fix(p ** h, 4)); eq.set('tail', fix((1 - p) ** t, 4));
    $('note').textContent = lit === 'head' ? tr`${h} 次正面，在哪一轮、第几次，都不影响结果。` : lit === 'tail' ? tr`${t} 次反面。` : Math.abs(p - 2 / 3) < 0.012 ? tr`最高点又在三分之二附近，正好是 6 ÷ 9。` : tr`9 次互不影响，9 个概率全乘起来。拖动 p，找最高点。`;
  };
  const eq = formula(eqEl, ['like green', 'head gold', 'tail pink'], (name) => { lit = name; draw(); });
  $('p').addEventListener('input', draw);
  draw();
}

const quiz = choose([
  { ask: '袋子里的硬币 p = 0.7。问：抛 3 次，全是正面的机会多大？这是在问什么？', options: ['概率', '似然'], right: 0, why: 'p 已经知道，问的是还没发生的结果。0.7 × 0.7 × 0.7 = 0.343。' },
  { ask: '抛了 3 次，全是正面。问：p = 0.7 和 p = 0.5，哪个更说得通？这是在问什么？', options: ['概率', '似然'], right: 1, why: '结果已经摆在那，比的是哪个 p 更能解释它。0.343 比 0.125 大，0.7 更说得通。' },
  { ask: '三轮，每轮抛 3 次：正正反、正正正、反正反。似然该怎么写？', options: ['只看出现最多的那一轮', 'p⁶(1 − p)³', '三轮各算一个 p，再平均'], right: 1, why: '所有数据一起用。互不影响，就全部乘起来：一共 6 次正面、3 次反面。' }
]);

export const mounts = { suspects, once, twins, table, rounds, quiz };
