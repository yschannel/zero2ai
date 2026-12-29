// 3.1 梯度的 demo。在页面里写 <Demo name="gradient/nudge" />。
import { make, setup } from '../shelf/dom.js';
import { svg } from '../pixel/math.js';
import { H, W as WIDE } from '../nearest/math.js';
import { CELLS, KNOWN, KNOWN_Y, axes, cloneModel, fix, gradOf, stepDown } from '../plot/math.js';
import { biggest, canvasPic, choose, paint, plot, press, range, still, surface, ticker } from '../plot/dom.js';
import { formula } from '../plot/formula.js';
import { G0, HILL_RATE, HILL_STARTS, NAMES, NEW6, RATE, SLICE_STARTS, SLICE_STEP, SPOT, START, TRUTH, hill, hillGrad, report, slice, slopeAlong, strideAt } from './math.js';
import { tr } from '../i18n/index.js';

const picture = (flat) => svg(Array.from({ length: H }, (_, r) => flat.slice(r * WIDE, (r + 1) * WIDE)));

const on = (lit, ...names) => (lit && !names.includes(lit) ? ' off' : '');
const line = (cls, p, q) => `<path class="${cls}" d="M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}"/>`;

// ---------- 开头：曲线看不见，只能动一动 w ----------
function nudge(root) {
  const v = axes({ w: 300, h: 200, x: [-2.4, 1.6], y: [0.2, 2.2], l: 12, r: 10, t: 12, b: 24 });
  const $ = setup(root, `<div id="top"></div><div class="acts"><button class="act" id="less" type="button">${tr`← w 调小`}</button><button class="act" id="more" type="button">${tr`w 调大 →`}</button><button class="btn" id="new" type="button">${tr`换个起点`}</button></div><div class="trio" id="trio"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let n = 0, at = SLICE_STARTS[0], seen = [at], last = null;
  const low = () => [at - SLICE_STEP, at + SLICE_STEP].every((w) => seen.some((s) => Math.abs(s - w) < 1e-6) && slice(w) > slice(at));
  const draw = () => {
    const found = low(), known = [...seen].sort((p, q) => p - q);
    $('top').innerHTML = plot(v, { x: 'w →', y: '↑ L', label: tr`损失随 w 变化，只看得见试过的地方` }, `<path class="${found ? 'line' : 'faint'}" d="${found ? v.path(slice) : v.path(slice, 40, known[0], known.at(-1) + 1e-6)}"/>${known.map((w) => `<circle class="dot dim2" cx="${v.X(w)}" cy="${v.Y(slice(w))}" r="4"/>`).join('')}<circle class="ball" cx="${v.X(at)}" cy="${v.Y(slice(at))}" r="8"/>`);
    const dL = last === null ? null : slice(at) - slice(last), dw = last === null ? null : at - last;
    $('trio').innerHTML = [[tr`w 变了`, dw, 1], [tr`L 变了`, dL, 2], [tr`两者的比`, dL === null ? null : dL / dw, 2]].map(([s, x, d]) => `<div><small>${s}</small><code>${x === null ? '?' : (x > 0 ? '+' : '') + fix(x, d)}</code></div>`).join('');
    $('note').textContent = found ? tr`往哪边走都涨：这里就是最低点。` : last === null ? tr`该调大还是调小？不试一下，谁也不知道。` : dL < 0 ? tr`L 变小了，方向对。` : tr`L 变大了，方向反了。`;
    $('less').disabled = at - SLICE_STEP < -2.3;
    $('more').disabled = at + SLICE_STEP > 1.5;
  };
  const go = (d) => { last = at; at = Number((at + d * SLICE_STEP).toFixed(4)); if (!seen.includes(at)) seen.push(at); draw(); };
  $('less').addEventListener('click', () => go(-1));
  $('more').addEventListener('click', () => go(1));
  $('new').addEventListener('click', () => { n = (n + 1) % SLICE_STARTS.length; at = SLICE_STARTS[n]; seen = [at]; last = null; draw(); });
  draw();
}

/** 从 (x, y) 画一支箭头，走 (dx, dy) 个像素 */
const ray = (cls, x, y, dx, dy, tip = 7) => { const L = Math.hypot(dx, dy); if (L < 3) return ''; const t = Math.atan2(dy, dx), q = [x + dx, y + dy], w = (d) => `${(q[0] - tip * Math.cos(t + d)).toFixed(1)} ${(q[1] - tip * Math.sin(t + d)).toFixed(1)}`; return `<path class="${cls}" d="M${x.toFixed(1)} ${y.toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}M${w(0.5)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}L${w(-0.5)}"/>`; };
const VALLEY = { f: hill, box: [[-2.4, 2.4], [-2.4, 2.4]], top: 2.9, names: ['w₀', 'w₁'], turn: 0.4, tilt: 0.9, flip: true };

// ---------- 两个偏导数，合成一支箭头：山谷里看深浅，罗盘里看箭头 ----------
const BLUE = '#7FC4FF';
function legs(root, eqEl) {
  const row = (id, name, v) => range(id, [-1.6, 1.6, 0.05], v, name);
  const $ = setup(root, `<canvas class="hill" id="hill" role="img" aria-label="${tr`损失画成的山谷，越高损失越大。白线是只动 w₀ 的路，蓝线是只动 w₁ 的路`}"></canvas>
    <div class="pair"><svg class="pl compass" viewBox="0 0 130 130" role="img" aria-label="${tr`白箭头和蓝箭头是两个偏导数，合起来是黄色的梯度`}"><path class="cross" d="M6 65H124M65 6V124"/><text x="124" y="60" text-anchor="end">w₀</text><text x="70" y="14">w₁</text><g id="in"></g></svg><div>${row('a', 'w₀', SPOT[0])}${row('b', 'w₁', SPOT[1])}</div></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const s = surface($('hill'), VALLEY);
  const S = 42; // 罗盘上，斜率 1 画多长
  let lit = '', k = 0, joined = false;
  const draw = () => {
    const at = [Number($('a').value), Number($('b').value)], g = hillGrad(...at), size = Math.hypot(...g), dx = g[0] * S, dy = -g[1] * S;
    const show = (axis) => (!lit || lit.startsWith(axis ? 'dy' : 'dx') ? 1 - 0.45 * k * !lit : 0.18);
    s.draw({ ball: at, cuts: [{ dir: [1, 0], alpha: show(0) }, { dir: [0, 1], alpha: show(1), color: BLUE }], arrows: k > 0.05 && size > 0.08 && (!lit || lit === 'grad') ? [{ from: at, to: at.map((v, i) => v + g[i] * 0.7), color: '#F6D97A', alpha: k }] : [] });
    $('in').innerHTML = `${ray(`w0${on(lit, 'dx', 'dx2')}`, 65, 65, dx, 0)}${ray(`w1${on(lit, 'dy', 'dy2')}`, 65 + dx * k, 65, 0, dy)}${k > 0.05 ? `<g opacity="${k}">${ray(`sum${on(lit, 'grad')}`, 65, 65, dx, dy)}</g>` : ''}<circle class="ball" cx="65" cy="65" r="4.5"/>`;
    at.forEach((v, i) => { $(i ? 'bV' : 'aV').textContent = fix(v); });
    for (const name of ['dx', 'dx2']) eq.set(name, fix(g[0]));
    for (const name of ['dy', 'dy2']) eq.set(name, fix(g[1]));
    $('note').textContent = lit.startsWith('dx') ? tr`白线：只动 w₀，w₁ 不动。` : lit.startsWith('dy') ? tr`蓝线：只动 w₁，w₀ 不动。` : size < 0.08 ? tr`到坑底了，两个斜率都是 0，箭头也就没了。` : joined ? tr`两支首尾相接，就是黄色的这一支。球挪到哪，它就跟着变。` : tr`拖 w₀，球沿白线走；拖 w₁，球沿蓝线走。箭头指着上坡，越陡越长。`;
  };
  const t = ticker((dt) => { k = Math.min(1, k + dt / 700); draw(); return k < 1; });
  const eq = formula(eqEl, ['dx', 'dy blue', 'grad gold', 'dx2', 'dy2 blue'], (name) => { lit = name; draw(); }, { opens: [tr`合起来`], onOpen: () => { joined = true; if (still()) { k = 1; draw(); } else t.start(); } });
  for (const id of ['a', 'b']) $(id).addEventListener('input', draw);
  draw();
  return () => { t.stop(); s.stop(); };
}

// ---------- 方向导数：朝任意方向走，把山谷切开，看脚下的斜率 ----------
const DEG = Math.PI / 180;
function heading(root) {
  const v = axes({ w: 300, h: 130, x: [-1.9, 1.9], y: [0, 2.9], l: 8, r: 8, t: 8, b: 8 }), at = SPOT, size = Math.hypot(...hillGrad(...at));
  const $ = setup(root, `<canvas class="hill" id="hill" role="img" aria-label="${tr`损失画成的山谷，白线是朝选定的方向切开的地方`}"></canvas>${range('t', [0, 360, 5], 20, tr`朝哪个方向走`)}
    <div class="tabs wrap" id="tabs"></div><div id="top"></div><div class="trio" id="trio"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const s = surface($('hill'), VALLEY);
  let most = -Infinity, least = Infinity;
  const draw = () => {
    const deg = Number($('t').value), t = deg * DEG, u = [Math.cos(t), Math.sin(t)], slope = slopeAlong(at, t), now = hill(...at), cut = (d) => hill(at[0] + d * u[0], at[1] + d * u[1]);
    const fits = (d) => Math.abs(at[0] + d * u[0]) <= 2.4 && Math.abs(at[1] + d * u[1]) <= 2.4 && cut(d) < 2.9, end = (step) => { let d = 0; while (Math.abs(d) < 1.88 && fits(d + step)) d += step; return d; }; // 只画山谷里的那一段
    most = Math.max(most, slope);
    least = Math.min(least, slope);
    s.draw({ ball: at, cuts: [{ dir: u, alpha: 0.75 }], arrows: [{ from: at, to: at.map((x, i) => x + 0.8 * u[i]) }] });
    $('tV').textContent = `${deg}°`;
    $('top').innerHTML = `<svg class="pl" viewBox="0 0 300 130" role="img" aria-label="${tr`沿这个方向切出来的曲线，黄线是脚下的斜率`}"><path class="line" d="${v.path(cut, 60, end(-0.02), end(0.02))}"/><path class="soft2" d="M${v.X(-0.75)} ${v.Y(now - 0.75 * slope)}L${v.X(0.75)} ${v.Y(now + 0.75 * slope)}"/><circle class="ball" cx="${v.X(0)}" cy="${v.Y(now)}" r="7"/><text x="292" y="124" text-anchor="end">${tr`往前走 →`}</text></svg>`;
    $('trio').innerHTML = [[tr`方向导数`, slope], [tr`试过的最大`, most], [tr`试过的最小`, least]].map(([n, x]) => `<div><small>${n}</small><code>${x > 0 ? '+' : ''}${fix(x)}</code></div>`).join('');
    $('note').textContent = deg === 0 || deg === 360 ? tr`正好只动 w₀，量出来的就是 ∂L/∂w₀。` : deg === 90 ? tr`正好只动 w₁，量出来的就是 ∂L/∂w₁。` : slope > size * 0.99 ? tr`最陡的上坡，就在这附近。` : slope < -size * 0.99 ? tr`最陡的下坡，就在这附近。` : Math.abs(slope) < 0.07 ? tr`几乎是横着走，不上也不下。` : slope > 0 ? tr`在上坡。转一转，找出最陡的方向。` : tr`在下坡。转一转，找出最陡的方向。`;
    press(tabs, [0, 90].indexOf(deg));
  };
  const tabs = [[0, tr`只动 w₀`], [90, tr`只动 w₁`]].map(([d, n]) => make('btn', n, () => { $('t').value = d; draw(); }));
  $('tabs').append(...tabs);
  $('t').addEventListener('input', draw);
  draw();
  return () => s.stop();
}

// ---------- 每个方向留下一根线，最长的那根就是梯度 ----------
function rose(root, eqEl) {
  const at = SPOT, g = hillGrad(...at), size = Math.hypot(...g), base = Math.atan2(g[1], g[0]), S = 100, O = 150, DIAL = 134, STEP = 5; // S 是方向导数为 1 画多长，DIAL 是外圈，u 在上面转
  const $ = setup(root, `<svg class="pl compass big" viewBox="0 0 300 300" role="img" aria-label="${tr`每个方向一根线，长短是方向导数的大小。最长的一根和梯度重合`}"><path class="cross" d="M12 150H288M150 12V288"/><circle class="rim" cx="150" cy="150" r="${DIAL}"/><text x="288" y="144" text-anchor="end">w₀</text><text x="156" y="20">w₁</text><g id="in"></g></svg>
    <div class="acts"><button class="act" id="go" type="button">${tr`转一圈`}</button></div>${range('t', [0, 360, STEP], 100, tr`u 朝哪边`)}<div class="tabs wrap" id="tabs" hidden></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const seen = new Set();
  let lit = '', open = 0, deg = 100, left = 0;
  const wrap = (d) => ((d + 540) % 360) - 180;
  const draw = () => {
    const t = deg * DEG, phi = wrap(deg - base / DEG), slope = slopeAlong(at, t), [ux, uy] = [DIAL * Math.cos(t), -DIAL * Math.sin(t)], reach = Math.abs(slope) * S, side = phi >= 0 ? 1 : -1;
    seen.add(Math.round(deg / STEP) * STEP % 360);
    const petals = [...seen].map((d) => { const D = slopeAlong(at, d * DEG), L = Math.abs(D) * S; return `<path class="${D > 0 ? 'rise' : 'fall'}" d="M${O} ${O}l${(L * Math.cos(d * DEG)).toFixed(1)} ${(-L * Math.sin(d * DEG)).toFixed(1)}"/>`; }).join('');
    const r = 30, turn = `M${(O + r * Math.cos(base)).toFixed(1)} ${(O - r * Math.sin(base)).toFixed(1)}A${r} ${r} 0 0 ${phi > 0 ? 0 : 1} ${(O + r * Math.cos(t)).toFixed(1)} ${(O - r * Math.sin(t)).toFixed(1)}`;
    $('in').innerHTML = `<g class="${lit && lit !== 'slope' ? 'off' : ''}">${petals}</g>${open ? `<g class="${on(lit, 'dot', 'len', 'cos')}">${ray('sum', O, O, g[0] * S, -g[1] * S)}</g>` : ''}${lit === 'p0' ? line('part', [O, O], [O + ux, O]) : ''}${lit === 'p1' ? line('part', [O + ux, O], [O + ux, O + uy]) : ''}${open > 1 ? `<path class="turn${on(lit, 'cos')}" d="${turn}"/>` : ''}<g class="${on(lit, 'dot', 'cos', 'p0', 'p1')}"><path class="aim" d="M${O} ${O}L${O + ux} ${O + uy}"/><circle class="tip" cx="${O + ux}" cy="${O + uy}" r="4"/><text class="who" x="${O + ux + 15 * Math.sin(t)}" y="${O + uy + 15 * Math.cos(t) + 4}" text-anchor="middle">u</text></g><g class="${on(lit, 'slope', 'dot')}">${ray('rate', O, O, reach * Math.cos(t), -reach * Math.sin(t), 11)}<text class="much" x="${O + Math.cos(t) * reach * 0.6 - side * Math.sin(t) * 27}" y="${O - Math.sin(t) * reach * 0.6 - side * Math.cos(t) * 20 + 5}" text-anchor="middle">${fix(slope)}</text></g><circle class="ball" cx="${O}" cy="${O}" r="6"/>`;
    $('t').value = deg;
    $('tV').textContent = open > 1 ? `φ = ${fix(Math.abs(phi), 0)}°` : `${fix(deg, 0)}°`;
    eq.set('slope', fix(slope));
    eq.set('p0', fix(g[0] * Math.cos(t)));
    eq.set('p1', fix(g[1] * Math.sin(t)));
    eq.set('dot', fix(slope));
    eq.set('len', fix(size));
    eq.set('cos', fix(Math.cos(phi * DEG)));
    const off = Math.abs(phi), full = seen.size >= 360 / STEP;
    $('note').textContent = lit === 'p0' ? tr`u 里往右的那一段，乘上往右的斜率。` : lit === 'p1' ? tr`u 里往上的那一段，乘上往上的斜率。` : left > 0 || (!full && !open) ? tr`白箭头是方向导数，长短是它的大小。每个方向留下一根线：黄的在增长，紫的在下降。` : !open ? tr`一圈转完，最长的黄线只有一根。它是谁？看公式的下一步。` : off < 3 ? tr`同向：方向导数最大，正好等于梯度的长度。` : Math.abs(off - 90) < 3 ? tr`垂直：方向导数是 0，不增也不减。` : off > 177 ? tr`反向：方向导数最小，下降最快。` : off < 90 ? tr`夹角越小，越接近最大。` : tr`夹角超过 90°，方向导数变成负的，在下降。`;
    press(tabs, [0, 90, 180].findIndex((d) => Math.abs(off - d) < 1));
  };
  const spin = ticker((dt) => { const d = Math.min(left, dt * 0.14); left -= d; deg = (deg + d) % 360; draw(); return left > 0; });
  const tabs = [[0, tr`同向`], [90, tr`垂直`], [180, tr`反向`]].map(([d, n]) => make('btn', n, () => { spin.stop(); left = 0; deg = (base / DEG + d) % 360; draw(); }));
  $('tabs').append(...tabs);
  const eq = formula(eqEl, ['slope', 'p0', 'p1', 'dot', 'len gold', 'cos'], (name) => { lit = name; draw(); }, { opens: [tr`写成点积`, tr`再拆开`], onOpen: (n) => { open = n; $('tabs').hidden = n < 2; draw(); } });
  $('go').addEventListener('click', () => { if (still()) { for (let d = 0; d < 360; d += STEP) seen.add(d); draw(); } else { left = 360; spin.start(); } });
  $('t').addEventListener('input', () => { spin.stop(); left = 0; deg = Number($('t').value); draw(); });
  draw();
  return () => spin.stop();
}

// ---------- 学习率：方向对了，走多远 ----------
const LR = [0, 1.5, 0.05];
function stride(root) {
  const $ = setup(root, `<canvas class="hill" id="hill" role="img" aria-label="${tr`山谷里，球从后壁出发，朝梯度的反方向走一步，黄线是走过的路`}"></canvas>${range('t', LR, 0.2, tr`学习率 lr`)}<div class="trio" id="trio"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const s = surface($('hill'), VALLEY), { size, spot } = strideAt(0), dir = spot(1).map((v, i) => (v - spot(0)[i]) / size);
  const draw = () => {
    const lr = Number($('t').value), { now, after } = strideAt(lr), n = Math.ceil(lr / 0.04);
    $('tV').textContent = lr.toFixed(2);
    s.draw({ ball: spot(lr), trail: Array.from({ length: n + 1 }, (_, k) => spot((lr * k) / (n || 1))), cuts: [{ dir, alpha: 0.4 }] });
    $('trio').innerHTML = [[tr`走的距离`, fix(lr * size)], [tr`原来的损失`, fix(now)], [tr`走一步以后`, fix(after)]].map(([a, b]) => `<div><small>${a}</small><code>${b}</code></div>`).join('');
    $('note').textContent = !lr ? tr`一步没走。` : after > now ? tr`冲过坑底，爬上了对面，损失比原来还大。` : lr > 0.8 ? tr`走过头了，又开始往上爬。` : lr >= 0.55 ? tr`差不多落在最低处。可事先谁也不知道是这里。` : lr <= 0.15 ? tr`步子小，稳稳地降了一点。` : tr`步子大一些，降得更多。`;
  };
  $('t').addEventListener('input', draw);
  draw();
  return () => s.stop();
}

// ---------- 公式的每一部分，在图上各占一段：斜率、距离、乘出来的、误差、真正的变化 ----------
function near(root, eqEl) {
  const v = axes({ w: 320, h: 316, x: [0, 1.95], y: [-1.1, 1.5], l: 22, r: 10, t: 34, b: 74 });
  const $ = setup(root, `<div id="top"></div>${range('t', LR, 0.9, tr`学习率 lr`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const seg = (cls, [x1, y1], [x2, y2]) => `<path class="${cls}" d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}"/>`;
  const draw = () => {
    const lr = Number($('t').value), { now, after, size, along } = strideAt(lr), far = lr * size, guess = now - lr * size ** 2, off = after - guess;
    const [X0, X, Yn, Yg, Ya, floor] = [v.X(0), v.X(far), v.Y(now), v.Y(guess), v.Y(after), v.Y(-1.1)], d = X > 215 ? -1 : 1, side = d > 0 ? 'start' : 'end', other = d > 0 ? 'end' : 'start';
    const word = (cls, x, y, anchor, text) => `<text class="lab ${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}">${text}</text>`;
    $('tV').textContent = lr.toFixed(2);
    $('top').innerHTML = `<svg class="pl parts" viewBox="0 0 320 316" role="img" aria-label="${tr`横着的蓝线是走的距离，黄线是脚下的斜率，橙线是斜率乘距离，粉线是误差，绿线是损失真正的变化`}">
      <rect class="void" x="${X0}" y="${v.Y(0)}" width="${v.X(1.95) - X0}" height="${floor - v.Y(0)}"/><text x="${X0 + 6}" y="${floor - 8}">${tr`损失不可能是负的`}</text><text x="${X0 - 6}" y="${v.Y(0) + 4}" text-anchor="end">0</text>
      <path class="axis" d="M${X0} 20V${floor}H${v.X(1.95)}"/><text x="${X0 + 6}" y="16">↑ L</text>
      <path class="curve${on(lit, 'real', 'err')}" d="${v.path((t) => along(t / size), 60, 0, 1.8)}"/>
      ${seg(`tangent${on(lit, 'slope', 'pred')}`, [X0, Yn], [v.X(Math.min(1.95, (now + 1.1) / size)), v.Y(Math.max(-1.1, now - 1.95 * size))])}
      <g class="${on(lit, 'dist', 'pred')}">${far ? `${seg('dist', [X0, Yn], [X, Yn])}${seg('dist', [X, Yn - 6], [X, Yn + 6])}` : ''}${far > 0.5 ? word('dist', (X0 + X) / 2, Yn - 9, 'middle', tr`距离 ${fix(far)}`) : ''}</g>
      <g class="${on(lit, 'pred')}">${seg('pred', [X, Yn], [X, Yg])}${X - X0 > 100 ? word('pred', X - d * 7, Yn + (Yg - Yn) * (d > 0 ? 0.3 : 0.85) + 4, other, fix(guess - now)) : ''}</g>
      <g class="${on(lit, 'err')}">${seg('err', [X + d * 8, Yg], [X + d * 8, Ya])}${Math.abs(Ya - Yg) > 14 ? word('err', X + d * 15, (Yg + Ya) / 2 + 4, side, `+${fix(off)}`) : ''}</g>
      <g class="${on(lit, 'real')}">${seg('real', [X + d * 8, Yn], [X + d * 8, Ya])}${Math.abs(Ya - Yn) > 14 ? word('real', X + d * 15, after > now ? Ya - 8 : (Yn + Ya) / 2 + 4, side, tr`ΔL ${`${after > now ? '+' : ''}${fix(after - now)}`}`) : ''}</g>
      <circle class="start" cx="${X0}" cy="${Yn}" r="6"/><circle class="end${on(lit, 'real', 'err')}" cx="${X + d * 8}" cy="${Ya}" r="5"/>
      <path class="guide" d="M${X} ${floor}V${floor + 58}"/>
      <g class="${on(lit, 'dist', 'slope')}">${seg('ruler', [X0, floor + 22], [X0 + size * (v.X(1) - X0), floor + 22])}<text x="${X0 + size * (v.X(1) - X0) + 8}" y="${floor + 26}" class="lab">${tr`梯度的长度 ${fix(size)}`}</text></g>
      <g class="${on(lit, 'dist')}">${far ? seg('dist', [X0, floor + 48], [X, floor + 48]) : ''}<text class="lab dist" x="${X > 178 ? X0 + 6 : X + 8}" y="${floor + (X > 178 ? 66 : 52)}">${tr`乘上 lr，就是距离 ${fix(far)}`}</text></g></svg>`;
    eq.set('real', fix(after - now));
    eq.set('slope', fix(-size));
    eq.set('dist', fix(far));
    eq.set('pred', fix(guess - now));
    for (const n of ['err', 'err2']) eq.set(n, fix(off));
    $('note').textContent = lit === 'real' ? tr`绿：损失真正变了多少。` : lit === 'slope' ? tr`黄：每走 1，下降 ${fix(size)}。假设它一路不变。` : lit === 'dist' ? tr`蓝：${lr.toFixed(2)} × ${fix(size)} = ${fix(far)}，横着走了这么远。` : lit === 'pred' ? tr`橙：沿黄线走到头，降了多少。` : !lr ? tr`一步没走。` : guess < 0 && !lit ? tr`橙线冲到了 0 以下，粉色的误差又把它拉回来：损失还是 ${fix(after)}。` : tr`误差 ÷ 距离 = ${fix(off / far)}。步子越小，它越接近 0。`;
  };
  const eq = formula(eqEl, ['real green', 'slope gold', 'dist blue', 'err pink', 'pred orange', 'err2 pink'], (name) => { lit = name === 'err2' ? 'err' : name; draw(); }, { opens: [tr`把 d 代进去`] });
  $('t').addEventListener('input', draw);
  draw();
}

// ---------- 损失对 W 的梯度，画成三张图 ----------
function map(root) {
  const $ = setup(root, `<div class="acts"><button class="act" id="go" type="button">${tr`求出全部偏导数`}</button><button class="btn" id="flip" type="button" aria-pressed="false">${tr`看 −∇L`}</button></div>
    <div class="three">${NAMES.map((n, j) => `<figure>${canvasPic(`c${j}`)}<figcaption>${tr`${tr(n)}那一层`}</figcaption></figure>`).join('')}</div>
    <p class="keyline"><i class="plus"></i>${tr`正`}<i class="less"></i>${tr`负`}<b id="count"></b></p><p class="note tall" id="note" aria-live="polite"></p>`, 'wide');
  const top = biggest(...G0.W);
  let done = 0, sign = 1;
  const draw = () => {
    G0.W.forEach((g, j) => paint($(`c${j}`), g.map((v, k) => (j * CELLS + k < done ? sign * v : 0)), top));
    $('count').textContent = `${done} / ${3 * CELLS}`;
    $('flip').disabled = done < 3 * CELLS;
    $('flip').setAttribute('aria-pressed', String(sign < 0));
    $('note').textContent = done < 3 * CELLS ? tr`W 有 3 × 528 个权重，一格是一个偏导数 ∂L/∂W[j, k]。` : sign > 0 ? tr`∂L/∂W，和 W 一样是 (3, 528)。紫色是负的：增大这些权重，损失下降。每一层里紫色的，正是它该认的水果。` : tr`−∇L，下降最快的方向：黄色的权重要增大，紫色的要减小。三种水果各自浮了出来。`;
  };
  const t = ticker((dt) => { done = Math.min(3 * CELLS, done + Math.round(dt * 0.6)); draw(); return done < 3 * CELLS; });
  $('go').addEventListener('click', () => { t.stop(); sign = 1; done = still() ? 3 * CELLS : 0; draw(); if (!still()) t.start(); });
  $('flip').addEventListener('click', () => { sign = -sign; draw(); });
  draw();
  return () => t.stop();
}

// ---------- 梯度下降：掉头，再决定走多远 ----------
function descent(root, eqEl) {
  const $ = setup(root, `<canvas class="hill" id="hill" role="img" aria-label="${tr`两个权重和损失组成的山谷，可以拖着转`}"></canvas>
    <div class="acts"><button class="act" id="go" type="button">${tr`走一步`}</button><button class="btn" id="new" type="button">${tr`换个起点`}</button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const s = surface($('hill'), { f: hill, box: [[-2.4, 2.4], [-2.4, 2.4]], top: 2.9, names: ['w₀', 'w₁'], turn: 0.5 });
  // 箭头是 k × ∇L：上坡是 1，掉头是 −1，乘上学习率是 −lr
  const LONG = { grad: 1, minus: -1 };
  let n = 0, trail = [HILL_STARTS[0]], lit = '', k = -HILL_RATE;
  const draw = () => {
    const at = trail.at(-1), g = hillGrad(...at), size = Math.hypot(...g), L = hill(...at), was = trail.at(-2), old = was && [hill(...was), Math.hypot(...hillGrad(...was))];
    const room = Math.min(1, ...at.map((v, i) => (Math.sign(g[i] * k) * 2.3 - v) / (g[i] * k || 1e-9)).filter((v) => v > 0)); // 别画到山谷外面去
    s.draw({ ball: at, trail, arrow: size > 0.06 && Math.abs(k) > 0.05 ? [at, at.map((v, i) => v + g[i] * k * room)] : null });
    eq.set('lr', HILL_RATE);
    $('note').textContent = lit === 'grad' ? tr`先看上坡在哪边。` : lit === 'minus' ? tr`掉个头，就是下坡。` : lit === 'lr' || lit === 'next' ? tr`乘上学习率，才是真正要走的一步。` : lit === 'now' ? tr`黄球在的地方，就是现在的参数。` : size < 0.06 ? (L < 0.9 ? tr`∇L ≈ 0，到了最低点。` : tr`∇L ≈ 0，可这只是局部最小值，旁边还有更低的。`) : old ? tr`第 ${trail.length - 1} 步：预测降 ${(HILL_RATE * old[1] ** 2).toFixed(3)}，实际降了 ${fix(old[0] - L, 3)}。` : tr`白箭头是下一步。点“走一步”，走完重新算梯度，再走下一步。`;
    $('go').disabled = size < 0.06;
  };
  const t = ticker((dt) => { const to = LONG[lit] ?? -HILL_RATE; k = Math.abs(to - k) < 0.02 || still() ? to : k + (to - k) * Math.min(1, dt / 110); draw(); return k !== to; });
  const eq = formula(eqEl, ['next', 'now', 'minus', 'lr tan', 'grad gold'], (name) => { lit = name; t.start(); });
  $('go').addEventListener('click', () => { const at = trail.at(-1), g = hillGrad(...at); trail = [...trail, at.map((v, i) => v - HILL_RATE * g[i])]; draw(); });
  $('new').addEventListener('click', () => { n = (n + 1) % HILL_STARTS.length; trail = [HILL_STARTS[n]]; draw(); });
  draw();
  return () => { t.stop(); s.stop(); };
}

// ---------- 真的走几步：看权重自己长出来 ----------
function grow(root) {
  const $ = setup(root, `<div class="acts"><button class="act" id="one" type="button">${tr`走 1 步`}</button><button class="btn" id="ten" type="button">${tr`走 10 步`}</button><button class="btn" id="zero" type="button">${tr`回到全 0`}</button></div>
    <div class="three">${NAMES.map((n, j) => `<figure>${canvasPic(`c${j}`)}<figcaption>${tr`${tr(n)}的权重`}</figcaption></figure>`).join('')}</div>
    <p class="ask small" id="loss" aria-live="polite"></p><p class="dim">${tr`6 张没见过的新图`}</p><div class="six" id="six"></div><p class="note tall" id="note"></p>`, 'wide');
  let m = cloneModel(START), n = 0, left = 0;
  const draw = () => {
    const { loss, guess } = report(m), hits = guess.filter((g, i) => g === TRUTH[i]).length;
    m.W.forEach((w, j) => paint($(`c${j}`), w, Math.max(0.0015, biggest(...m.W))));
    $('loss').innerHTML = tr`第 ${n} 步，损失 ${`<b>${loss.toFixed(3)}</b>`}`;
    $('six').innerHTML = NEW6.map((q, i) => `<div class="${n ? (guess[i] === TRUTH[i] ? 'ok' : 'no') : ''}"><div class="still">${picture(q)}</div><small>${n ? tr(NAMES[guess[i]]) : '?'}</small></div>`).join('');
    $('note').textContent = !n ? tr`权重全是 0，三个答案得分一样，等于乱猜。` : hits < 6 ? tr`才走 ${n} 步，新图就认对了 ${hits} 张。` : tr`6 张新图全认对了。W 里的图案，全是由 −∇L 一步步加出来的。`;
  };
  const t = ticker(() => { stepDown(m, gradOf(m, KNOWN, KNOWN_Y), RATE); n++; left--; draw(); return left > 0; });
  const go = (k) => { left = k; t.start(); };
  $('one').addEventListener('click', () => go(1));
  $('ten').addEventListener('click', () => go(10));
  $('zero').addEventListener('click', () => { t.stop(); m = cloneModel(START); n = 0; draw(); });
  draw();
  return () => t.stop();
}

const quiz = choose([
  { ask: '某一点的梯度是 ∇L = (3, −4)。沿哪个单位向量走，L 下降最快？', options: ['(−0.6, 0.8)', '(0.6, −0.8)', '(0.8, 0.6)'], right: 0, why: '下降最快的是 −∇L 的方向。除以长度 5，得到 (−0.6, 0.8)，沿它的斜率是 −5。' },
  { ask: '还是 ∇L = (3, −4)。沿 u = (0.8, 0.6) 走一小步，L 怎么变？', options: ['变大', '变小', '几乎不变'], right: 2, why: '∇L · u = 3 × 0.8 − 4 × 0.6 = 0。u 和梯度垂直，正沿着等高线走。' },
  { ask: 'W 是 (3, 528)，b 是 (3,)。∂L/∂W 和 ∂L/∂b 的 shape 是？', options: ['都是 ()，因为 L 是一个数', '(3, 528) 和 (3,)', '(528, 3) 和 (3,)'], right: 1, why: '每个参数对应一个偏导数，照着参数的样子排，所以 shape 和参数一样。' },
  { ask: '‖∇L‖ = 5，学习率 0.01，走一步梯度下降。按一阶近似，L 大约变多少？', options: ['−0.05', '−0.25', '−5'], right: 1, why: '略去高阶无穷小，ΔL = −lr · ‖∇L‖² = −0.01 × 25 = −0.25。' },
  { ask: '某一点 ∇L = 0，能断定什么？', options: ['L 在这里最小', 'L 在这里等于 0', '只能说 L 在这里的一阶变化是 0'], right: 2, why: '全局最小、局部最小、局部最大、鞍点，梯度都是 0。' }
]);

export const mounts = { nudge, legs, heading, rose, map, stride, near, descent, grow, quiz };
