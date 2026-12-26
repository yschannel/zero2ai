// 4.4 损失函数的来历：标签是抛出来的 → 交叉熵；误差是钟形的 → 平方误差。和 NumPy 对照。
import { MODELS } from '../entropy/math.js';
import { density } from '../gauss/math.js';
import { mean, sum } from '../plot/math.js';
/** 第 2 章末尾的模型，给 6 张新图的正确答案的概率 */
export const RIGHT = MODELS[1].right;
export const LIKELY = RIGHT.reduce((a, b) => a * b, 1);
export const LOGS = RIGHT.map((p) => Math.log(p));
export const CE = -mean(LOGS);
/** 买香蕉：斤数和价钱。价钱 = 斜率 × 斤数 + 误差 */
export const BUY = [[1, 3.6], [1.8, 4.6], [2.5, 8.4], [3.4, 9.6], [4.3, 13.6]], NOISE = 1;
export const errors = (k) => BUY.map(([x, y]) => y - k * x);
export const mse = (k) => mean(errors(k).map((e) => e * e));
export const nll = (k) => -sum(BUY.map(([x, y]) => Math.log(density(y, k * x, NOISE))));
export const BESTK = sum(BUY.map(([x, y]) => x * y)) / sum(BUY.map(([x]) => x * x));
