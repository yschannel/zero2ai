// 2.2 距离矩阵：两批图，两两之间的距离。只做计算，和 NumPy 对照。
import cases from './cases.json';
import { FLAT_FRUITS, KNOWN4, SAMPLES, distances, drawing, minus, square, sum } from '../nearest/math.js';

export const { Q, q: COL, x: ROW, timing: TIMING, quiz: QUIZ } = cases;
export const X = KNOWN4;

/** np.sqrt(((Q[:, None, :] - X[None, :, :]) ** 2).sum(axis=2))：第 i 层第 j 格是 Q[i] 和 X[j] 的距离 */
export const distanceMatrix = (A, B) => A.map((a) => distances(B, a));
/** Q[:, None, :] - X[None, :, :] */
export const diff = Q.map((a) => X.map((b) => minus(a, b)));
export const squared = diff.map((table) => table.map(square));
export const sums = squared.map((table) => table.map(sum));
export const D = distanceMatrix(Q, X);

// 开头那张表：六张新图，每张和三张见过的图比
const move = (lines, dy, dx) => lines.map((dots) => dots.map(([y, x]) => [y + dy, x + dx]));
export const NEW6 = [SAMPLES[0], SAMPLES[2], SAMPLES[1], move(SAMPLES[2], 1, 1), move(SAMPLES[0], 1, 1), move(SAMPLES[1], -1, 1)].map(drawing);
export const TABLE = distanceMatrix(NEW6, FLAT_FRUITS);
export const SELF = distanceMatrix(FLAT_FRUITS, FLAT_FRUITS);

/** 一个 float64 占 8 个字节 */
export const bytes = (shape) => shape.reduce((a, b) => a * b, 8);
/** 1 KB 按 1000 字节算 */
export function human(n) {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let k = 0;
  while (n >= 1000 && k < units.length - 1) { n /= 1000; k++; }
  return `${n >= 100 ? Math.round(n) : Math.round(n * 10) / 10} ${units[k]}`;
}
export const CELLS = 528;
export const SIZES = [100, 1000, 10000];
export const RAM = 16e9;
