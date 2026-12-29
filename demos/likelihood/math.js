// 4.1 似然：同一个式子，固定 p 是概率，固定结果是似然。和 NumPy 对照。
import { sum } from '../plot/math.js';
/** coins 是 1（正）和 0（反）。每一枚各自的概率乘起来 */
export const chance = (coins, p) => coins.reduce((s, c) => s * (c ? p : 1 - p), 1);
export const heads = (coins) => sum(coins);
export const SEEN = [1, 1, 0]; // 正、正、反
/** 抛 3 次的 8 种结果，按正面从多到少排 */
export const ALL8 = [[1, 1, 1], [1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, 0]];
/** 三轮，每轮三次：6 正 3 反 */
export const ROUNDS = [[1, 1, 0], [1, 1, 1], [0, 1, 0]];
const pick = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return r; };
export const FLIPS = 3, PS = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
/** 一行是一个 p，一格是“3 次里几次正面” */
export const TABLE = PS.map((p) => [0, 1, 2, 3].map((k) => pick(FLIPS, k) * p ** k * (1 - p) ** (FLIPS - k)));
