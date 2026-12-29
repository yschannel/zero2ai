// 4.3 高斯分布的 demo。在页面里写 <Demo name="gauss/build" />。
import { make, setup } from '../shelf/dom.js';
import { axes, fix } from '../plot/math.js';
import { choose, press, range, ticker } from '../plot/dom.js';
import { dot, on, seg, word } from '../plot/draw.js';
import { formula } from '../plot/formula.js';
import { AT, BEST, BIAS, BUILD, DATA, area, density, logLike, partsOf, sampler, slab } from './math.js';
import { tr } from '../i18n/index.js';

const shade = (cls, a, f, from, to, n = 60) => `<path class="${cls} area" d="${a.path(f, n, from, to)}L${a.X(to).toFixed(1)} ${a.Y(0)}L${a.X(from).toFixed(1)} ${a.Y(0)}Z"/>`;

// ---------- 开头和“密度”共用：从 150 克起，把一段慢慢收窄 ----------
function shrink(root) {
  const a = axes({ w: 320, h: 180, x: [95, 190], y: [0, 0.03], l: 12, r: 12, t: 20, b: 26 }), f = (x) => density(x, BEST.mu, BEST.s);
  const $ = setup(root, `<small class="cap">${tr`香蕉大多在 140 克上下。曲线下的面积是概率`}</small><div id="top"></div>${range('h', [0, 30, 0.5], 30, tr`这一段有多宽（克）`)}<p class="ask small" id="val" aria-live="polite"></p><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const draw = () => {
    const h = Number($('h').value), { p } = slab(h);
    $('hV').textContent = h.toFixed(1);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 180" role="img" aria-label="${tr`香蕉重量的分布，绿色是选中的一段`}"><path class="axis" d="M12 ${a.Y(0)}H308"/>${[110, 130, 150, 170].map((x) => `<text x="${a.X(x)}" y="${a.Y(0) + 16}" text-anchor="middle">${x}</text>`).join('')}<path class="curve" d="${a.path(f, 120)}"/>${h ? shade('fg', a, f, AT, AT + h) : ''}${seg('g', [a.X(AT), a.Y(0)], [a.X(AT), a.Y(f(AT))])}${seg('g', [a.X(AT + h), a.Y(0)], [a.X(AT + h), a.Y(f(AT + h))])}</svg>`;
    $('val').innerHTML = `${tr`重量在 150 到 ${fix(AT + h, 1)} 克之间的概率`} <b>${p.toFixed(3)}</b>`;
    $('note').textContent = h ? tr`把这一段收窄，看概率怎么变。` : tr`宽度是 0，面积也是 0。正好 150 克的概率，是 0。`;
  };
  $('h').addEventListener('input', draw);
  draw();
}

