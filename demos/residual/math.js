// 3.3 线性回归：两单香蕉外卖，两个权重。数字来自 week3 手算过的那个小例子，和 NumPy 对照。
import cases from './cases.json';
import { dot, mean } from '../plot/math.js';
export const { X, Y } = cases; // 一层一单：斤数、公里数；Y 是总价（元）
export const N = X.length;
export const guessOf = (w) => X.map((x) => dot(x, w));
export const errors = (w) => guessOf(w).map((v, i) => v - Y[i]);
export const loss = (w) => mean(errors(w).map((r) => r * r));
export const BEST = [0.6, 2.2];
/** 第 j 个权重：每一单出一项，误差 × 特征 */
export const terms = (X, r, j) => X.map((x, i) => r[i] * x[j]);
/** 每一项加起来，再乘 2/n，就是 2/n · Xᵀ r 的第 j 格 */
export const gradOf = (X, r) => X[0].map((_, j) => (2 / X.length) * terms(X, r, j).reduce((a, b) => a + b, 0));
/** 大一点的例子：4 单，3 个特征 */
export const BIG = { ...cases.big, r: cases.big.X.map((x, i) => dot(x, cases.big.w) - cases.big.Y[i]) };
/** 只看第 2 单、只有一个权重：L = (wx − y)² */
export const ONE = { x: 3, y: 4 };
export const one = (w) => { const r = w * ONE.x - ONE.y; return { r, L: r * r, dLdr: 2 * r, drdw: ONE.x, dLdw: 2 * r * ONE.x }; };
