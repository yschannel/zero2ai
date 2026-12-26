// 5.5 逻辑回归：一条线把两类点分开。和 NumPy 对照。
import cases from './cases.json';
import { mean, sigmoid } from '../plot/math.js';
export const { points: POINTS } = cases; // 每个点：[黄的程度, 软的程度, 熟了没]，前两个已经标准化过
export const prob = ([u, v, b], [x, y]) => sigmoid(u * x + v * y + b);
export const loss = (w, pts) => mean(pts.map((p) => { const q = Math.min(1 - 1e-12, Math.max(1e-12, prob(w, p))); return p[2] ? -Math.log(q) : -Math.log(1 - q); }));
export function grad(w, pts) { const g = [0, 0, 0]; pts.forEach((p) => { const e = (prob(w, p) - p[2]) / pts.length; g[0] += e * p[0]; g[1] += e * p[1]; g[2] += e; }); return g; }
export const step = (w, pts, lr) => { const g = grad(w, pts); return w.map((v, i) => v - lr * g[i]); };
export const accuracy = (w, pts) => mean(pts.map((p) => Number((prob(w, p) >= 0.5) === Boolean(p[2]))));
export const run = (n, pts = POINTS, lr = 0.5) => { let w = [0, 0, 0]; for (let i = 0; i < n; i++) w = step(w, pts, lr); return w; };
