// 3.1 梯度的 demo。在页面里写 <Demo name="gradient/compass" />。
import { make, setup } from '../shelf/dom.js';
import { svg } from '../pixel/math.js';
import { H, W as WIDE } from '../nearest/math.js';
import { CELLS, KNOWN, KNOWN_Y, axes, clamp, cloneModel, fix, gradOf, stepDown } from '../plot/math.js';
import { biggest, canvasPic, choose, drag, paint, plot, press, range, still, surface, ticker } from '../plot/dom.js';
import { formula } from '../plot/formula.js';
import { BOTTOM, G0, GENTLE, HILL_RATE, HILL_STARTS, NAMES, NEW6, RATE, SLOPE_AT, START, TRUTH, contour, flatStep, hill, hillGrad, report, slopeAlong } from './math.js';
import { tr } from '../i18n/index.js';

const picture = (flat) => svg(Array.from({ length: H }, (_, r) => flat.slice(r * WIDE, (r + 1) * WIDE)));

// ---------- 两个参数的地图：越亮，损失越大。开头和“为什么增长最快”用的是同一张 ----------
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
const place = (x, y) => [clamp(a.toX(x), -2.2, 2.2), clamp(a.toY(y), -2.2, 2.2)];
const goldArrow = (at, g) => { const size = Math.hypot(...g); return size > 0.05 ? arrow('gold', at, Math.atan2(g[1], g[0]), size * 46) : ''; };

