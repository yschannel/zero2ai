// 3.5 softmax 回归：每个答案一套权重；误差是 P − Y，梯度是误差 × 图，加起来。和 NumPy 对照。
import cases from './cases.json';
import { KNOWN, KNOWN_Y, chances, dot, gradOf } from '../plot/math.js';
import { NEW6 } from '../pairs/math.js';
import { TRUTH } from '../linear/math.js';
import { START } from '../gradient/math.js';
import { MODEL, PARAMS, measure } from '../numeric/math.js';
import { softmax } from '../softmax/math.js';
export const { E, X } = cases; // 三张 4 格的小图，两个答案
export const column = (T, k) => T.map((row) => row[k]);
/** G = E.T @ X，E 是 (n, 答案数)，X 是 (n, 格子数) */
export const G = E[0].map((_, j) => X[0].map((_, k) => dot(column(E, j), column(X, k))));
export const REAL = [[-2 / 3, 1 / 3, 1 / 3], [1 / 3, -2 / 3, 1 / 3], [1 / 3, 1 / 3, -2 / 3]]; // 权重全是 0 时，三张图对三个答案的误差

/** 一张图：损失对三个得分的梯度，概率减答案 */
export const push = (o, right) => softmax(o).map((p, j) => p - (j === right ? 1 : 0));
export const lossOfScores = (o, right) => -Math.log(softmax(o)[right]);
export const SCORES = [0.5, 2, 1];

/** 逐个量，和用公式，各算一遍 1587 个偏导数：各花了几毫秒，最多差多少 */
export function compare(clock = () => performance.now(), times = 40) {
  const a = clock(), slow = Array.from({ length: PARAMS }, (_, i) => measure(i)), b = clock();
  let g;
  for (let k = 0; k < times; k++) g = gradOf(START, KNOWN, KNOWN_Y);
  const c = clock(), fast = [...g.W.flatMap((w) => [...w]), ...g.b];
  return { slow: b - a, fast: (c - b) / times, gap: Math.max(...slow.map((v, i) => Math.abs(v - fast[i]))) };
}
/** 第 2 章末尾的模型，看 6 张新图 */
export const SEEN = chances(MODEL, NEW6);
export { NEW6, TRUTH };