function height(root, eqEl) {
  const a = axes({ w: 320, h: 170, x: [146, 174], y: [0, 0.028], l: 12, r: 12, t: 20, b: 26 }), f = (x) => density(x, BEST.mu, BEST.s);
  const $ = setup(root, `<div id="top"></div>${range('h', [0.1, 20, 0.1], 15, tr`宽度 h（克）`)}<p class="ask small" id="val" aria-live="polite"></p><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const draw = () => {
    const h = Number($('h').value), { p, height: top, rest } = slab(h), L = a.X(AT), R = a.X(AT + h), T = a.Y(top);
    $('hV').textContent = h.toFixed(1);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 170" role="img" aria-label="${tr`绿色的面积，和一个高 f(x)、宽 h 的长方形，差一小块粉色`}"><path class="axis" d="M12 ${a.Y(0)}H308"/><path class="curve" d="${a.path(f, 80)}"/>
      <g class="${on(lit, 'prob')}">${shade('fg', a, f, AT, AT + h)}</g><g class="${on(lit, 'rest')}"><path class="fp area" d="M${L} ${T}H${R.toFixed(1)}L${a.path(f, 40, AT, AT + h).slice(1).split('L').reverse().join('L')}Z"/></g><path class="guide" d="M${L} ${T}H${R.toFixed(1)}V${a.Y(0)}"/>
      <g class="${on(lit, 'tall')}">${seg('y', [L, a.Y(0)], [L, T])}${word('y', L - 4, (T + a.Y(0)) / 2, 'end', 'f(x)')}</g><g class="${on(lit, 'wide')}">${seg('b', [L, a.Y(0)], [R, a.Y(0)])}${word('b', (L + R) / 2, a.Y(0) + 18, 'middle', 'h')}</g></svg>`;
    $('val').innerHTML = `${tr`概率 ÷ 宽度`} = ${p.toFixed(5)} ÷ ${h.toFixed(1)} = <b>${(p / h).toFixed(4)}</b>`;
    eq.set('prob', p.toFixed(4)); eq.set('tall', top.toFixed(4)); eq.set('wide', h.toFixed(1)); eq.set('rest', fix(rest, 4));
    $('note').textContent = lit === 'rest' ? tr`粉：长方形比真正的面积多出的那一角。它除以 h，也趋于 0。` : lit === 'tall' ? tr`黄：曲线在 150 克处的高度，和 h 无关。` : h < 1.01 ? tr`概率快没了，可“概率 ÷ 宽度”没有消失，它靠近 ${top.toFixed(4)}，就是曲线的高度。` : tr`把 h 拖小：概率越来越小，它除以宽度，却越来越接近曲线的高度。`;
  };
  const eq = formula(eqEl, ['prob green', 'tall gold', 'wide blue', 'rest pink'], (name) => { lit = name; draw(); });
  $('h').addEventListener('input', draw);
  draw();
}

// ---------- 一块一块搭出公式 ----------
function build(root, eqEl) {
  const $ = setup(root, `<div class="tabs" id="tabs"></div><div id="top"></div>${range('m', [-2, 4, 0.1], 1, 'μ')}${range('s', [0.3, 2.5, 0.05], 1, 'σ')}<p class="ask small" id="area" aria-live="polite"></p><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let k = 0, lit = '';
  const draw = () => {
    const m = Number($('m').value), s = Number($('s').value), f = (x) => BUILD[k](x, m, s), top = Math.max(1.1, f(k ? m : 0) * 1.1), a = axes({ w: 320, h: 190, x: [-5, 7], y: [0, top], l: 12, r: 12, t: 20, b: 26 }), all = area(f), c = k ? m : 0, wide = k > 1 ? s : Math.SQRT1_2;
    $('m').disabled = k < 1; $('s').disabled = k < 2;
    $('mV').textContent = k < 1 ? '' : fix(m, 1); $('sV').textContent = k < 2 ? '' : s.toFixed(2);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 190" role="img" aria-label="${tr`钟形曲线`}"><path class="axis" d="M12 ${a.Y(0)}H308"/>${[-4, 0, 4].map((x) => `<text x="${a.X(x)}" y="${a.Y(0) + 16}" text-anchor="middle">${fix(x, 0)}</text>`).join('')}<path class="guide" d="M12 ${a.Y(1)}H308"/><text x="308" y="${a.Y(1) - 4}" text-anchor="end">1</text>
      <g class="${on(lit, 'area')}">${shade('fg', a, f, -5, 7, 240)}</g><path class="curve" d="${a.path(f, 260)}"/>
      ${k > 0 ? `<g class="${on(lit, 'dist')}">${seg('b', [a.X(c), a.Y(0)], [a.X(c), a.Y(f(c))])}${word('b', a.X(c), a.Y(f(c)) - 5, 'middle', 'μ')}</g>` : ''}${k > 1 ? `<g class="${on(lit, 'wide')}">${seg('p', [a.X(c), a.Y(f(c + wide))], [a.X(c + wide), a.Y(f(c + wide))])}${word('p', a.X(c + wide) + 5, a.Y(f(c + wide)) + 4, 'start', 'σ')}</g>` : ''}</svg>`;
    $('area').innerHTML = `${tr`总面积`} <b>${all.toFixed(3)}</b>`;
    $('note').textContent = [tr`中间高，两边对称地落下去，离得远的几乎是 0。`, tr`换成 x − μ，山顶跟着 μ 走。`, tr`除以 2σ²，σ 越大钟越胖。可面积也跟着变了。`, tr`除以总面积 √(2πσ²)，面积就总是 1。钟瘦了就会变高，高过 1 也没关系。`][k];
    press(tabs, k);
  };
  const tabs = [tr`钟`, tr`+ 位置`, tr`+ 胖瘦`, tr`+ 面积`].map((t, i) => make('btn', t, () => { k = i; lit = ''; draw(); }));
  $('tabs').append(...tabs);
  ['m', 's'].forEach((id) => $(id).addEventListener('input', draw));
  formula(eqEl, ['area green', 'bell', 'dist blue', 'wide pink'], (name) => { lit = name === 'bell' ? '' : name; if (name) k = Math.max(k, { area: 3, bell: 0, dist: 1, wide: 2 }[name]); draw(); }, { opens: [tr`拆开 u`] });
  draw();
}

