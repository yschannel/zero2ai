// 5.2 正规方程：碗底的梯度是 0。和 NumPy 对照。
import { BEST, KM, N, X, Y, mse } from '../linreg/math.js';
import { mean } from '../plot/math.js';
export { BEST, mse };
/** 同一列写两遍（斤，和换算成公斤），没有配送费那一列：碗变成一条沟 */
const MID = [mean(X), mean(Y)];
export const twin = (u, v) => mean(X.map((x, i) => (u * (x - MID[0]) + (v * (x - MID[0])) / 2 - (Y[i] - MID[1])) ** 2));
/** 沟底：u + v/2 等于这个数的都一样好 */
export const RIDGE = X.reduce((s, x, i) => s + (x - MID[0]) * (Y[i] - MID[1]), 0) / X.reduce((s, x) => s + (x - MID[0]) ** 2, 0);
export { KM, N };
