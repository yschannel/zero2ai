// 第 3 到 5 章共用的计算：随机数、坐标换算、softmax 回归的损失和梯度。
import { FLAT_FRUITS } from '../nearest/math.js';
import { softmax } from '../softmax/math.js';

export const sum = (a) => a.reduce((s, v) => s + v, 0);
export const mean = (a) => sum(a) / a.length;
export const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
export const norm = (a) => Math.sqrt(dot(a, a));
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const sigmoid = (z) => 1 / (1 + Math.exp(-z));
/** 数字显示用：真正的减号 */
export const fix = (v, n = 2) => { const s = v.toFixed(n); return (Number(s) === 0 ? s.replace('-', '') : s).replace('-', '−'); };

/** 种子固定的随机数，每次打开页面都一样 */
export function random(seed) {
  let a = seed >>> 0;
  const next = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const normal = () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
  return { next, normal };
}

/** 直角坐标和画面坐标互换 */
export function axes({ w = 320, h = 200, x: [x0, x1], y: [y0, y1], l = 34, r = 10, t = 10, b = 24 }) {
  const X = (v) => l + ((v - x0) / (x1 - x0)) * (w - l - r), Y = (v) => h - b - ((v - y0) / (y1 - y0)) * (h - t - b);
  return {
    w, h, l, r, t, b, X, Y,
    toX: (px) => x0 + ((px - l) / (w - l - r)) * (x1 - x0), toY: (py) => y0 + ((h - b - py) / (h - t - b)) * (y1 - y0),
    path: (f, n = 160, from = x0, to = x1) => Array.from({ length: n + 1 }, (_, i) => { const v = from + ((to - from) * i) / n; return `${i ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(f(v)).toFixed(1)}`; }).join(''),
    line: (pts) => pts.map(([a, c], i) => `${i ? 'L' : 'M'}${X(a).toFixed(1)} ${Y(c).toFixed(1)}`).join('')
  };
}

// ---------- 第 2 章那个模型：W (答案数, 格子数)，b (答案数,) ----------
export const CELLS = 528, KINDS = 3;
export const blankModel = () => ({ W: Array.from({ length: KINDS }, () => new Float64Array(CELLS)), b: new Float64Array(KINDS) });
export const cloneModel = ({ W, b }) => ({ W: W.map((w) => Float64Array.from(w)), b: Float64Array.from(b) });
export const scoresOf = ({ W, b }, x) => W.map((w, j) => dot(w, x) + b[j]);
export const chances = (m, X) => X.map((x) => softmax(scoresOf(m, x)));
export const lossOf = (m, X, y) => mean(chances(m, X).map((p, i) => -Math.log(Math.max(p[y[i]], 1e-300))));
/** 损失对 W 和 b 的梯度：误差 × 图，加起来求平均 */
export function gradOf(m, X, y) {
  const g = blankModel(), P = chances(m, X), n = X.length;
  X.forEach((x, i) => P[i].forEach((p, j) => {
    const e = (p - (y[i] === j ? 1 : 0)) / n, row = g.W[j];
    if (!e) return;
    for (let k = 0; k < CELLS; k++) row[k] += e * x[k];
    g.b[j] += e;
  }));
  return g;
}
/** 朝梯度的反方向走一步，直接改 m */
export function stepDown(m, g, lr) {
  m.W.forEach((w, j) => { for (let k = 0; k < CELLS; k++) w[k] -= lr * g.W[j][k]; m.b[j] -= lr * g.b[j]; });
  return m;
}
export const guessOf = (m, x) => { const o = scoresOf(m, x); return o.indexOf(Math.max(...o)); };
export const KNOWN = FLAT_FRUITS, KNOWN_Y = [0, 1, 2];
