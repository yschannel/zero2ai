// 4.5 先验：先验 × 似然 = 后验；正则化是一座中心在 0 的钟。和 NumPy 对照。
import { density } from '../gauss/math.js';
import { mean } from '../plot/math.js';
import { BUY, squares } from '../origin/math.js';
/** 先验写成 p^s (1−p)^s，s 越大越相信硬币是公平的，相当于事先看过 s 次正面、s 次反面 */
export const peak = (h, t, s) => (h + s) / (h + t + 2 * s);
/** p^h (1−p)^t，最高点画成 1 */
export const curve = (h, t) => { const at = h + t ? h / (h + t) : 0.5, lg = (p) => (h ? h * Math.log(p) : 0) + (t ? t * Math.log(1 - p) : 0), top = h + t ? lg(Math.min(1 - 1e-12, Math.max(1e-12, at))) : 0; return (p) => Math.exp(lg(p) - top); };
export const DATA = [[3, 0], [7, 3], [70, 30], [700, 300]];
/** 中心在 0 的钟，取负对数：没有 w 的常数，和 w² ÷ 2τ² */
export const bell = (w, t) => density(w, 0, t);
export const penalty = (w, t) => ({ all: -Math.log(bell(w, t)), rest: Math.log(t * Math.sqrt(2 * Math.PI)), sq: (w * w) / (2 * t * t) });
/** 买香蕉的例子：均方误差，加上 λw² */
export const fitLoss = (w) => squares(w) / BUY.length;
export const total = (w, lam) => fitLoss(w) + lam * w * w;
export const bestW = (lam) => mean(BUY.map(([x, y]) => x * y)) / (mean(BUY.map(([x]) => x * x)) + lam);
