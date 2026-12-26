// 5.1 线性回归：一条线、平方误差和它的梯度。和 NumPy 对照。5.2 到 5.4 也用这份数据。
import cases from './cases.json';
import { mean, sum } from '../plot/math.js';
export const { x: X, y: Y, km: KM } = cases;
export const N = X.length;
export const errors = (w, b) => X.map((x, i) => w * x + b - Y[i]);
export const mse = (w, b) => mean(errors(w, b).map((e) => e * e));
export const grad = (w, b) => { const e = errors(w, b); return [(2 / N) * sum(e.map((v, i) => v * X[i])), (2 / N) * sum(e)]; };
/** 正规方程，两个未知数直接解 */
export function solve2([[a, b], [c, d]], [p, q]) { const D = a * d - b * c; return [(p * d - b * q) / D, (a * q - c * p) / D]; }
export const BEST = solve2([[sum(X.map((x) => x * x)), sum(X)], [sum(X), N]], [sum(X.map((x, i) => x * Y[i])), sum(Y)]);
export const FLOOR = mse(...BEST);
export const NOBIAS = sum(X.map((x, i) => x * Y[i])) / sum(X.map((x) => x * x));
