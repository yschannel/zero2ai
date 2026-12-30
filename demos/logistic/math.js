// 5.5 决策边界：一条线把两类点分开。和 NumPy 对照。
import cases from './cases.json';
import { mean, sigmoid } from '../plot/math.js';
export const { points: POINTS, mixed: MIXED } = cases; // 每个点：[黄的程度, 软的程度, 熟了没]，前两个已经标准化过
export const prob = ([u, v, b], [x, y]) => sigmoid(u * x + v * y + b);
export const loss = (w, pts) => mean(pts.map((p) => { const q = Math.min(1 - 1e-12, Math.max(1e-12, prob(w, p))); return p[2] ? -Math.log(q) : -Math.log(1 - q); }));
export function grad(w, pts) { const g = [0, 0, 0]; pts.forEach((p) => { const e = (prob(w, p) - p[2]) / pts.length; g[0] += e * p[0]; g[1] += e * p[1]; g[2] += e; }); return g; }
export const step = (w, pts, lr) => { const g = grad(w, pts); return w.map((v, i) => v - lr * g[i]); };
export const accuracy = (w, pts) => mean(pts.map((p) => Number((prob(w, p) >= 0.5) === Boolean(p[2]))));
export const run = (n, pts = POINTS, lr = 0.5) => { let w = [0, 0, 0]; for (let i = 0; i < n; i++) w = step(w, pts, lr); return w; };
/** 对照用的两堆：去掉唯一夹在对面的那根，能完全分开；再混进 4 根，就分不开了 */
export const APART = POINTS.filter(([x, y]) => !(x === -0.63 && y === 0.32));
export const BLEND = [...APART, ...MIXED];
export const size = ([u, v]) => Math.hypot(u, v);
/** 每 every 步记一次权重 */
export function history(pts, n, every, lr = 0.5) { const out = [[0, 0, 0]]; let w = out[0]; for (let i = 1; i <= n; i++) { w = step(w, pts, lr); if (i % every === 0) out.push(w); } return out; }
/** 笔记里的例子：w = (1, 2)，b = −3 */
export const DEMO = [1, 2, -3];
