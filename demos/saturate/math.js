// 3.4 逻辑回归：输出要变成概率；σ 后面接平方误差推不动，接交叉熵正好补回来。和 NumPy 对照。
import { sigmoid } from '../plot/math.js';
export const slopeOfSigmoid = (z) => sigmoid(z) * (1 - sigmoid(z));
/** 正确答案是 1。每一种：损失，损失对概率 p 的斜率，损失对得分 z 的斜率（两段相乘） */
export const WAYS = {
  ce: { loss: (z) => Math.log1p(Math.exp(-z)), first: (z) => -1 / sigmoid(z), slope: (z) => sigmoid(z) - 1 },
  mse: { loss: (z) => (sigmoid(z) - 1) ** 2, first: (z) => 2 * (sigmoid(z) - 1), slope: (z) => 2 * (sigmoid(z) - 1) * slopeOfSigmoid(z) }
};
/** 从 z 出发走 n 步 */
export const run = (way, z, n, lr = 1) => { for (let i = 0; i < n; i++) z -= lr * WAYS[way].slope(z); return z; };
export const MARKS = [2, 0, -2, -10];
/** 开头的 8 根香蕉：有多黄（0 是平均），熟没熟 */
export const RIPE = [[-2.7, 0], [-1.9, 0], [-1.2, 0], [-0.4, 1], [0.3, 0], [1.1, 1], [1.8, 1], [2.6, 1]];
/** 直线，和压过的线：中间的坡度一样 */
export const straight = (w, x) => 0.5 + w * x;
export const squashed = (w, x) => sigmoid(4 * w * x);
