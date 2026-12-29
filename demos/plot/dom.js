// 第 3 到 5 章共用的界面小工具：坐标图、滑块、选择题、先猜、正负两色的小图、能转的曲面。样式在 theme/stage0.css。
import { another, esc, make, setup } from '../shelf/dom.js';
import { clamp } from './math.js';
import { H, W } from '../nearest/math.js';
import { tr } from '../i18n/index.js';

export const press = (buttons, on) => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === on)));
export const range = (id, [min, max, step], value, label) => `<label class="slide"><span>${label}</span><input class="seek" id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"><output id="${id}V"></output></label>`;
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const minus = (v) => String(v).replace('-', '−');

/** 一张坐标图：a 是 math.js 的 axes，xs、ys 是刻度（数，或者 [数, 字]） */
export const plot = (a, { xs = [], ys = [], label = '', x = '', y = '' }, inside) => {
  const tick = (t) => (Array.isArray(t) ? t : [t, minus(t)]);
  return `<svg class="pl" viewBox="0 0 ${a.w} ${a.h}" role="img" aria-label="${esc(label)}">
    ${ys.map((t) => { const [v, s] = tick(t); return `<path class="grid" d="M${a.l} ${a.Y(v)}H${a.w - a.r}"/><text x="${a.l - 6}" y="${a.Y(v) + 4}" text-anchor="end">${s}</text>`; }).join('')}
    ${xs.map((t) => { const [v, s] = tick(t); return `<text x="${a.X(v)}" y="${a.h - a.b + 15}" text-anchor="middle">${s}</text>`; }).join('')}
    <path class="axis" d="M${a.l} ${a.t}V${a.h - a.b}H${a.w - a.r}"/>
    ${inside}${x ? `<text class="nm" x="${a.w - a.r}" y="${a.h - a.b - 6}" text-anchor="end">${x}</text>` : ''}${y ? `<text class="nm" x="${a.l + 6}" y="${a.t + 10}">${y}</text>` : ''}</svg>`;
};

/** 在 svg 上按住拖：fn(x, y, 第一下吗)，坐标已经换成 viewBox 里的 */
export function drag(svg, fn) {
  const at = (e, first) => { const r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal; fn(((e.clientX - r.left) / r.width) * v.width, ((e.clientY - r.top) / r.height) * v.height, first); };
  svg.classList.add('grab');
  svg.addEventListener('pointerdown', (e) => { svg.setPointerCapture(e.pointerId); at(e, true); });
  svg.addEventListener('pointermove', (e) => { if (svg.hasPointerCapture(e.pointerId)) at(e, false); });
}

/** 每一帧调一次 step(毫秒差)，返回 false 就停。返回 { start, stop, on } */
export function ticker(step) {
  let raf = 0, last = 0;
  const t = { on: false,
    start() { if (t.on) return; t.on = true; last = 0; raf = requestAnimationFrame(tick); },
    stop() { t.on = false; cancelAnimationFrame(raf); } };
  const tick = (ms) => { if (!t.on) return; const dt = last ? Math.min(60, ms - last) : 16; last = ms; if (step(dt) === false) { t.on = false; return; } raf = requestAnimationFrame(tick); };
  return t;
}

/** 选择题，一题一题换。list 里每题：{ ask, code?, options: [字…], right, why }，句子等显示时才翻译 */
export const choose = (list) => (root) => {
  const $ = setup(root, `<p class="lead" id="ask"></p><pre class="code2" id="code"></pre><div class="guess stack" id="opts"></div><p class="note tall" id="note" aria-live="polite"></p>${list.length > 1 ? `<button class="btn" id="next" type="button">${tr`换一题`}</button>` : ''}`, 'choose');
  let q = 0;
  const show = () => {
    const { ask, code, options, right, why } = list[q];
    $('ask').textContent = tr(ask);
    $('code').textContent = code ?? '';
    $('code').hidden = !code;
    $('note').className = 'note tall';
    $('note').textContent = '';
    const buttons = options.map((o, i) => make('btn', esc(tr(o)), () => {
      buttons.forEach((b, k) => { b.disabled = true; b.classList.toggle('right', k === right); b.classList.toggle('wrong', k === i && i !== right); });
      $('note').className = `note tall ${i === right ? 'good' : 'bad'}`;
      $('note').textContent = (i === right ? tr`对！` : tr`不是它。`) + tr(why);
    }));
    $('opts').replaceChildren(...buttons);
  };
  $('next')?.addEventListener('click', () => { q = another(list.length, q); show(); });
  show();
};

