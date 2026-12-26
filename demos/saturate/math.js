// 3.4 交叉熵和平方误差：接在 sigmoid 后面，谁会推不动。和 NumPy 对照。
import { sigmoid } from '../plot/math.js';
export const slopeOfSigmoid = (z) => sigmoid(z) * (1 - sigmoid(z));
/** 正确答案是 1。每一种：损失，和损失对得分 z 的斜率 */
export const WAYS = {
  ce: { loss: (z) => Math.log1p(Math.exp(-z)), slope: (z) => sigmoid(z) - 1 },
  mse: { loss: (z) => (sigmoid(z) - 1) ** 2, slope: (z) => 2 * (sigmoid(z) - 1) * slopeOfSigmoid(z) }
};
/** 从 z 出发走 n 步 */
export const run = (way, z, n, lr = 1) => { for (let i = 0; i < n; i++) z -= lr * WAYS[way].slope(z); return z; };
export const MARKS = [2, 0, -2, -10];
