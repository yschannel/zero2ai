// 5.6 训练一个认香蕉的模型：造一堆图，切成训练用和考试用，跑梯度下降。和 NumPy 对照。
import { FLAT_FRUITS, H, SAMPLES, W as WIDE, drawing } from '../nearest/math.js';
import { CELLS, blankModel, chances, gradOf, guessOf, lossOf, mean, random, stepDown } from '../plot/math.js';

const SOURCES = [0, 1, 2].map((k) => [FLAT_FRUITS[k], drawing(SAMPLES[k])]);
/** 挪一挪、调调亮度、撒点噪点。数除以 9，落在 0 到 1 附近 */
export function vary(flat, r) {
  const dy = Math.round((r.next() - 0.5) * 8), dx = Math.round((r.next() - 0.5) * 8), light = 0.6 + r.next() * 0.6, out = new Float64Array(CELLS);
  for (let y = 0; y < H; y++) for (let x = 0; x < WIDE; x++) { const a = y - dy, b = x - dx, v = a >= 0 && a < H && b >= 0 && b < WIDE ? flat[a * WIDE + b] : 0; out[y * WIDE + x] = Math.min(1, Math.max(0, (v * light) / 9 + (r.next() < 0.08 ? r.next() * 0.5 : 0))); }
  return out;
}
export function dataset(n, seed) { const r = random(seed), X = [], y = []; for (let i = 0; i < n; i++) { const k = i % 3; X.push(vary(SOURCES[k][Math.floor(i / 3) % 2], r)); y.push(k); } return { X, y }; }
export const TEST = dataset(150, 99);
export const SIZES = [6, 30, 240];
export const trainSet = (n) => dataset(n, 1);
export const score = (m, { X, y }) => mean(X.map((x, i) => Number(guessOf(m, x) === y[i])));
export const RATE = 0.1;
export { blankModel, chances, gradOf, lossOf, stepDown };
