// 3.1 梯度的 demo。在页面里写 <Demo name="gradient/nudge" />。
import { make, setup } from '../shelf/dom.js';
import { svg } from '../pixel/math.js';
import { H, W as WIDE } from '../nearest/math.js';
import { CELLS, KNOWN, KNOWN_Y, axes, clamp, cloneModel, fix, gradOf, stepDown } from '../plot/math.js';
import { biggest, canvasPic, choose, drag, paint, plot, press, range, still, surface, ticker } from '../plot/dom.js';
import { formula } from '../plot/formula.js';
import { BOTTOM, G0, HILL_RATE, HILL_STARTS, NAMES, NEW6, RATE, SLICE_STARTS, SLICE_STEP, SLOPE_AT, START, TRUTH, contour, hill, hillGrad, report, slice, slopeAlong, strideAt } from './math.js';
import { tr } from '../i18n/index.js';

const picture = (flat) => svg(Array.from({ length: H }, (_, r) => flat.slice(r * WIDE, (r + 1) * WIDE)));

// ---------- 两个参数的地图，就是从正上方看那个山谷：越黑的地方越低 ----------
const R = 2.4, a = axes({ w: 300, h: 300, x: [-R, R], y: [-R, R], l: 6, r: 6, t: 6, b: 6 });
/** 从 at 朝角度 t 画一支长 len 的箭头 */
const arrow = (cls, [x, y], t, len, tip = 9) => { const p = [a.X(x), a.Y(y)], q = [p[0] + len * Math.cos(t), p[1] - len * Math.sin(t)], w = (s) => `${(q[0] - tip * Math.cos(t + s)).toFixed(1)} ${(q[1] + tip * Math.sin(t + s)).toFixed(1)}`; return `<path class="${cls}" d="M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}M${w(0.45)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}L${w(-0.45)}"/>`; };
function heat(n = 72) {
  const c = document.createElement('canvas'), LOW = [16, 18, 24], HIGH = [92, 98, 114];
  c.width = c.height = n;
  const ctx = c.getContext('2d'), img = ctx.createImageData(n, n);
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) {
    const v = clamp((hill(-R + (2 * R * (k + 0.5)) / n, R - (2 * R * (r + 0.5)) / n) - 0.4) / 2.2, 0, 1);
    for (let i = 0; i < 3; i++) img.data[(r * n + k) * 4 + i] = LOW[i] + (HIGH[i] - LOW[i]) * v;
    img.data[(r * n + k) * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}
const land = (label, inside) => `<svg class="pl map heat" viewBox="0 0 300 300" role="img" aria-label="${label}"><image href="${heat()}" width="300" height="300" preserveAspectRatio="none"/>${inside}<g id="in"></g><text x="${a.w - 10}" y="${a.h - 10}" text-anchor="end">w₀ →</text><text x="10" y="18">↑ w₁</text></svg>`;
const on = (lit, ...names) => (lit && !names.includes(lit) ? ' off' : '');
const PX = 84; // 地图上，斜率 1 画多长。箭头、影子和 u 用同一把尺子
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

// ---------- 两个偏导数，合成一支箭头：山谷里看深浅，罗盘里看箭头 ----------
const BLUE = '#7FC4FF';
function legs(root, eqEl) {
  const row = (id, name, v) => range(id, [-1.6, 1.6, 0.05], v, name);
  const $ = setup(root, `<canvas class="hill" id="hill" role="img" aria-label="${tr`损失画成的山谷，越高损失越大。白线是只动 w₀ 的路，蓝线是只动 w₁ 的路`}"></canvas>
    <div class="pair"><svg class="pl compass" viewBox="0 0 130 130" role="img" aria-label="${tr`白箭头和蓝箭头是两个偏导数，合起来是黄色的梯度`}"><path class="cross" d="M6 65H124M65 6V124"/><text x="124" y="60" text-anchor="end">w₀</text><text x="70" y="14">w₁</text><g id="in"></g></svg><div>${row('a', 'w₀', SLOPE_AT[0])}${row('b', 'w₁', SLOPE_AT[1])}</div></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const s = surface($('hill'), { f: hill, box: [[-2.4, 2.4], [-2.4, 2.4]], top: 2.9, names: ['w₀', 'w₁'], turn: 0.4, tilt: 0.9, flip: true });
  const S = 42; // 罗盘上，斜率 1 画多长
  const ray = (cls, x, y, dx, dy) => { const L = Math.hypot(dx, dy); if (L < 3) return ''; const t = Math.atan2(dy, dx), q = [x + dx, y + dy], w = (d) => `${(q[0] - 7 * Math.cos(t + d)).toFixed(1)} ${(q[1] - 7 * Math.sin(t + d)).toFixed(1)}`; return `<path class="${cls}" d="M${x.toFixed(1)} ${y.toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}M${w(0.5)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}L${w(-0.5)}"/>`; };
  let lit = '', k = 0, joined = false;
  const draw = () => {
    const at = [Number($('a').value), Number($('b').value)], g = hillGrad(...at), size = Math.hypot(...g), dx = g[0] * S, dy = -g[1] * S;
    const show = (axis) => (!lit || lit.startsWith(axis ? 'dy' : 'dx') ? 1 - 0.45 * k * !lit : 0.18);
    s.draw({ ball: at, cuts: [{ axis: 0, alpha: show(0) }, { axis: 1, alpha: show(1), color: BLUE }], arrows: k > 0.05 && size > 0.08 && (!lit || lit === 'grad') ? [{ from: at, to: at.map((v, i) => v + g[i] * 0.9), color: '#F6D97A', alpha: k }] : [] });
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

// ---------- 方向导数：箭头落在 u 上的影子 ----------
function shadow(root, eqEl) {
  const DEG = Math.PI / 180, at = SLOPE_AT, g = hillGrad(...at), size = Math.hypot(...g), base = Math.atan2(g[1], g[0]), p = [a.X(at[0]), a.Y(at[1])];
  const LINES = [0.65, 0.9, 1.15, hill(...at), 1.65, 1.9, 2.2, 2.5].map((v) => contour(v).map(([q, r]) => `M${a.X(q[0]).toFixed(1)} ${a.Y(q[1]).toFixed(1)}L${a.X(r[0]).toFixed(1)} ${a.Y(r[1]).toFixed(1)}`).join('')).map((d, k) => `<path class="ring${k === 3 ? ' mine' : ''}" d="${d}"/>`).join('');
  const $ = setup(root, `<div id="top"></div>${range('t', [-180, 180, 1], 50, tr`u 和梯度的夹角 φ`)}<div class="tabs wrap" id="tabs"></div><p class="note" id="note" aria-live="polite"></p>`, 'mid');
  $('top').innerHTML = land(tr`黄箭头是梯度，紫箭头是选定的方向，白色的一段是梯度在这个方向上的投影`, `${LINES}${[BOTTOM, [1.09, 0.82]].map(([x, y]) => `<text x="${a.X(x)}" y="${a.Y(y) + 4}" text-anchor="middle">${tr`坑底`}</text>`).join('')}`);
  let lit = '';
  const spot = (t, len) => [p[0] + len * Math.cos(t), p[1] - len * Math.sin(t)];
  const draw = () => {
    const phi = Number($('t').value), t = base + phi * DEG, cos = Math.cos(phi * DEG), slope = slopeAlong(at, t), foot = spot(t, slope * PX), tip = spot(base, size * PX), end = spot(t, PX), corner = [end[0], p[1]], r = 26, [s, e] = [spot(base, r), spot(t, r)];
    $('tV').textContent = `${fix(phi, 0)}°`;
    $('in').innerHTML = `${line('axle', spot(t, -400), spot(t, 400))}${line(`cast${on(lit, 'slope', 'dot')}`, p, foot)}${line('fallen', tip, foot)}<path class="turn${on(lit, 'cos')}" d="M${s[0].toFixed(1)} ${s[1].toFixed(1)}A${r} ${r} 0 0 ${phi > 0 ? 0 : 1} ${e[0].toFixed(1)} ${e[1].toFixed(1)}"/>${arrow(`gold${on(lit, 'dot', 'len')}`, at, base, size * PX)}${lit === 'p0' ? line('part', p, corner) : ''}${lit === 'p1' ? line('part', corner, end) : ''}${arrow(`tan${on(lit, 'dot', 'p0', 'p1')}`, at, t, PX)}<circle class="ball" cx="${p[0]}" cy="${p[1]}" r="7"/>`;
    eq.set('slope', fix(slope));
    eq.set('p0', fix(g[0] * Math.cos(t)));
    eq.set('p1', fix(g[1] * Math.sin(t)));
    eq.set('dot', fix(slope));
    eq.set('len', fix(size));
    eq.set('cos', fix(cos));
    $('note').textContent = lit === 'p0' ? tr`u 里往右的那一段，乘上往右的斜率。` : lit === 'p1' ? tr`u 里往上的那一段，乘上往上的斜率。` : Math.abs(phi) < 3 ? tr`影子最长：增长最快。` : Math.abs(Math.abs(phi) - 90) < 3 ? tr`没有影子：正沿着等高线走，斜率是 0。` : Math.abs(phi) > 177 ? tr`影子整个反过来：下降最快。` : cos < 0 ? tr`影子落到了反面：斜率是负的，在下降。` : tr`白色那段是影子，越短，增长越慢。`;
    press(tabs, [0, 90, 180].indexOf(phi));
  };
  const eq = formula(eqEl, ['slope', 'p0', 'p1', 'dot', 'len gold', 'cos'], (name) => { lit = name; draw(); });
  const tabs = [[0, tr`同向`], [90, tr`垂直`], [180, tr`反向`]].map(([d, s]) => make('btn', s, () => { $('t').value = d; draw(); }));
  $('tabs').append(...tabs);
  drag(root.querySelector('.map'), (x, y) => { if (Math.hypot(x - p[0], y - p[1]) < 8) return; const d = (Math.atan2(p[1] - y, x - p[0]) - base) / DEG; $('t').value = Math.round(((d + 540) % 360) - 180); draw(); });
  $('t').addEventListener('input', draw);
  draw();
}

// ---------- 学习率：方向对了，走多远 ----------
function stride(root, eqEl) {
  const v = axes({ w: 300, h: 210, x: [0, 2], y: [-1, 2], l: 12, r: 12, t: 12, b: 24 });
  const $ = setup(root, `<div id="top"></div>${range('t', [0, 2, 0.05], 0.1, tr`学习率 lr`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const draw = () => {
    const lr = Number($('t').value), { now, after, square, along } = strideAt(lr), guess = now - lr * square, x = v.X(lr);
    $('tV').textContent = lr.toFixed(2);
    $('top').innerHTML = plot(v, { xs: [[0, '0'], [1, 'lr = 1'], [2, '2']], y: '↑ L', label: tr`沿梯度的反方向走一步以后的损失，白线是真的，黄线是按斜率预测的` }, `${line(`level${on(lit, 'now')}`, [v.X(0), v.Y(now)], [v.X(2), v.Y(now)])}<path class="soft2${on(lit, 'lr', 'square')}" d="${v.path((t) => now - t * square)}"/><path class="line${on(lit, 'after')}" d="${v.path(along)}"/>${line(`stick${on(lit, 'lr', 'square')}`, [x, v.Y(now)], [x, v.Y(guess)])}${line(`gap${on(lit, 'gap')}`, [x, v.Y(guess)], [x, v.Y(after)])}<circle class="ball${on(lit, 'now')}" cx="${v.X(0)}" cy="${v.Y(now)}" r="6"/><circle class="dot${on(lit, 'after')}" cx="${x}" cy="${v.Y(after)}" r="6"/>`);
    eq.set('after', fix(after));
    eq.set('gap', fix(Math.abs(guess - after)));
    eq.set('now', fix(now));
    eq.set('lr', lr.toFixed(2));
    eq.set('square', fix(square));
    $('note').textContent = !lr ? tr`一步没走。` : after > now ? tr`跨过了整个坑，损失比原来还大。` : lr > 0.95 ? tr`走过头了，又开始往上爬。` : lr >= 0.65 ? tr`这一步降得最多。可事先谁也不知道是这里。` : lr <= 0.2 ? tr`步子小，预测很准，可也没降多少。` : tr`降得更多了，预测也开始不准。`;
  };
  const eq = formula(eqEl, ['after', 'gap', 'now', 'lr tan', 'square gold'], (name) => { lit = name; draw(); });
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
  { ask: '‖∇L‖ = 5，学习率 0.01，走一步梯度下降。按一阶近似，L 大约变多少？', options: ['−0.05', '−0.25', '−5'], right: 1, why: 'ΔL ≈ −lr · ‖∇L‖² = −0.01 × 25 = −0.25。' },
  { ask: '某一点 ∇L = 0，能断定什么？', options: ['L 在这里最小', 'L 在这里等于 0', '只能说 L 在这里的一阶变化是 0'], right: 2, why: '全局最小、局部最小、局部最大、鞍点，梯度都是 0。' }
]);

export const mounts = { nudge, legs, shadow, map, stride, descent, grow, quiz };
