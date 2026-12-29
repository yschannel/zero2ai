// 3.3 线性回归的 demo。在页面里写 <Demo name="residual/guess" />。
import { make, setup } from '../shelf/dom.js';
import { axes, fix } from '../plot/math.js';
import { choose, press, range } from '../plot/dom.js';
import { dot, on, seg, short, signed, tangentAt, word } from '../plot/draw.js';
import { formula } from '../plot/formula.js';
import { BEST, N, ONE, X, Y, columnOf, errors, grad, guessOf, loss, one, paths } from './math.js';
import { tr } from '../i18n/index.js';

const SUB = ['₁', '₂'];

// ---------- 开头：两个旋钮，两单一起动 ----------
function guess(root) {
  const $ = setup(root, `<div id="top"></div>${range('a', [0, 3, 0.1], 2, tr`每斤多少钱 w₁`)}${range('b', [0, 3, 0.1], 1, tr`每公里多少钱 w₂`)}<p class="ask small" id="val" aria-live="polite"></p><p class="note tall" id="note"></p>`, 'mid');
  const P = (v) => 14 + v * 23.5;
  const draw = () => {
    const w = [Number($('a').value), Number($('b').value)], r = errors(w), hat = guessOf(w);
    $('aV').textContent = fix(w[0], 1); $('bV').textContent = fix(w[1], 1);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 196" role="img" aria-label="${tr`两单外卖，猜的价钱和真的价钱`}">${X.map((x, i) => {
      const y = 48 + i * 98, m = w[0] * x[0];
      return `<text class="big" x="14" y="${y - 30}">${tr`第 ${i + 1} 单：${x[0]} 斤，${x[1]} 公里`}</text>
        ${seg('b bar', [P(0), y], [P(m), y])}${seg('o bar', [P(m), y], [P(hat[i]), y])}${word('n', Math.min(P(hat[i]) + 6, 262), y - 9, 'start', tr`猜 ${short(hat[i], 1)} 元`)}
        ${seg('y bar', [P(0), y + 15], [P(Y[i]), y + 15])}${word('y', P(Y[i]) + 8, y + 19, 'start', tr`真的 ${Y[i]} 元`)}
        <path class="guide" d="M${P(Y[i])} ${y - 6}V${y + 34}M${P(hat[i]).toFixed(1)} ${y - 6}V${y + 34}"/>${seg('p', [P(Y[i]), y + 32], [P(hat[i]), y + 32])}${P(hat[i]) > 236 ? word('p', P(Y[i]) - 8, y + 36, 'end', tr`误差 ${signed(r[i], 1)}`) : word('p', P(Math.max(Y[i], hat[i])) + 8, y + 36, 'start', tr`误差 ${signed(r[i], 1)}`)}`;
    }).join('')}</svg>`;
    $('val').innerHTML = `${tr`误差的平方，取平均`} <b>${fix(loss(w))}</b>`;
    $('note').textContent = loss(w) < 1e-9 ? tr`两单都猜准了：每斤 0.6 元，每公里 2.2 元。` : loss(w) < 0.3 ? tr`很接近了。` : tr`动一个权重，两单的误差都跟着变。`;
  };
  for (const k of ['a', 'b']) $(k).addEventListener('input', draw);
  draw();
}

// ---------- 一单、一个权重：w → r → L，两段斜率相乘 ----------
function pass(root, eqEl) {
  const a = axes({ w: 320, h: 190, x: [0, 3], y: [-5, 6], l: 12, r: 176, t: 22, b: 22 }), b = axes({ w: 320, h: 190, x: [-5, 6], y: [-3, 27], l: 184, r: 6, t: 22, b: 22 });
  const $ = setup(root, `<small class="cap">${tr`只看第 2 单：${ONE.x} 斤，${ONE.y} 元`}</small><div id="top"></div>${range('w', [0, 3, 0.1], 2, tr`权重 w`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const draw = () => {
    const w = Number($('w').value), v = one(w), key = { err2: 'err', feat2: 'feat' }[lit] ?? lit;
    $('wV').textContent = fix(w, 1);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 190" role="img" aria-label="${tr`左图是误差随权重变化，右图是损失随误差变化`}">
      <path class="axis" d="M12 22V168M12 ${a.Y(0)}H144M184 168H314M${b.X(0)} 22V168"/><text x="18" y="16">↑ r</text><text x="144" y="${a.Y(0) + 14}" text-anchor="end">w →</text><text x="${b.X(0) + 6}" y="16">↑ L</text><text x="314" y="182" text-anchor="end">r →</text>
      <g class="${on(key, 'feat', 'all')}"><path class="b" d="${a.path((x) => x * ONE.x - ONE.y, 1, 0, 3)}"/>${word('b', a.X(2.05), a.Y(-3.4), 'start', tr`斜率 ${ONE.x}`)}</g>
      <g class="${on(key, 'err', 'all')}"><path class="curve" d="${b.path((r) => r * r, 60, -5, 5.1)}"/>${tangentAt('p', b, v.r, v.L, v.dLdr)}${word('p', b.X(v.r > 0 ? -4.8 : 1.9), b.Y(1.5), 'start', tr`斜率 ${short(v.dLdr, 1)}`)}</g>
      <path class="guide" d="M${a.X(w)} ${a.Y(0)}V${a.Y(v.r)}M${b.X(v.r)} 168V${b.Y(v.L)}"/>${dot('fn', [a.X(w), a.Y(v.r)])}${dot('fn', [b.X(v.r), b.Y(v.L)])}</svg>`;
    for (const [n, x] of [['all', v.dLdw], ['err', v.dLdr], ['feat', v.drdw], ['err2', v.dLdr], ['feat2', v.drdw]]) eq.set(n, short(x, 1));
    $('note').textContent = key === 'feat' ? tr`蓝：w 每动 1，误差动 ${ONE.x}，正好是斤数。` : key === 'err' ? tr`粉：误差每动 1，损失动 2r。误差越大，这一段越陡。` : Math.abs(v.r) < 0.11 ? tr`误差几乎是 0，右边是平的，乘出来也是 0。` : tr`w 先推动误差，误差再推动损失。两段斜率乘起来：${short(v.dLdr, 1)} × ${ONE.x} = ${short(v.dLdw, 1)}。`;
  };
  const eq = formula(eqEl, ['all green', 'err pink', 'feat blue', 'err2 pink', 'feat2 blue'], (name) => { lit = name; draw(); }, { opens: [tr`代进去`] });
  $('w').addEventListener('input', draw);
  draw();
}

// ---------- 很多单：一个权重通往每一单的误差，每条路都要算 ----------
const SETS = [[2, 1], [1, 1], [0, 0], BEST];
function routes(root, eqEl) {
  const $ = setup(root, `<div class="tabs" id="tabs"></div><div id="top"></div><p class="ask small tight" id="sum" aria-live="polite"></p><div class="acts"><button class="btn" id="new" type="button">${tr`换一组 w`}</button></div><p class="note tall" id="note"></p>`, 'mid');
  const WX = 22, RX = 168, LX = 298, YS = [50, 140];
  let j = 0, n = 0, lit = '';
  const draw = () => {
    const w = SETS[n], r = errors(w), way = paths(w, j), sum = grad(w)[j];
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 190" role="img" aria-label="${tr`从权重出发，经过每一单的误差，走到损失`}">
      ${[0, 1].filter((k) => k !== j).flatMap((k) => YS.map((y) => seg('faint', [WX + 12, YS[k]], [RX - 14, y]))).join('')}
      <g class="${on(lit, 'feat', 'sum', 'grad')}">${YS.map((y, i) => seg('b', [WX + 12, YS[j]], [RX - 14, y]) + word('b', WX + 12 + (RX - WX - 26) * 0.66, YS[j] + (y - YS[j]) * 0.66 - 8, 'middle', String(X[i][j]))).join('')}</g>
      <g class="${on(lit, 'err', 'sum', 'grad')}">${YS.map((y, i) => seg('p', [RX + 14, y], [LX - 12, 95]) + word('p', (RX + LX) / 2 + 6, (y + 95) / 2 + (i ? 20 : -12), 'middle', short(r[i], 1))).join('')}</g>
      ${YS.map((y, k) => `<circle class="node${k === j ? ' pickd' : ''}" cx="${WX}" cy="${y}" r="14"/><text class="nd" x="${WX}" y="${y + 4}" text-anchor="middle">w${SUB[k]}</text><circle class="node" cx="${RX}" cy="${y}" r="14"/><text class="nd" x="${RX}" y="${y + 4}" text-anchor="middle">r${SUB[k]}</text>`).join('')}
      <circle class="node" cx="${LX}" cy="95" r="14"/><text class="nd" x="${LX}" y="99" text-anchor="middle">L</text>
      <text x="${WX - 14}" y="184">w = (${w.map((v) => short(v, 1)).join(', ')})</text><text x="${RX}" y="184" text-anchor="middle">${tr`一单一个误差`}</text></svg>`;
    $('sum').innerHTML = `${tr`2/${N}`} × ( ${r.map((v, i) => `<i class="pk">${short(v, 1)}</i> × <i class="bl">${X[i][j]}</i>`).join(' + ')} ) = <b>${short(sum, 1)}</b>`;
    eq.set('grad', short(sum, 1)); eq.set('two', short(2 / N));
    $('note').textContent = r.every((v) => Math.abs(v) < 1e-9) ? tr`两单都猜准了，误差全是 0，梯度也是 0，w 不用动了。` : r.some((v) => Math.abs(v) < 1e-9) ? tr`第 ${r.findIndex((v) => Math.abs(v) < 1e-9) + 1} 单猜准了，误差是 0，这条路不出力。` : tr`第 1 单这条路是 ${short(way[0], 1)}，第 2 单这条路是 ${short(way[1], 1)}。` + (sum > 0 ? tr`加起来是正的，w${SUB[j]} 该调小。` : tr`加起来是负的，w${SUB[j]} 该调大。`);
    press(tabs, j);
  };
  const tabs = [0, 1].map((k) => make('btn', tr`看 w${SUB[k]}`, () => { j = k; draw(); }));
  $('tabs').append(...tabs);
  $('new').addEventListener('click', () => { n = (n + 1) % SETS.length; draw(); });
  const eq = formula(eqEl, ['grad green', 'two', 'sum', 'err pink', 'feat blue'], (name) => { lit = name; draw(); });
  draw();
}

// ---------- 一列点乘误差；把 X 转过来，列就成了行 ----------
function turn(root, eqEl) {
  const w = [2, 1], r = errors(w), g = grad(w), S = 46, G = 52, x0 = 22, y0 = 40, rx = 176, gx = 262;
  const cell = (cls, x, y, t, id = '') => `<g class="cl ${cls}" ${id} style="transform:translate(${x}px,${y}px)"><rect width="${S}" height="${S}" rx="5"/><text x="${S / 2}" y="${S / 2 + 5}" text-anchor="middle">${t}</text></g>`;
  const $ = setup(root, `<div id="top"><svg class="pl fine grids" viewBox="0 0 320 178" role="img" aria-label="${tr`X 的一列，和误差那一列，对着乘再加起来`}"><rect class="frame" id="frame" rx="8"/><rect class="frame pk" x="${rx - 5}" y="${y0 - 5}" width="${S + 10}" height="${G + S + 10}" rx="8"/>
    ${X.flatMap((row, i) => row.map((v, k) => cell(k ? 'co' : 'cb', 0, 0, v, `data-i="${i}" data-j="${k}"`))).join('')}${r.map((v, i) => cell('cp', rx, y0 + i * G, short(v, 1))).join('')}${g.map((v, k) => cell('cg', gx, y0 + k * G, short(v, 1), `data-g="${k}" role="button" tabindex="0" aria-label="${tr`梯度第 ${k + 1} 格`}"`)).join('')}
    <text id="xn" x="${x0}" y="24"></text><text x="${rx}" y="24">r (n,)</text><text x="${gx}" y="24">∇L (d,)</text><text class="op" x="${gx - 20}" y="${y0 + G + 2}" text-anchor="middle">=</text><text class="op" id="at" x="${rx - 25}" y="${y0 + G + 2}" text-anchor="middle"></text></svg></div>
    <p class="ask small" id="sum" aria-live="polite"></p><div class="acts"><button class="act" id="flip" type="button"></button></div><p class="note tall" id="note"></p>`, 'mid');
  let j = 0, flipped = false, lit = '';
  const xs = [...root.querySelectorAll('[data-i]')], gs = [...root.querySelectorAll('[data-g]')], frame = $('frame');
  const draw = () => {
    xs.forEach((e) => { const i = Number(e.dataset.i), k = Number(e.dataset.j); e.style.transform = `translate(${x0 + (flipped ? i : k) * G}px,${y0 + (flipped ? k : i) * G}px)`; e.classList.toggle('dimmed', k !== j || Boolean(lit && lit !== 'xt')); });
    gs.forEach((e, k) => { e.classList.toggle('dimmed', k !== j || Boolean(lit && lit !== 'grad')); });
    const box = flipped ? [x0 - 5, y0 + j * G - 5, G + S + 10, S + 10] : [x0 + j * G - 5, y0 - 5, S + 10, G + S + 10];
    ['x', 'y', 'width', 'height'].forEach((k, n) => { frame.style[k] = `${box[n]}px`; });
    frame.setAttribute('class', `frame ${j ? 'or' : 'bl'}`);
    $('xn').textContent = flipped ? 'Xᵀ (d, n)' : 'X (n, d)';
    $('at').textContent = flipped ? '@' : '·';
    $('sum').innerHTML = `${columnOf(j).map((v, i) => `<i class="${j ? 'or' : 'bl'}">${v}</i> × <i class="pk">${short(r[i], 1)}</i>`).join(' + ')} = <b>${short(g[j] * (N / 2), 1)}</b>`;
    $('flip').textContent = flipped ? tr`转回去` : tr`把列转成行`;
    $('note').textContent = flipped ? tr`列躺成了行，@ 正好拿它去碰 r。这就是 Xᵀ r。` : tr`点一格梯度，看它用到了什么：X 的第 ${j + 1} 列，和整个 r。`;
    eq.set('two', short(2 / N));
  };
  gs.forEach((e, k) => { const go = () => { j = k; draw(); }; e.addEventListener('click', go); e.addEventListener('keydown', (v) => { if (v.key === 'Enter' || v.key === ' ') { v.preventDefault(); go(); } }); });
  $('flip').addEventListener('click', () => { flipped = !flipped; draw(); });
  const eq = formula(eqEl, ['grad green', 'two', 'xt blue', 'r pink'], (name) => { lit = name === 'two' ? '' : name; if (name === 'xt') flipped = true; draw(); });
  draw();
}

const quiz = choose([
  { ask: '2 单，3 个特征，误差是 [1, 1]。梯度是多少？', code: 'X = [[1, 0, 2],\n     [0, 1, 1]]\nr = [1, 1]', options: ['[1, 1, 3]', '[3, 2]', '[2, 2]'], right: 0, why: '三个权重，梯度就有三格。每一格是 X 的一列点乘 r：1、1、3，再乘 2/n = 1。[3, 2] 是按行加的，走错了方向。' },
  { ask: 'X 是 (8, 3)，y 是 (8,)。误差 r 和梯度各是什么 shape？', options: ['(8,) 和 (3,)', '(3,) 和 (8,)', '都是 (8, 3)'], right: 0, why: '一单一个误差，8 个；一个权重一个偏导数，3 个。梯度总是和 w 一样大。' },
  { ask: '为什么是 Xᵀ，不是 X？', options: ['不转的话 shape 对不上', '每一格梯度，要拿 X 的一列去碰误差', '写成这样比较整齐'], right: 1, why: '@ 只会拿左边的一行去碰。要用列，就得先把列转成行。shape 对得上只能说明没写反，不是原因。' }
]);

export const mounts = { guess, pass, routes, turn, quiz };