/** 先猜：猜完页面上才出现解释 */
export const guess = ({ ask, code, options, right }) => (root) => {
  const $ = setup(root, `<p class="lead">${esc(tr(ask))}</p>${code ? `<pre class="code2">${esc(code)}</pre>` : ''}<div class="guess stack" id="opts"></div>`, 'choose');
  const buttons = options.map((o, i) => make('btn', esc(tr(o)), () => {
    buttons.forEach((b, k) => { b.disabled = true; b.classList.toggle('right', k === right); b.classList.toggle('wrong', k === i && i !== right); });
    root.dispatchEvent(new CustomEvent('az-guessed', { bubbles: true }));
  }));
  $('opts').append(...buttons);
};

// ---------- 正负两色的小图：黄的是正，紫的是负，越浓越大 ----------
export const canvasPic = (id = '', cls = '') => `<canvas class="cp ${cls}" ${id && `id="${id}"`} width="${W}" height="${H}"></canvas>`;
const BASE = [20, 18, 12], PLUS = [255, 222, 100], LESS = [150, 130, 255];
export function paint(canvas, flat, scale) {
  const c = canvas.getContext('2d'), img = c.createImageData(W, H);
  for (let k = 0; k < W * H; k++) {
    const v = clamp(flat[k] / scale, -1, 1), to = v < 0 ? LESS : PLUS, a = Math.abs(v) ** 0.75;
    for (let i = 0; i < 3; i++) img.data[k * 4 + i] = BASE[i] + (to[i] - BASE[i]) * a;
    img.data[k * 4 + 3] = 255;
  }
  c.putImageData(img, 0, 0);
}
export const biggest = (...lists) => { let m = 1e-9; for (const l of lists) for (const v of l) m = Math.max(m, Math.abs(v)); return m; };

/** 颜色变量在画布里用不了，先读出来 */
export const color = (el, name) => getComputedStyle(el).getPropertyValue(name).trim();

/**
 * 能转的曲面。f(x, y) 是高度，box 是 [[x0, x1], [y0, y1]]，top 是画到多高为止。
 * flip 让第二个参数往远处增大，和俯视的地图方向一致。
 * cuts 是过球的几条路：[{ dir: [1, 0], alpha, color }]，朝 dir 走时，球就沿着它走。
 * arrows 是 [{ from, to, color, alpha, flat }]，flat 的画在地面上，否则贴着曲面。
 * 返回 { draw({ ball, trail, arrow, cuts, arrows, f }), stop }。拖动可以转。
 */
