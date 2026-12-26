// 5.4 特征缩放的 demo。在页面里写 <Demo name="scale/ruler" />。
import { make, setup } from '../shelf/dom.js';
import { axes, fix, mean } from '../plot/math.js';
import { choose, plot, press, range } from '../plot/dom.js';
import { ring } from '../descent/math.js';
import { JIN, METER, setting, standardize, std } from './math.js';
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

// ---------- 换个单位，碗就扁了 ----------
function squash(root) {
  const a = axes({ w: 320, h: 260, x: [-2, 8], y: [-3.6, 4.6], l: 30 });
  const $ = setup(root, `<div class="tabs" id="tabs"></div><div id="plot"></div>${range('k', [1, 10, 0.5], 1, tr`把公里换成更小的单位，数变大几倍`)}<p class="ask small" id="val" aria-live="polite"></p><p class="note tall" id="note"></p>`, 'mid');
  let tidy = 0;
  const draw = () => {
    const k = Number($('k').value), s = setting(k, tidy);
    $('kV').textContent = `×${k}`;
    $('k').disabled = Boolean(tidy);
    $('plot').innerHTML = plot(a, { xs: [0, 4, 8], ys: [-2, 0, 2], x: tr`斤的权重`, y: tr`距离的权重`, label: tr`等高线和走过的路` }, `<clipPath id="sq"><rect x="${a.l}" y="${a.t}" width="${a.w - a.l - a.r}" height="${a.h - a.t - a.b}"/></clipPath><g clip-path="url(#sq)">${[1, 4, 10, 20, 34, 52].map((c) => `<path class="ring" d="${a.line(ring(s.dirs, s.best, c))}"/>`).join('')}<path class="hops" d="${a.line(s.path)}"/>${s.path.map(([u, v]) => `<circle class="spot" cx="${a.X(u)}" cy="${a.Y(v)}" r="2"/>`).join('')}<path class="star" d="M${a.X(s.best[0]) - 6} ${a.Y(s.best[1])}h12M${a.X(s.best[0])} ${a.Y(s.best[1]) - 6}v12"/></g>`);
    $('val').innerHTML = tr`走到谷底旁边，要 ${`<b>${s.steps.toLocaleString('en-US')}</b>`} 步`;
    $('note').textContent = tidy ? tr`标准化以后，碗几乎是圆的，几乎直奔谷底。原来用什么单位，都一样。` : k < 2 ? tr`两个特征大小差不多，碗不算扁。把滑块往右拖。` : tr`距离这一列的数大了 ${k} 倍，这个方向陡了大约 ${Math.round(k * k)} 倍。学习率只能迁就最陡的方向，平缓的方向就只剩小碎步。`;
    press(tabs, tidy);
  };
  const tabs = [tr`原来的`, tr`标准化以后`].map((t, i) => make('btn', t, () => { tidy = i; draw(); }));
  $('tabs').append(...tabs);
  $('k').addEventListener('input', draw);
  draw();
}

const quiz = choose([
  { ask: '一列数是 [1, 3, 5]，标准化以后，中间那个是多少？', options: ['3', '1', '0'], right: 2, why: '平均值是 3，减掉以后正好是 0。' },
  { ask: '先添一列 1，再标准化，会怎样？', options: ['没事', '那一列的标准差是 0，除出来是 nan', '那一列变成 0 和 1'], right: 1, why: '全是 1，减去平均值是 0，标准差也是 0，0 ÷ 0 是 nan。所以先标准化，再添那列 1。' },
  { ask: '新来一份订单要估价，它该减去谁的平均值？', options: ['它自己的', '训练时那批订单的', '不用减'], right: 1, why: '参数是配着训练时那把尺子学出来的，新数据也得用同一把尺子量。' }
]);

export const mounts = { ruler, squash, quiz };
