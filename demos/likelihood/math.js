// 4.1 似然：同一张表，横着读是概率，竖着读是似然。和 NumPy 对照。
import { sum } from '../plot/math.js';
/** coins 是 1（正）和 0（反）。每一枚各自的概率乘起来 */
export const chance = (coins, p) => coins.reduce((s, c) => s * (c ? p : 1 - p), 1);
export const heads = (coins) => sum(coins);
const pick = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return r; };
export const FLIPS = 3, PS = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
/** 一层是一个 p，一格是“3 次里几次正面” */
export const TABLE = PS.map((p) => [0, 1, 2, 3].map((k) => pick(FLIPS, k) * p ** k * (1 - p) ** (FLIPS - k)));
