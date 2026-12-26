// 3.5 梯度的矩阵形式：误差 × 图，加起来。和 NumPy 对照。
import cases from './cases.json';
import { dot } from '../plot/math.js';
export const { E, X } = cases; // 三张 4 格的小图，两个答案
export const column = (T, k) => T.map((row) => row[k]);
/** G = E.T @ X，E 是 (n, 答案数)，X 是 (n, 格子数) */
export const G = E[0].map((_, j) => X[0].map((_, k) => dot(column(E, j), column(X, k))));
export const REAL = [[-2 / 3, 1 / 3, 1 / 3], [1 / 3, -2 / 3, 1 / 3], [1 / 3, 1 / 3, -2 / 3]]; // 权重全是 0 时，三张图对三个答案的误差
