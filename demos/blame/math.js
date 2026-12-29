// 3.5 softmax 回归：每个答案一套权重；误差是 P − Y，梯度是误差 × 图，加起来。和 NumPy 对照。
import cases from './cases.json';
import { KNOWN, KNOWN_Y, chances, dot, gradOf } from '../plot/math.js';
import { NEW6 } from '../pairs/math.js';
import { TRUTH } from '../linear/math.js';
import { START } from '../gradient/math.js';
import { MODEL, PARAMS, measure } from '../numeric/math.js';
import { softmax } from '../softmax/math.js';
export const { X, W: SMALL_W, y: SMALL_Y } = cases; // 小例子：三张图，4 个特征，两个答案
/** 第 i 张图的每个得分：W 的第 k 行点乘 X 的第 i 行 */
export const scoresOf = (i, W = SMALL_W) => W.map((w) => dot(w, X[i]));
export const E = X.map((_, i) => softmax(scoresOf(i)).map((p, k) => p - (SMALL_Y[i] === k ? 1 : 0)));
export const column = (T, k) => T.map((row) => row[k]);
/** 下标：i 第几张图，j 第几格，k 第几个答案。G = E.T @ X，E 是 (n, 答案数)，X 是 (n, 格子数) */
export const G = E[0].map((_, k) => X[0].map((_, j) => dot(column(E, k), column(X, j))));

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
/** 误差表用前 4 张新图：ERR[i][k] 是第 i 张图、第 k 个答案的概率减答案 */
export const PICS = NEW6.slice(0, 4);
export const ERR = PICS.map((_, i) => SEEN[i].map((p, k) => p - (TRUTH[i] === k ? 1 : 0)));
/** 第 k 列当比例，把前 upto + 1 张图混起来，还没除以 n */
export const mixed = (k, upto = PICS.length - 1) => PICS[0].map((_, j) => PICS.reduce((s, x, i) => (i > upto ? s : s + ERR[i][k] * x[j]), 0));
export { MODEL, NEW6, TRUTH };
