// 3.4 逻辑回归：输出要变成概率；σ 后面接平方误差推不动，接交叉熵正好补回来。和 NumPy 对照。
import cases from './cases.json';
import { sigmoid } from '../plot/math.js';
export const slopeOfSigmoid = (z) => sigmoid(z) * (1 - sigmoid(z));
/** 正确答案是 1。每一种：损失，损失对概率 p 的斜率，损失对得分 z 的斜率（两段相乘） */
export const WAYS = {
  ce: { loss: (z) => Math.log1p(Math.exp(-z)), first: (z) => -1 / sigmoid(z), slope: (z) => sigmoid(z) - 1 },
  mse: { loss: (z) => (sigmoid(z) - 1) ** 2, first: (z) => 2 * (sigmoid(z) - 1), slope: (z) => 2 * (sigmoid(z) - 1) * slopeOfSigmoid(z) }
};
/** 答案 y 是 1 或 0 都能用的交叉熵，和它对得分的斜率：概率减答案 */
export const cross = (y, z) => (y ? Math.log1p(Math.exp(-z)) : Math.log1p(Math.exp(z)));
export const crossSlope = (y, z) => sigmoid(z) - y;
/** 对照：线性回归，得分就是预测，没有 σ */
export const LINEAR = { loss: (z) => (z - 1) ** 2, slope: (z) => 2 * (z - 1) };
/** 两边比赛用的学习率和步数，两边一样 */
export const RACE = { lr: 0.1, steps: 40 };
/** 从 z 出发，每一步停在哪 */
export const trail = (way, z, n = RACE.steps, lr = RACE.lr) => Array.from({ length: n + 1 }, (_, i) => (i ? (z -= lr * way.slope(z)) : z));
/** 从 z 出发走 n 步 */
export const run = (way, z, n, lr = 1) => { for (let i = 0; i < n; i++) z -= lr * WAYS[way].slope(z); return z; };
export const MARKS = [2, 0, -2, -10];
/** 开头的 8 根香蕉，用线性回归画出的线，和逻辑回归训练出的得分 */
export const { ripe: RIPE, line: LINE, fit: FIT } = cases;
export const straight = (x) => LINE[0] * x + LINE[1];
export const scoreOf = (x) => FIT[0] * x + FIT[1];
