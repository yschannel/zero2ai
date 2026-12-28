// 3.1 梯度：方向导数是梯度在那个方向上的投影；W 的梯度和 W 一样大；朝反方向走。和 NumPy 对照。
import { FRUITS } from '../nearest/math.js';
import { NEW6 } from '../pairs/math.js';
import { TRUTH } from '../linear/math.js';
import { CELLS, KNOWN, KNOWN_Y, blankModel, cloneModel, gradOf, guessOf, lossOf, stepDown } from '../plot/math.js';

export const NAMES = FRUITS.map(([name]) => name);
export const START = blankModel();
export const G0 = gradOf(START, KNOWN, KNOWN_Y);
/** 只动香蕉那一层的第 k 个权重，别的都是 0，损失是多少 */
export const lossAt = (k, v, j = 0) => { const m = blankModel(); m.W[j][k] = v; return lossOf(m, KNOWN, KNOWN_Y); };
export const DEAD = Array.from({ length: CELLS }, (_, k) => KNOWN.every((x) => !x[k])).filter(Boolean).length;

export const RATE = 0.001;
/** 从全 0 走 n 步 */
export function walk(n, lr = RATE) {
  const m = cloneModel(START);
  for (let i = 0; i < n; i++) stepDown(m, gradOf(m, KNOWN, KNOWN_Y), lr);
  return m;
}
export const report = (m) => ({ loss: lossOf(m, KNOWN, KNOWN_Y), guess: NEW6.map((q) => guessOf(m, q)) });
export { NEW6, TRUTH };

// 假想的山谷：两个权重，两个坑，左边的深。只用来看“往哪走”
export const hill = (x, y) => 1.9 - 1.5 * Math.exp(-((x + 1.1) ** 2 + (y + 0.6) ** 2) / 1.3) - 0.95 * Math.exp(-((x - 1.2) ** 2 + (y - 0.9) ** 2) / 0.9) + 0.09 * (x * x + y * y);
export const hillGrad = (x, y, e = 1e-5) => [(hill(x + e, y) - hill(x - e, y)) / (2 * e), (hill(x, y + e) - hill(x, y - e)) / (2 * e)];
/** 地图上的两个位置：左边那个坑的坡上，和它的最低点（梯度是 0） */
export const SLOPE_AT = [-0.5, 0], BOTTOM = [-1.01917, -0.55583];
export const HILL_STARTS = [[-0.2, -1.4], [1.8, 1.6], [0.35, 0.05], [-1.9, 1.7]];

/** 在 p 这一点，沿着角度 t 走，损失的斜率。直接用差分量出来，不经过梯度 */
export const slopeAlong = ([x, y], t, e = 1e-5) => (hill(x + e * Math.cos(t), y + e * Math.sin(t)) - hill(x - e * Math.cos(t), y - e * Math.sin(t))) / (2 * e);
/** 只留一个参数：把 w₁ 固定在坑底那一行，损失随 w₀ 怎么变。开头的小图每次挪 SLICE_STEP */
export const SLICE_STEP = 0.4, SLICE_STARTS = [1, -2.2];
export const slice = (w) => hill(w, BOTTOM[1]);
/** 从 SLOPE_AT 朝 −∇L 走，步子是 lr × ∇L：真的损失，和一阶近似要用的 ‖∇L‖² */
export function strideAt(lr) {
  const [x, y] = SLOPE_AT, g = hillGrad(x, y), along = (t) => hill(x - t * g[0], y - t * g[1]);
  return { now: along(0), after: along(lr), square: g[0] ** 2 + g[1] ** 2, along };
}
export const HILL_RATE = 0.45;
/** 等高线：在 n×n 的格子上找高度正好是 level 的地方，连成一小段一小段 */
export function contour(level, r = 2.4, n = 60) {
  const at = (i) => -r + (2 * r * i) / n, out = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => [at(a), at(b), hill(at(a), at(b)) - level]), hit = [];
    c.forEach((p, k) => { const q = c[(k + 1) % 4]; if (p[2] < 0 !== q[2] < 0) { const s = p[2] / (p[2] - q[2]); hit.push([p[0] + s * (q[0] - p[0]), p[1] + s * (q[1] - p[1])]); } });
    for (let k = 0; k + 1 < hit.length; k += 2) out.push([hit[k], hit[k + 1]]);
  }
  return out;
}
