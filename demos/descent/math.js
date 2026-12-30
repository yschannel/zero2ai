// 5.3 梯度下降和学习率。和 NumPy 对照。
import { BEST, FLOOR, N, X, grad, mse } from '../linreg/math.js';
import { mean, sigmoid, sum } from '../plot/math.js';
import { POINTS } from '../logistic/math.js';
export { BEST, FLOOR, mse };
/** 二次函数 (w − 3)²：每走一步，离谷底的距离乘上这个数 */
export const factor = (lr) => 1 - 2 * lr;
export const toy = (w) => (w - 3) ** 2;
/** 陡度是 s 的山谷：每走一步，距离乘上 1 − lr·s。上限是 2/s */
export const shrink = (lr, s) => 1 - lr * s;
/** 对称 2×2 矩阵的两个方向和各自有多陡 */
export function eigen([[a, b], [, d]]) {
  const m = (a + d) / 2, r = Math.hypot((a - d) / 2, b), t = Math.atan2(2 * b, a - d) / 2;
  return [{ size: m + r, dir: [Math.cos(t), Math.sin(t)] }, { size: m - r, dir: [-Math.sin(t), Math.cos(t)] }];
}
export const H = [[(2 / N) * sum(X.map((x) => x * x)), (2 / N) * sum(X)], [(2 / N) * sum(X), 2]];
export const STEEP = eigen(H);
export const LIMIT = 2 / STEEP[0].size;
/** 等高线：比谷底高 c 的那一圈 */
export const ring = (dirs, [p, q], c, n = 72) => Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * 2 * Math.PI, u = dirs.map((d, k) => Math.sqrt((2 * c) / d.size) * (k ? Math.sin(t) : Math.cos(t))); return [p + u[0] * dirs[0].dir[0] + u[1] * dirs[1].dir[0], q + u[0] * dirs[0].dir[1] + u[1] * dirs[1].dir[1]]; });
export function run(lr, n, at = [0, 0]) { const path = [at]; for (let i = 0; i < n; i++) { const g = grad(...at); at = at.map((v, k) => v - lr * g[k]); path.push(at); } return path; }
/** 换一个损失：5.5 的 60 根香蕉，只看有多黄，只有一个权重，用交叉熵 */
export const cross = (w) => mean(POINTS.map(([x, , y]) => Math.log1p(Math.exp(w * x)) - y * w * x));
export const crossSlope = (w) => mean(POINTS.map(([x, , y]) => (sigmoid(w * x) - y) * x));
export const crossBend = (w) => mean(POINTS.map(([x]) => { const p = sigmoid(w * x); return p * (1 - p) * x * x; }));
/** 谷底：斜率是 0 的地方，二分法 */
export const CBEST = (() => { let a = 0, b = 10; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (crossSlope(m) < 0) a = m; else b = m; } return (a + b) / 2; })();
/** 最陡：p(1 − p) 最大是 1/4 */
export const CMAX = mean(POINTS.map(([x]) => x * x)) / 4;
/** 从谷底到 w 的平均陡度。就在谷底时，是那一点的陡度 */
export const meanBend = (w) => (Math.abs(w - CBEST) < 1e-9 ? crossBend(CBEST) : crossSlope(w) / (w - CBEST));
export const crossRun = (lr, n, w = 0) => { const out = [w]; for (let i = 0; i < n; i++) { w -= lr * crossSlope(w); out.push(w); } return out; };