// ---------- 把钟罩到 8 根香蕉上 ----------
function fit(root, eqEl) {
  const a = axes({ w: 320, h: 270, x: [90, 200], y: [0, 0.05], l: 12, r: 12, t: 22, b: 106 }), top = logLike(DATA, BEST.mu, BEST.s), base = a.Y(0);
  const $ = setup(root, `<div id="top"></div>${range('m', [100, 190, 0.1], 165, 'μ')}${range('s', [5, 40, 0.1], 10, 'σ')}<div class="acts"><button class="btn" id="best" type="button">${tr`放到最好`}</button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const bar = (tone, y, v) => { const w = Math.min(150, Math.abs(v) * 4); return `${seg(`${tone} bar`, [92, y], [92 + w, y])}${Math.abs(v) * 4 > 150 ? word(tone, 246, y + 4, 'start', '»') : ''}${word(tone, 316, y + 4, 'end', fix(v, 1))}`; };
  const draw = () => {
    const m = Number($('m').value), s = Number($('s').value), { fat, far } = partsOf(DATA, m, s), v = logLike(DATA, m, s), shown = -(Number(fat.toFixed(1)) + Number(far.toFixed(1))), // 照写出来的两个数相加，读者对得上
      f = (x) => Math.min(0.05, density(x, m, s));
    $('mV').textContent = m.toFixed(1); $('sV').textContent = s.toFixed(1);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 270" role="img" aria-label="${tr`一座钟和 8 根香蕉的重量，黄线是每根香蕉的密度`}"><path class="axis" d="M12 ${base}H308"/>${[100, 130, 160, 190].map((x) => `<text x="${a.X(x)}" y="${base + 16}" text-anchor="middle">${x}</text>`).join('')}<text x="18" y="14">${tr`↑ 密度`}</text>
      <path class="curve" d="${a.path(f, 300)}"/>${DATA.map((x) => `${seg('y', [a.X(x), base], [a.X(x), a.Y(f(x))])}${dot('fy', [a.X(x), base], 3.5)}`).join('')}
      <g class="${on(lit, 'fat')}"><text class="big" x="12" y="204">${tr`太胖，扣`}</text>${bar('b', 200, fat)}</g><g class="${on(lit, 'far')}"><text class="big" x="12" y="232">${tr`太远，扣`}</text>${bar('p', 228, far)}</g><g class="${on(lit, 'all')}"><text class="big" x="12" y="260">ln L</text>${word('g', 316, 260, 'end', fix(shown, 1))}</g></svg>`;
    eq.set('all', fix(shown, 1)); eq.set('fat', fix(fat, 1)); eq.set('far', fix(far, 1));
    $('note').textContent = lit === 'fat' ? tr`蓝：σ 越大，钟越矮，每根黄线都短，扣得越多。` : lit === 'far' ? tr`粉：香蕉离 μ 越远，σ 越小，扣得越多。` : v > top - 0.03 ? tr`到顶了：μ = ${BEST.mu.toFixed(1)}，σ = ${BEST.s.toFixed(1)}。` : far > 14 ? tr`有的香蕉落在钟外面，黄线几乎是 0，一根就拖垮全部。` : s > 22 ? tr`太胖了。谁都罩得住，可每根黄线都矮。` : tr`8 根黄线全乘起来，越大越好。先对准中间，再调胖瘦。`;
  };
  const eq = formula(eqEl, ['all green', 'fat blue', 'far pink'], (name) => { lit = name; draw(); });
  $('best').addEventListener('click', () => { $('m').value = BEST.mu; $('s').value = BEST.s; draw(); });
  ['m', 's'].forEach((id) => $(id).addEventListener('input', draw));
  draw();
}