export function surface(canvas, { f, box: [[x0, x1], [y0, y1]], top, n = 26, turn = 0.7, tilt = 0.95, names = ['', ''], flip = false }) {
  const c = canvas.getContext('2d');
  let now = {}, size = 0, height = f;
  const shape = (x, y) => clamp(height(x, y) / top, 0, 1);
  const spot = (x, y, z) => {
    const u = (x - x0) / (x1 - x0) - 0.5, v = ((y - y0) / (y1 - y0) - 0.5) * (flip ? -1 : 1), cs = Math.cos(turn), sn = Math.sin(turn);
    const a = u * cs - v * sn, b = u * sn + v * cs;
    return [size * (0.5 + a * 0.68), size * (0.5 + b * 0.68 * Math.cos(tilt) - (z - 0.42) * 0.62 * Math.sin(tilt)), b];
  };
  function draw(next = now) {
    now = next;
    if (next.f) height = next.f;
    const dpr = Math.min(2, devicePixelRatio || 1), w = canvas.clientWidth;
    if (!w) return;
    size = w * dpr;
    if (canvas.width !== Math.round(size)) { canvas.width = Math.round(size); canvas.height = Math.round(size * 0.92); }
    c.setTransform(1, 0, 0, 1, 0, -size * 0.07);
    c.clearRect(0, 0, size, size * 1.2);
    const grid = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => { const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * j) / n, z = shape(x, y); return [...spot(x, y, z), z]; }));
    const quads = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = [grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]]; quads.push([q, (q[0][2] + q[2][2]) / 2, (q[0][3] + q[2][3]) / 2, Math.min(...q.map((p) => p[3]))]); }
    // 地面：位置是两个参数，离地多高是损失
    const floor = (pts, close) => { c.beginPath(); pts.forEach(([x, y], k) => { const [a, b] = spot(x, y, 0); if (k) c.lineTo(a, b); else c.moveTo(a, b); }); if (close) c.closePath(); c.stroke(); };
    c.strokeStyle = color(canvas, '--az-line-strong');
    c.lineWidth = dpr * 1.3;
    floor([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], true);
    c.lineWidth = dpr * 0.6;
    for (let k = 1; k < 4; k++) { floor([[x0 + ((x1 - x0) * k) / 4, y0], [x0 + ((x1 - x0) * k) / 4, y1]]); floor([[x0, y0 + ((y1 - y0) * k) / 4], [x1, y0 + ((y1 - y0) * k) / 4]]); }
    quads.sort((a, b) => a[1] - b[1]);
    const line = color(canvas, '--az-surface');
    c.lineWidth = dpr * 0.7;
    c.strokeStyle = line;
    for (const [q, , z, low] of quads) {
      if (low >= 1) continue; // 比顶还高的不画，看得见里面
      c.fillStyle = `hsl(250 ${62 - 30 * z}% ${74 - 44 * z}%)`;
      c.beginPath();
      q.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fill();
      c.stroke();
    }
    const up = ([x, y]) => spot(x, y, shape(x, y) + 0.02);
    const yellow = '#F6D97A';
    if (now.trail?.length > 1) {
      c.strokeStyle = yellow; c.lineWidth = dpr * 2.2; c.lineJoin = 'round';
      c.beginPath();
      now.trail.forEach((p, k) => { const [x, y] = up(p); if (k) c.lineTo(x, y); else c.moveTo(x, y); });
      c.stroke();
      c.fillStyle = yellow;
      now.trail.forEach((p) => { const [x, y] = up(p); c.beginPath(); c.arc(x, y, dpr * 2.4, 0, 7); c.fill(); });
    }
    for (const { dir, alpha = 1, color: ink = '#FFFFFF' } of now.cuts ?? []) {
      c.globalAlpha = alpha; c.strokeStyle = ink; c.lineWidth = dpr * 2.4; c.lineJoin = 'round';
      c.beginPath();
      let pen = false;
      const far = Math.hypot(x1 - x0, y1 - y0);
      for (let k = -90; k <= 90; k++) { const p = now.ball.map((v, i) => v + (dir[i] * far * k) / 90); if (p[0] < x0 || p[0] > x1 || p[1] < y0 || p[1] > y1 || height(...p) >= top) { pen = false; continue; } const [x, y] = up(p); if (pen) c.lineTo(x, y); else c.moveTo(x, y); pen = true; }
      c.stroke();
      c.globalAlpha = 1;
    }
    if (now.drop && now.ball) { const [p, q] = [up(now.ball), spot(...now.ball, 0)]; c.strokeStyle = '#FFFFFF'; c.globalAlpha = 0.6; c.lineWidth = dpr * 1.2; c.setLineDash([4 * dpr, 4 * dpr]); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
    for (const { from, to, color: ink = '#FFFFFF', alpha = 1, flat } of [...(now.arrow ? [{ from: now.arrow[0], to: now.arrow[1] }] : []), ...(now.arrows ?? [])]) {
      const [a, b] = [from, to].map((p) => spot(...p, flat ? 0 : shape(...p) + 0.03)), t = Math.atan2(b[1] - a[1], b[0] - a[0]);
      c.globalAlpha = alpha;
      c.strokeStyle = c.fillStyle = ink; c.lineWidth = dpr * 2.6;
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
      c.beginPath(); c.moveTo(b[0] + 9 * dpr * Math.cos(t), b[1] + 9 * dpr * Math.sin(t)); for (const s of [2.4, -2.4]) c.lineTo(b[0] + 8 * dpr * Math.cos(t + s), b[1] + 8 * dpr * Math.sin(t + s)); c.fill();
      c.globalAlpha = 1;
    }
    if (now.ball) {
      const [x, y] = up(now.ball);
      c.beginPath(); c.arc(x, y - dpr * 5, dpr * 8, 0, 7); c.fillStyle = yellow; c.fill();
      c.lineWidth = dpr * 1.5; c.strokeStyle = '#2A2000'; c.stroke();
    }
    c.fillStyle = color(canvas, '--vp-c-text-2');
    c.font = `600 ${13 * dpr}px ui-monospace, Menlo, Consolas, monospace`;
    c.textAlign = 'center';
    [[(x0 + x1) / 2, flip ? y0 : y1, 0], [x1, (y0 + y1) / 2, 1]].forEach(([x, y, k]) => { const [a, b] = spot(x, y, -0.1); c.fillText(names[k], a, b); });
  }
  let from = null;
  canvas.classList.add('grab');
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); from = [e.clientX, e.clientY, turn, tilt]; });
  canvas.addEventListener('pointermove', (e) => { if (!canvas.hasPointerCapture(e.pointerId)) return; turn = from[2] - (e.clientX - from[0]) / 130; tilt = clamp(from[3] - (e.clientY - from[1]) / 160, 0.35, 1.35); draw(); });
  const watch = new ResizeObserver(() => draw());
  watch.observe(canvas);
  const theme = new MutationObserver(() => draw());
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  return { draw, stop: () => { watch.disconnect(); theme.disconnect(); } };
}
