// 5.4 特征缩放的 demo。在页面里写 <Demo name="scale/squash" />。
import { make, setup } from '../shelf/dom.js';
import { axes, clamp, fix, mean } from '../plot/math.js';
import { choose, press, range } from '../plot/dom.js';
import { dot, on, seg, word } from '../plot/draw.js';
import { formula } from '../plot/formula.js';
import { ring } from '../descent/math.js';
import { JIN, KM0, METER, setting, standardize, std, steepOf } from './math.js';
import { tr } from '../i18n/index.js';

// ---------- 两列数，放到同一把尺子上 ----------
function ruler(root) {
  const off = (a) => { const m = mean(a); return a.map((v) => v - m); };
  const STEPS = [
    [tr`原来的`, [JIN, METER], [-3000, 5000], [0, 5000], tr`一列是斤，几斤；一列是米，几千米。放在一把尺子上，斤那一列全挤在 0 旁边。`],
    [tr`减去平均值`, [off(JIN), off(METER)], [-3000, 5000], [-2500, 0, 2500], tr`两列的中间都挪到了 0。可一列还是挤成一团，一列散得很开。`],
    [tr`除以标准差`, [standardize(JIN), standardize(METER)], [-2.4, 2.4], [-2, -1, 0, 1, 2], tr`标准差说的是一列数平均散开多远。除以它，两列都散成差不多宽，1 就是“一个标准差”。`]
  ];
  const $ = setup(root, `<div class="tabs wrap" id="tabs"></div>${[tr`斤`, tr`米`].map((n, i) => `<div class="rail"><b>${n}</b><div id="l${i}">${JIN.map(() => '<i></i>').join('')}</div><small id="s${i}"></small></div>`).join('')}<div class="rail ticks"><b></b><div id="ticks"></div><small></small></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const show = (k) => {
    const [, data, [lo, hi], ticks, say] = STEPS[k], at = (v) => `${((v - lo) / (hi - lo)) * 100}%`;
    data.forEach((a, i) => { a.forEach((v, j) => { $(`l${i}`).children[j].style.left = at(v); }); const m = mean(a); $(`s${i}`).textContent = tr`平均 ${fix(m, Math.abs(m) > 99 ? 0 : 1)}，标准差 ${fix(std(a), std(a) > 99 ? 0 : 1)}`; });
    $('ticks').innerHTML = ticks.map((v) => `<span style="left:${at(v)}">${fix(v, 0)}</span>`).join('');
    $('note').textContent = say;
    press(tabs, k);
  };
  const tabs = STEPS.map(([t], k) => make('btn', t, () => show(k)));
  $('tabs').append(...tabs);
  show(0);
}

// ---------- 等高线和走过的路，开头和结尾都用 ----------
const COUNTS = [1, 4, 10, 20, 34, 52];
const road = (a, s, id) => `<clipPath id="${id}"><rect x="${a.l}" y="${a.t}" width="${a.w - a.l - a.r}" height="${a.h - a.t - a.b}"/></clipPath><path class="axis" d="M${a.l} ${a.t}V${a.h - a.b}H${a.w - a.r}"/><g clip-path="url(#${id})">${COUNTS.map((c) => `<path class="faint" d="${a.line(ring(s.dirs, s.best, c))}"/>`).join('')}<path class="y" d="${a.line(s.path)}"/>${s.path.map(([u, v]) => dot('fy', [a.X(u), a.Y(v)], 2)).join('')}${dot('fg', [a.X(s.best[0]), a.Y(s.best[1])], 5)}</g>`;
const steps = (n) => n.toLocaleString('en-US');

// ---------- 开头：换个单位，碗就扁了 ----------
function squash(root) {
  const a = axes({ w: 320, h: 250, x: [-2, 8], y: [-3.6, 4.6], l: 12, r: 12, t: 24, b: 26 });
  const $ = setup(root, `<div id="top"></div>${range('k', [1, 10, 0.5], 1, tr`把公里换成更小的单位，数变大几倍`)}<p class="ask small" id="val" aria-live="polite"></p><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const draw = () => {
    const k = Number($('k').value), s = setting(k, 0);
    $('kV').textContent = `×${k}`;
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 250" role="img" aria-label="${tr`等高线和走过的路`}">${road(a, s, 'sq')}<text x="18" y="16">${tr`↑ 距离的权重`}</text><text x="308" y="242" text-anchor="end">${tr`斤的权重 →`}</text></svg>`;
    $('val').innerHTML = tr`走到谷底旁边，要 ${`<b>${steps(s.steps)}</b>`} 步`;
    $('note').textContent = k < 2 ? tr`绿点是谷底。学习率取上限的九成。把滑块往右拖。` : tr`订单一点没变，只是距离那一列的数大了 ${k} 倍，碗就扁了。`;
  };
  $('k').addEventListener('input', draw);
  draw();
}

// ---------- 数大 k 倍，陡 k² 倍 ----------
function steep(root, eqEl) {
  const a = axes({ w: 320, h: 200, x: [-3, 3], y: [0, 14], l: 12, r: 12, t: 24, b: 24 }), S = steepOf(KM0);
  const $ = setup(root, `<small class="cap">${tr`只看距离这一个特征，已经减去了平均值`}</small><div id="top"></div>${range('k', [1, 5, 0.1], 2, tr`数变大几倍 k`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const draw = () => {
    const k = Number($('k').value), s0 = Number(S.toFixed(2)), kk = Number((k * k).toFixed(2)), s1 = s0 * kk, end = (s) => Math.min(3, Math.sqrt(28 / s)), U = 15, cuts = [1, 2, 3, 4].filter((c) => c < k - 0.01);
    $('kV').textContent = `×${k.toFixed(1)}`;
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 296" role="img" aria-label="${tr`两条山谷，蓝的是原来的，绿的是数变大以后的。下面用小方块的面积表示放大了多少`}"><path class="axis" d="M12 ${a.Y(0)}H308"/><text x="18" y="16">${tr`↑ 损失`}</text><text x="308" y="194" text-anchor="end">${tr`离谷底多远 →`}</text>
      <g class="${on(lit, 'old')}"><path class="b" d="${a.path((x) => (S / 2) * x * x, 100, -end(S), end(S))}"/></g><g class="${on(lit, 'new')}"><path class="g" d="${a.path((x) => ((S * k * k) / 2) * x * x, 100, -end(S * k * k), end(S * k * k))}"/></g>
      <g class="${on(lit, 'kk')}"><rect class="sq unit" x="22" y="${284 - U}" width="${U}" height="${U}"/>${word('n', 28 + U, 281, 'start', tr`原来 1 份`)}<rect class="sq many" x="124" y="${(284 - U * k).toFixed(1)}" width="${(U * k).toFixed(1)}" height="${(U * k).toFixed(1)}"/>${cuts.map((c) => `<path class="faint" d="M${(124 + c * U).toFixed(1)} 284v${(-U * k).toFixed(1)}M124 ${(284 - c * U).toFixed(1)}h${(U * k).toFixed(1)}"/>`).join('')}${word('o', 130 + U * k, 281, 'start', tr`现在 k² = ${kk} 份`)}</g></svg>`;
    eq.set('new', fix(s1)); eq.set('kk', fix(kk)); eq.set('old', fix(s0));
    $('note').textContent = lit === 'kk' ? tr`橙：x 变大 k 倍，是边长变大 k 倍。陡度里的是 x²，是面积，变大 k² 倍。` : k < 1.05 ? tr`两条重合。往右拖。` : tr`学习率的上限是 2 ÷ 陡度，从 ${fix(2 / s0)} 降到了 ${fix(2 / s1, 3)}。`;
  };
  const eq = formula(eqEl, ['new green', 'kk orange', 'old blue'], (name) => { lit = name; draw(); });
  $('k').addEventListener('input', draw);
  draw();
}

// ---------- 一个数，标准化以后是几 ----------
function zscore(root, eqEl) {
  const $ = setup(root, `<div class="tabs" id="tabs"></div><div id="top"></div>${range('i', [1, JIN.length, 1], 8, tr`看第几单`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let c = 0, lit = '';
  const draw = () => {
    const data = [JIN, METER][c], unit = [tr`斤`, tr`米`][c], d = c ? 0 : 2, i = Number($('i').value) - 1, m = Number(mean(data).toFixed(d)), s = Number(std(data).toFixed(d)), x = data[i], off = x - m, X = (v) => 160 + ((v - m) / s) * 62;
    $('iV').textContent = i + 1;
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 170" role="img" aria-label="${tr`上面是原来的数，下面是标准化以后的数，点的位置一样`}"><text class="big" x="12" y="16">${tr`原来的（${unit}）`}</text><path class="axis" d="M12 64H308"/><text x="160" y="82" text-anchor="middle">${tr`平均 ${fix(m, d)}`}</text>${data.map((v, n) => (n === i ? '' : dot('fv', [X(v), 64], 3.5))).join('')}
      <g class="${on(lit, 'off')}">${seg('b bar3', [160, 50], [X(x), 50])}${word('b', clamp((160 + X(x)) / 2, 40, 280), 42, 'middle', fix(off, d))}</g><g class="${on(lit, 'std')}">${[-2, -1, 0, 1].map((n) => seg('o', [160 + n * 62 + 2, 96], [160 + (n + 1) * 62 - 2, 96])).join('')}${word('o', 191, 112, 'middle', fix(s, d))}</g>
      <text class="big" x="12" y="124">${tr`标准化以后`}</text><path class="axis" d="M12 142H308"/>${[-2, -1, 0, 1, 2].map((n) => `<text x="${160 + n * 62}" y="160" text-anchor="middle">${fix(n, 0)}</text>`).join('')}${data.map((v, n) => (n === i ? '' : dot('fv', [X(v), 142], 3.5))).join('')}<path class="guide" d="M${X(x).toFixed(1)} 64V142"/>${dot('fn', [X(x), 64], 5)}<g class="${on(lit, 'z')}">${dot('fg', [X(x), 142], 5.5)}</g></svg>`;
    eq.set('z', fix(off / s)); eq.set('off', fix(off, d)); eq.set('std', fix(s, d));
    $('note').textContent = lit === 'std' ? tr`橙：一段是一个标准差，${fix(s, d)} ${unit}。拿它当尺子，一段一段地量。` : lit === 'off' ? tr`蓝：比平均多了多少，单位还是${unit}。` : tr`第 ${i + 1} 单是 ${fix(x, c ? 0 : 1)} ${unit}，在平均值${off < 0 ? tr`下面` : tr`上面`} ${Math.abs(off / s).toFixed(2)} 个标准差。`;
    press(tabs, c);
  };
  const tabs = [tr`斤数`, tr`距离（米）`].map((t, k) => make('btn', t, () => { c = k; draw(); }));
  $('tabs').append(...tabs);
  const eq = formula(eqEl, ['z green', 'off blue', 'std orange'], (name) => { lit = name; draw(); });
  $('i').addEventListener('input', draw);
  draw();
}

// ---------- 对照：同一批订单，不处理和标准化以后 ----------
function after(root) {
  const A = [0, 1].map((k) => axes({ w: 320, h: 190, x: [-2, 9], y: [-3.6, 7], l: k ? 166 : 8, r: k ? 8 : 166, t: 36, b: 12 }));
  const $ = setup(root, `<div id="top"></div>${range('k', [1, 10, 0.5], 5, tr`距离那一列的数，变大几倍`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const draw = () => {
    const k = Number($('k').value), two = [setting(k, 0), setting(k, 1)];
    $('kV').textContent = `×${k}`;
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 190" role="img" aria-label="${tr`左边没处理，碗越来越扁；右边标准化以后，碗不变`}">${two.map((s, i) => `<text class="big" x="${A[i].l}" y="14">${i ? tr`标准化以后` : tr`不处理`}</text>${word(i ? 'g' : 'p', A[i].l, 30, 'start', tr`${steps(s.steps)} 步`)}${road(A[i], s, `af${i}`)}`).join('')}</svg>`;
    $('note').textContent = tr`左边从 21 步涨到 ${steps(two[0].steps)} 步。右边一直是 ${two[1].steps} 步，用什么单位都一样。`;
  };
  $('k').addEventListener('input', draw);
  draw();
}

const quiz = choose([
  { ask: '一列数是 [1, 3, 5]，标准化以后，中间那个是多少？', options: ['3', '1', '0'], right: 2, why: '平均值是 3，减掉以后正好是 0。' },
  { ask: '先添一列 1，再标准化，会怎样？', options: ['没事', '那一列的标准差是 0，除出来是 nan', '那一列变成 0 和 1'], right: 1, why: '全是 1，减去平均值是 0，标准差也是 0，0 ÷ 0 是 nan。所以先标准化，再添那列 1。' },
  { ask: '新来一份订单要估价，它该减去谁的平均值？', options: ['它自己的', '训练时那批订单的', '不用减'], right: 1, why: '参数是配着训练时那把尺子学出来的，新数据也得用同一把尺子量。' }
]);

export const mounts = { squash, steep, ruler, zscore, after, quiz };