// ---------- 开头：一个点，一支箭头 ----------
function field(root) {
  const $ = setup(root, `<div id="top"></div><div class="tabs wrap" id="tabs"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const small = [];
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const p = [i * 0.5, j * 0.5], g = hillGrad(...p); small.push(arrow('wind', p, Math.atan2(g[1], g[0]), Math.min(24, 2 + Math.hypot(...g) * 15), 4)); }
  $('top').innerHTML = land(tr`两个参数的地图，越亮损失越大。拖动黄点，黄箭头是那里的梯度`, small.join(''));
  const SPOTS = [[SLOPE_AT, tr`陡的地方`], [GENTLE, tr`缓的地方`], [BOTTOM, tr`最低点`]];
  let at = SLOPE_AT, to = SLOPE_AT;
  const draw = () => {
    const g = hillGrad(...at), size = Math.hypot(...g);
    $('in').innerHTML = `${goldArrow(at, g)}<circle class="ball" cx="${a.X(at[0])}" cy="${a.Y(at[1])}" r="8"/>`;
    $('note').textContent = size < 0.05 ? tr`这里是平的，往哪个方向走，斜率都是 0，箭头也就缩没了。` : size > 0.9 ? tr`这里很陡，箭头很长。它指着变亮最快的方向。` : size < 0.5 ? tr`这里比较平，箭头很短。它还是指着变亮最快的方向。` : tr`箭头指着变亮最快的方向，越陡的地方越长。`;
    press(tabs, SPOTS.findIndex(([p]) => p === to));
  };
  const t = ticker((dt) => { const k = Math.min(1, dt / 110), d = Math.hypot(to[0] - at[0], to[1] - at[1]); at = d < 0.01 ? to : at.map((v, i) => v + (to[i] - v) * k); draw(); return at !== to; });
  const tabs = SPOTS.map(([p, s]) => make('btn', s, () => { to = p; if (still()) { at = p; draw(); } else t.start(); }));
  $('tabs').append(...tabs);
  drag(root.querySelector('.map'), (x, y) => { t.stop(); at = to = place(x, y); draw(); });
  draw();
  return () => t.stop();
}

// ---------- 定义：箭头拆成往右、往上两段 ----------
const on = (lit, ...names) => (lit && !names.includes(lit) ? ' off' : '');
const PX = 84; // 地图上，斜率 1 画多长。箭头、影子和 u 用同一把尺子
const line = (cls, p, q) => `<path class="${cls}" d="M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}"/>`;
function legs(root, eqEl) {
  const $ = setup(root, `<div id="top"></div><p class="note" id="note" aria-live="polite"></p>`, 'mid');
  $('top').innerHTML = land(tr`两个参数的地图，黄箭头是梯度，拆成往右和往上两段`, '');
  let at = SLOPE_AT, lit = '';
  const draw = () => {
    const g = hillGrad(...at), size = Math.hypot(...g), p = [a.X(at[0]), a.Y(at[1])], corner = [p[0] + g[0] * PX, p[1]], tip = [corner[0], p[1] - g[1] * PX];
    $('in').innerHTML = `${line(`leg${on(lit, 'dx')}`, p, corner)}${line(`leg${on(lit, 'dy')}`, corner, tip)}${size > 0.05 ? arrow(`gold${on(lit, 'grad')}`, at, Math.atan2(g[1], g[0]), size * PX) : ''}<circle class="ball" cx="${p[0]}" cy="${p[1]}" r="8"/>`;
    eq.set('dx', fix(g[0]));
    eq.set('dy', fix(g[1]));
    $('note').textContent = lit === 'dx' ? tr`只动 w₀，w₁ 不动。` : lit === 'dy' ? tr`只动 w₁，w₀ 不动。` : lit === 'grad' ? tr`两段首尾相接，就是它。` : tr`拖动黄点，或者点公式里的零件。`;
  };
  const eq = formula(eqEl, ['grad gold', 'dx', 'dy'], (name) => { lit = name; draw(); });
  drag(root.querySelector('.map'), (x, y) => { at = place(x, y).map((v) => clamp(v, -1.4, 1.4)); draw(); });
  draw();
}

// ---------- 方向导数：箭头落在 u 上的影子 ----------
function shadow(root, eqEl) {
  const DEG = Math.PI / 180, at = SLOPE_AT, g = hillGrad(...at), size = Math.hypot(...g), base = Math.atan2(g[1], g[0]), p = [a.X(at[0]), a.Y(at[1])];
  const LINES = [0.65, 0.9, 1.15, hill(...at), 1.65, 1.9, 2.2, 2.5].map((v) => contour(v).map(([q, r]) => `M${a.X(q[0]).toFixed(1)} ${a.Y(q[1]).toFixed(1)}L${a.X(r[0]).toFixed(1)} ${a.Y(r[1]).toFixed(1)}`).join('')).map((d, k) => `<path class="ring${k === 3 ? ' mine' : ''}" d="${d}"/>`).join('');
  const $ = setup(root, `<div id="top"></div>${range('t', [-180, 180, 1], 50, tr`u 和梯度的夹角 φ`)}<div class="tabs wrap" id="tabs"></div><p class="note" id="note" aria-live="polite"></p>`, 'mid');
  $('top').innerHTML = land(tr`黄箭头是梯度，紫箭头是选定的方向，白色的一段是梯度在这个方向上的投影`, LINES);
  let lit = '';
  const spot = (t, len) => [p[0] + len * Math.cos(t), p[1] - len * Math.sin(t)];
  const draw = () => {
    const phi = Number($('t').value), t = base + phi * DEG, cos = Math.cos(phi * DEG), slope = slopeAlong(at, t), foot = spot(t, slope * PX), tip = spot(base, size * PX), r = 26, [s, e] = [spot(base, r), spot(t, r)];
    $('tV').textContent = `${fix(phi, 0)}°`;
    $('in').innerHTML = `${line('axle', spot(t, -400), spot(t, 400))}${line(`cast${on(lit, 'slope')}`, p, foot)}${line('fallen', tip, foot)}<path class="turn${on(lit, 'cos')}" d="M${s[0].toFixed(1)} ${s[1].toFixed(1)}A${r} ${r} 0 0 ${phi > 0 ? 0 : 1} ${e[0].toFixed(1)} ${e[1].toFixed(1)}"/>${arrow(`gold${on(lit, 'grad', 'len')}`, at, base, size * PX)}${arrow(`tan${on(lit, 'u')}`, at, t, PX)}<circle class="ball" cx="${p[0]}" cy="${p[1]}" r="7"/>`;
    eq.set('slope', fix(slope));
    eq.set('len', fix(size));
    eq.set('cos', fix(cos));
    $('note').textContent = Math.abs(phi) < 3 ? tr`影子最长：增长最快。` : Math.abs(Math.abs(phi) - 90) < 3 ? tr`没有影子：正沿着等高线走，斜率是 0。` : Math.abs(phi) > 177 ? tr`影子整个反过来：下降最快。` : cos < 0 ? tr`影子落到了反面：斜率是负的，在下降。` : tr`白色那段是影子，越短，增长越慢。`;
    press(tabs, [0, 90, 180].indexOf(phi));
  };
  const eq = formula(eqEl, ['slope', 'grad gold', 'u tan', 'len gold', 'cos'], (name) => { lit = name; draw(); });
  const tabs = [[0, tr`同向`], [90, tr`垂直`], [180, tr`反向`]].map(([d, s]) => make('btn', s, () => { $('t').value = d; draw(); }));
  $('tabs').append(...tabs);
  drag(root.querySelector('.map'), (x, y) => { if (Math.hypot(x - p[0], y - p[1]) < 8) return; const d = (Math.atan2(p[1] - y, x - p[0]) - base) / DEG; $('t').value = Math.round(((d + 540) % 360) - 180); draw(); });
  $('t').addEventListener('input', draw);
  draw();
}

// ---------- 一阶近似：凑近了看，曲线就是直线 ----------
function flat(root, eqEl) {
  const $ = setup(root, `<div id="top"></div>${range('t', [0, 100, 1], 100, tr`步子 ‖Δ‖`)}<p class="note" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const draw = () => {
    const step = 0.02 * 45 ** (Number($('t').value) / 100), { now, after, line: rise, along, slope } = flatStep(step), v = axes({ w: 300, h: 220, x: [-0.35 * step, 1.35 * step], y: [now - 0.45 * slope * step, now + 1.4 * slope * step], l: 10, r: 10, t: 10, b: 24 });
    const digits = step < 0.2 ? 4 : 3, X0 = v.X(0), X1 = v.X(step), Y0 = v.Y(now);
    $('tV').textContent = step.toFixed(step < 0.1 ? 3 : 2);
    $('top').innerHTML = plot(v, { xs: [[0, tr`现在`], [step, tr`走一步以后`]], label: tr`损失的曲线和它在这一点的切线，步子越小，两条越贴近` }, `${line(`level${on(lit, 'now')}`, [v.X(-0.35 * step), Y0], [v.X(1.35 * step), Y0])}<path class="line${on(lit, 'after')}" d="${v.path(along)}"/><path class="soft2${on(lit, 'rise')}" d="${v.path((s) => now + slope * s)}"/>${line(`stick${on(lit, 'rise')}`, [X1, Y0], [X1, v.Y(now + rise)])}${line(`gap${on(lit, 'gap')}`, [X1, v.Y(now + rise)], [X1, v.Y(after)])}<circle class="ball${on(lit, 'now')}" cx="${X0}" cy="${Y0}" r="7"/><circle class="dot${on(lit, 'after')}" cx="${X1}" cy="${v.Y(after)}" r="6"/>`);
    eq.set('after', after.toFixed(digits));
    eq.set('gap', Math.abs(now + rise - after).toFixed(step < 0.05 ? 5 : digits));
    eq.set('now', now.toFixed(digits));
    eq.set('rise', rise.toFixed(digits));
    $('note').textContent = step > 0.45 ? tr`白线是真的损失，黄线是直线。把步子调小，镜头会跟着凑近。` : step > 0.06 ? tr`越来越贴近了。` : tr`弯的看着已经是直的，差一点也小到看不见。`;
  };
  const eq = formula(eqEl, ['after', 'gap', 'now', 'rise gold'], (name) => { lit = name; draw(); });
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
    eq.set('change', fix(-HILL_RATE * size ** 2, 3));
    eq.set('lr2', HILL_RATE);
    eq.set('square', fix(size ** 2, 3));
    $('note').textContent = lit === 'grad' ? tr`先看上坡在哪边。` : lit === 'minus' ? tr`掉个头，就是下坡。` : lit === 'lr' || lit === 'step' ? tr`乘上学习率，才是真正要走的一步。` : ['minus2', 'lr2', 'square'].includes(lit) && size > 0.06 ? tr`负 × 正 × 正，只能是降。` : size < 0.06 ? (L < 0.9 ? tr`∇L ≈ 0，到了最低点。` : tr`∇L ≈ 0，可这只是局部最小值，旁边还有更低的。`) : old ? tr`第 ${trail.length - 1} 步：预测降 ${(HILL_RATE * old[1] ** 2).toFixed(3)}，实际降了 ${fix(old[0] - L, 3)}。` : tr`白箭头是 Δ。点“走一步”，看预测准不准。`;
    $('go').disabled = size < 0.06;
  };
  const t = ticker((dt) => { const to = LONG[lit] ?? -HILL_RATE; k = Math.abs(to - k) < 0.02 || still() ? to : k + (to - k) * Math.min(1, dt / 110); draw(); return k !== to; });
  const eq = formula(eqEl, ['step', 'minus', 'lr', 'grad gold', 'change', 'minus2', 'lr2', 'square gold'], (name) => { lit = name; t.start(); });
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

export const mounts = { field, legs, shadow, flat, map, descent, grow, quiz };
