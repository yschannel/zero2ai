// 3.3 线性回归：两单香蕉外卖，两个权重。数字来自 week3 手算过的那个小例子，和 NumPy 对照。
import cases from './cases.json';
import { dot, mean } from '../plot/math.js';
export const { X, Y } = cases; // 一层一单：斤数、公里数；Y 是总价（元）
export const N = X.length;
export const guessOf = (w) => X.map((x) => dot(x, w));
export const errors = (w) => guessOf(w).map((v, i) => v - Y[i]);
export const loss = (w) => mean(errors(w).map((r) => r * r));
export const columnOf = (j) => X.map((x) => x[j]);
/** 第 j 个权重：每一单一条路，误差 × 特征，再乘 2/n */
export const paths = (w, j) => errors(w).map((r, i) => (2 / N) * r * X[i][j]);
export const grad = (w) => X[0].map((_, j) => paths(w, j).reduce((a, b) => a + b, 0));
export const BEST = [0.6, 2.2];
/** 只看第 2 单、只有一个权重：L = (wx − y)² */
export const ONE = { x: 3, y: 4 };
export const one = (w) => { const r = w * ONE.x - ONE.y; return { r, L: r * r, dLdr: 2 * r, drdw: ONE.x, dLdw: 2 * r * ONE.x }; };
