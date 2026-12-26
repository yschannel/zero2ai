// 3.1 梯度：拧一个权重看损失，1584 个都拧一遍，再一步步往下走。和 NumPy 对照。
import { FRUITS, W as COLS } from '../nearest/math.js';
import { NEW6 } from '../pairs/math.js';
import { TRUTH } from '../linear/math.js';
import { CELLS, KNOWN, KNOWN_Y, blankModel, cloneModel, gradOf, guessOf, lossOf, stepDown } from '../plot/math.js';

export const NAMES = FRUITS.map(([name]) => name);
export const START = blankModel();
export const G0 = gradOf(START, KNOWN, KNOWN_Y);
/** 只动香蕉那一层的第 k 个权重，别的都是 0，损失是多少 */
export const lossAt = (k, v, j = 0) => { const m = blankModel(); m.W[j][k] = v; return lossOf(m, KNOWN, KNOWN_Y); };
/** 三个有代表性的格子：香蕉亮、苹果亮、谁都不亮 */
const only = (i) => KNOWN[i].reduce((best, v, k) => (KNOWN.every((x, n) => n === i || !x[k]) && v > (KNOWN[i][best] ?? 0) ? k : best), -1);
export const SPOTS = [only(0), only(1), KNOWN[0].findIndex((_, k) => k > 60 && KNOWN.every((x) => !x[k]))];
export const cellName = (k) => `W[0, ${k}]`;
export const DEAD = Array.from({ length: CELLS }, (_, k) => KNOWN.every((x) => !x[k])).filter(Boolean).length;

export const RATE = 0.001;
/** 从全 0 走 n 步 */
export function walk(n, lr = RATE) {
  const m = cloneModel(START);
  for (let i = 0; i < n; i++) stepDown(m, gradOf(m, KNOWN, KNOWN_Y), lr);
  return m;
}
export const report = (m) => ({ loss: lossOf(m, KNOWN, KNOWN_Y), guess: NEW6.map((q) => guessOf(m, q)) });
export { COLS, NEW6, TRUTH };

// 假想的山谷：两个权重，两个坑，左边的深。只用来看“往哪走”
export const hill = (x, y) => 1.9 - 1.5 * Math.exp(-((x + 1.1) ** 2 + (y + 0.6) ** 2) / 1.3) - 0.95 * Math.exp(-((x - 1.2) ** 2 + (y - 0.9) ** 2) / 0.9) + 0.09 * (x * x + y * y);
export const hillGrad = (x, y, e = 1e-5) => [(hill(x + e, y) - hill(x - e, y)) / (2 * e), (hill(x, y + e) - hill(x, y - e)) / (2 * e)];
export const HILL_STARTS = [[1.9, -1.4], [0.3, 1.9], [-1.9, 1.7], [0.35, 0.05]];
