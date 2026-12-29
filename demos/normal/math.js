// 5.2 正规方程：碗底的两个斜率都是 0。手算用 4 单，数取得整一点。和 NumPy 对照。
import { solve2 } from '../linreg/math.js';
import { mean, sum } from '../plot/math.js';
export const X4 = [1, 2, 4, 5], Y4 = [9, 13, 17, 21];
export const XB = X4.map((x) => [x, 1]);
const dot2 = (a, b) => sum(a.map((v, i) => v * b[i])), col = (k) => XB.map((row) => row[k]);
/** A = XᵀX，c = Xᵀy */
export const A = [0, 1].map((r) => [0, 1].map((k) => dot2(col(r), col(k))));
export const C = [0, 1].map((r) => dot2(col(r), Y4));
export const BEST4 = solve2(A, C);
export const mse4 = (w, b) => mean(X4.map((x, i) => (w * x + b - Y4[i]) ** 2));
export const FLOOR4 = mse4(...BEST4);
/** 两个偏导数：(2/n)(Aw − c) 的两格 */
export const slopes4 = (w, b) => A.map(([p, q], r) => (2 / X4.length) * (p * w + q * b - C[r]));
/** 等高线用：陡度矩阵 (2/n)A */
export const H4 = A.map((row) => row.map((v) => (2 / X4.length) * v));
/** 同一个斤数写了两列，一列按斤，一列按公斤（正好是一半）：两个方程是同一个，碗变成一条沟 */
export const twin = (u, v) => mean(X4.map((x, i) => (u * x + (v * x) / 2 - Y4[i]) ** 2));
/** 沟底：u + v/2 等于这个数的，都一样好 */
export const RIDGE = C[0] / A[0][0];
