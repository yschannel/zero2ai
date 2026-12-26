// 4.3 高斯分布的 demo。在页面里写 <Demo name="gauss/build" />。
import { make, setup } from '../shelf/dom.js';
import { axes, fix } from '../plot/math.js';
import { choose, plot, press, range, ticker } from '../plot/dom.js';
import { BEST, BIAS, BUILD, DATA, area, density, logLike, sampler } from './math.js';
import { tr } from '../i18n/index.js';

// ---------- 一块一块搭出公式 ----------
function build(root) {
  const a = axes({ x: [-5, 7], y: [0, 1.15], h: 200 });
  const CODE = ['e^(−x²)', 'e^(−(x − μ)²)', 'e^(−(x − μ)² / 2σ²)', 'e^(−(x − μ)² / 2σ²) / √(2πσ²)'];
  const SAY = [tr`先要一座钟：中间高，两边对称地落下去，离得远的几乎不可能。`, tr`换成 x − μ，山顶就能挪。μ 是山顶的位置，也是平均值。`, tr`除以 2σ²，胖瘦就能调。σ 是标准差，大约三分之二的数落在 μ ± σ 里。`, tr`最后除以总面积，让面积正好是 1。σ 越小，山就越高，高过 1 也没关系。`];
  const $ = setup(root, `<div class="tabs" id="tabs"></div><p class="ask small" id="code"></p><div id="plot"></div>${range('m', [-2, 4, 0.1], 1, 'μ')}${range('s', [0.3, 2.5, 0.05], 1, 'σ')}<p class="ask small" id="area" aria-live="polite"></p><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let k = 0;
  const draw = () => {
    const m = Number($('m').value), s = Number($('s').value), f = (x) => BUILD[k](x, m, s);
    $('m').disabled = k < 1; $('s').disabled = k < 2;
    $('mV').textContent = k < 1 ? '' : fix(m, 1); $('sV').textContent = k < 2 ? '' : s.toFixed(2);
    $('code').textContent = CODE[k];
    const top = k === 3 ? Math.max(1.15, density(m, m, s) * 1.1) : 1.15, b = axes({ ...a, x: [-5, 7], y: [0, top] });
    $('plot').innerHTML = plot(b, { xs: [-4, 0, 4], ys: [0, 1], label: tr`钟形曲线` }, `<path class="fillup" d="${b.path(f, 260)}L${b.X(7)} ${b.Y(0)}L${b.X(-5)} ${b.Y(0)}Z"/>${k > 1 ? `<path class="fillin" d="${b.path(f, 80, Math.max(-5, m - s), Math.min(7, m + s))}L${b.X(Math.min(7, m + s))} ${b.Y(0)}L${b.X(Math.max(-5, m - s))} ${b.Y(0)}Z"/>` : ''}<path class="line" d="${b.path(f, 260)}"/>`);
    const all = area(f);
    $('area').innerHTML = `${tr`总面积`} <b>${all.toFixed(3)}</b>`;
    $('note').textContent = SAY[k];
    press(tabs, k);
  };
  const tabs = [tr`钟`, tr`+ 位置`, tr`+ 胖瘦`, tr`+ 面积`].map((t, i) => make('btn', t, () => { k = i; draw(); }));
  $('tabs').append(...tabs);
  ['m', 's'].forEach((id) => $(id).addEventListener('input', draw));
  draw();
}

// ---------- 把钟罩到 8 根香蕉上 ----------
function fit(root) {
  const a = axes({ x: [14, 25], y: [0, 0.52], h: 220 });
  const $ = setup(root, `<div id="plot"></div>${range('m', [15, 24, 0.05], 22, 'μ')}${range('s', [0.5, 4, 0.05], 0.9, 'σ')}<p class="ask small" id="val" aria-live="polite"></p><div class="acts"><button class="btn" id="best" type="button">${tr`放到最好`}</button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const top = logLike(DATA, BEST.mu, BEST.s);
  const draw = () => {
    const m = Number($('m').value), s = Number($('s').value), v = logLike(DATA, m, s);
    $('mV').textContent = m.toFixed(2); $('sV').textContent = s.toFixed(2);
    $('plot').innerHTML = plot(a, { xs: [15, 18, 21, 24], ys: [0, 0.2, 0.4], x: tr`长度（厘米）`, y: tr`密度`, label: tr`一座钟和 8 根香蕉的长度` }, `<path class="line" d="${a.path((x) => Math.min(0.9, density(x, m, s)), 300)}"/>${DATA.map((x) => `<path class="stick" d="M${a.X(x)} ${a.Y(0)}V${a.Y(Math.min(0.52, density(x, m, s)))}"/><circle class="spot" cx="${a.X(x)}" cy="${a.Y(0)}" r="4"/>`).join('')}`);
    $('val').innerHTML = `${tr`对数似然`} <b>${fix(v, 1)}</b>`;
    $('note').textContent = v > top - 0.03 ? tr`到顶了：μ = ${BEST.mu.toFixed(2)}，正好是平均长度；σ = ${BEST.s.toFixed(2)}，正好是标准差。` : s < 1.1 && v < top - 0.8 ? tr`太瘦了。落在外面的香蕉，柱子几乎是 0，一根就能拖垮全部。` : s > 2.2 ? tr`太胖了。谁都罩得住，可每根柱子都矮。` : tr`黄柱子的高度就是每根香蕉的密度，全乘起来越大越好。先对准中间，再调胖瘦。`;
  };
  $('best').addEventListener('click', () => { $('m').value = BEST.mu; $('s').value = BEST.s; draw(); });
  ['m', 's'].forEach((id) => $(id).addEventListener('input', draw));
  draw();
}

// ---------- 除以 n，平均下来总是偏小 ----------
function bias(root) {
  const a = axes({ x: [0, 12], y: [0, 1.1], h: 180 }), BINS = 36;
  const $ = setup(root, `<div class="acts"><button class="act" id="one" type="button">${tr`抽 5 根`}</button><button class="btn" id="many" type="button">${tr`连抽 2000 轮`}</button></div><div id="plot"></div><p class="src two2" id="val"></p><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const draw1 = sampler(7), bins = Array(BINS).fill(0);
  let n = 0, total = 0, left = 0;
  const add = () => { const { v } = draw1(); n++; total += v; bins[Math.min(BINS - 1, Math.floor((v / 12) * BINS))]++; };
  const draw = () => {
    const top = Math.max(1, ...bins), m = total / n, w = (a.X(12) - a.X(0)) / BINS;
    $('plot').innerHTML = plot(a, { xs: [0, 4, 8, 12], ys: [], x: tr`每轮算出的方差`, label: tr`很多轮算出的方差堆成的图` }, bins.map((b, i) => `<rect class="bin" x="${a.X(0) + i * w}" y="${a.Y(b / top)}" width="${w - 1}" height="${a.Y(0) - a.Y(b / top)}"/>`).join('') + `<path class="truth" d="M${a.X(BIAS.var)} ${a.Y(0)}V${a.t}"/>${n ? `<path class="drop" d="M${a.X(m)} ${a.Y(0)}V${a.t + 8}"/>` : ''}`);
    $('val').innerHTML = n ? `${tr`${n} 轮平均`}\n${tr`除以 n`}      <b>${m.toFixed(2)}</b>\n${tr`除以 n − 1`}  <b>${((m * 5) / 4).toFixed(2)}</b>` : tr`真正的方差是 4（绿线）`;
    $('note').textContent = n < 200 ? tr`一轮的结果忽大忽小，看不出门道。多抽一些。` : tr`除以 n 平均是 3.2 上下，总比真正的 4 小，正好差 4/5。换成除以 n − 1，就准了。`;
  };
  const t = ticker(() => { for (let i = 0; i < 40; i++) add(); left -= 40; draw(); return left > 0; });
  $('one').addEventListener('click', () => { add(); draw(); });
  $('many').addEventListener('click', () => { left = 2000; t.start(); });
  draw();
  return () => t.stop();
}

const quiz = choose([
  { ask: '密度算出来是 1.6，可能吗？', options: ['不可能，概率不能超过 1', '可能，要是 1 的是面积'], right: 1, why: '密度是“每单位长度有多少概率”。σ 很小时，山又瘦又高，高过 1 很正常，面积还是 1。' },
  { ask: 'np.var(x) 默认除以什么？', options: ['n', 'n − 1'], right: 0, why: '默认就是最大似然的那个。想除以 n − 1，要写 np.var(x, ddof=1)。' },
  { ask: '一根香蕉恰好是 19.000… 厘米，概率是多少？', options: ['0', '密度那么大', '说不清'], right: 0, why: '长度有无穷多种可能，单独一个点分不到概率。问 18.9 到 19.1 之间才有意义，那是一块面积。' }
]);

export const mounts = { build, fit, bias, quiz };