// ---------- 除以 n，平均下来总是偏小 ----------
function bias(root) {
  const a = axes({ w: 320, h: 190, x: [0, 300], y: [0, 1.1], l: 12, r: 12, t: 24, b: 28 }), BINS = 36;
  const $ = setup(root, `<div class="acts"><button class="act" id="one" type="button">${tr`抽 5 根`}</button><button class="btn" id="many" type="button">${tr`连抽 2000 轮`}</button></div><div id="top"></div><div class="trio" id="val"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const draw1 = sampler(7), bins = Array(BINS).fill(0);
  let n = 0, total = 0, left = 0;
  const add = () => { const { v } = draw1(); n++; total += v; bins[Math.min(BINS - 1, Math.floor((v / 300) * BINS))]++; };
  const draw = () => {
    const top = Math.max(1, ...bins), m = total / n, w = (a.X(300) - a.X(0)) / BINS, X = a.X(BIAS.var);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 190" role="img" aria-label="${tr`很多轮算出的方差堆成的图`}"><path class="axis" d="M12 ${a.Y(0)}H308"/>${[0, 100, 200, 300].map((x) => `<text x="${a.X(x)}" y="${a.Y(0) + 16}" text-anchor="middle">${x}</text>`).join('')}
      ${bins.map((b, i) => (b ? `<rect class="void" x="${(a.X(0) + i * w).toFixed(1)}" y="${a.Y(b / top).toFixed(1)}" width="${(w - 1).toFixed(1)}" height="${(a.Y(0) - a.Y(b / top)).toFixed(1)}"/>` : '')).join('')}${seg('g', [X, a.Y(0)], [X, 24])}${word('g', X + 5, 20, 'start', tr`真正的 100`)}${n ? `${seg('p', [a.X(m), a.Y(0)], [a.X(m), 24])}${word('p', a.X(m) - 5, 20, 'end', tr`平均`)}` : ''}</svg>`;
    $('val').innerHTML = [[tr`抽了几轮`, n], [tr`除以 n`, n ? m.toFixed(1) : '?'], [tr`除以 n − 1`, n ? ((m * 5) / 4).toFixed(1) : '?']].map(([t, v]) => `<div><small>${t}</small><code>${v}</code></div>`).join('');
    $('note').textContent = n < 200 ? tr`一轮的结果忽大忽小，看不出门道。多抽一些。` : tr`除以 n，平均下来在 80 附近，只有 100 的 4/5。换成除以 n − 1，就回到 100 附近。`;
  };
  const t = ticker(() => { for (let i = 0; i < 40; i++) add(); left -= 40; draw(); return left > 0; });
  $('one').addEventListener('click', () => { add(); draw(); });
  $('many').addEventListener('click', () => { left = 2000; t.start(); });
  draw();
  return () => t.stop();
}

const quiz = choose([
  { ask: '密度算出来是 1.6，可能吗？', options: ['不可能，概率不能超过 1', '可能，要是 1 的是面积'], right: 1, why: '密度是“每单位宽度有多少概率”。σ 很小时，山又瘦又高，高过 1 很正常，面积还是 1。' },
  { ask: 'np.var(x) 默认除以什么？', options: ['n', 'n − 1'], right: 0, why: '默认就是最大似然的那个。想除以 n − 1，要写 np.var(x, ddof=1)。' },
  { ask: '一根香蕉恰好是 140.000… 克，概率是多少？', options: ['0', '密度那么大', '说不清'], right: 0, why: '重量有无穷多种可能，单独一个点分不到概率。问 139 到 141 克之间才有意义，那是一块面积。' }
]);

export const mounts = { shrink, height, build, fit, bias, quiz };
