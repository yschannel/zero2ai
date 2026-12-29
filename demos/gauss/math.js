// 4.3 高斯分布：密度、拟合、除以 n 还是 n − 1。和 NumPy 对照。
import cases from './cases.json';
import { mean, random, sum } from '../plot/math.js';
export const { weights: DATA, bias: BIAS } = cases;
export const density = (x, mu, s) => Math.exp(-((x - mu) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
export const logLike = (xs, mu, s) => sum(xs.map((x) => -Math.log(s * Math.sqrt(2 * Math.PI)) - (x - mu) ** 2 / (2 * s * s)));
/** 对数似然的两份：钟太胖扣的，和离得远扣的。ln L = −fat − far */
export const partsOf = (xs, mu, s) => ({ fat: (xs.length / 2) * Math.log(2 * Math.PI * s * s), far: sum(xs.map((x) => (x - mu) ** 2)) / (2 * s * s) });
export const fit = (xs) => { const mu = mean(xs), v = mean(xs.map((x) => (x - mu) ** 2)); return { mu, v, s: Math.sqrt(v) }; };
export const BEST = fit(DATA);
/** 四步搭出公式。t 是第几步，每一步都是一条曲线 */
export const BUILD = [(x) => Math.exp(-x * x), (x, m) => Math.exp(-((x - m) ** 2)), (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s)), density];
export const area = (f, a = -30, b = 40, n = 7000) => { const h = (b - a) / n; let t = 0; for (let i = 0; i < n; i++) t += f(a + (i + 0.5) * h) * h; return t; };
/** 从 AT 克起，宽 h 的一段：概率（面积）、高 × 宽、误差 */
export const AT = 150;
export const slab = (h) => { const p = area((x) => density(x, BEST.mu, BEST.s), AT, AT + h, 400), height = density(AT, BEST.mu, BEST.s); return { p, height, box: height * h, rest: p - height * h }; };
/** 一轮抽 5 根，d 是每根离真正的 μ 多远。S = Ŝ + n(μ̂ − μ)² */
export const MU = 140;
export const splitOf = (d) => { const c = mean(d), all = sum(d.map((v) => v * v)), hat = sum(d.map((v) => (v - c) ** 2)); return { d, c, all, hat, gap: d.length * c * c }; };
/** d 两两相乘，5 × 5 */
export const crossOf = (d) => d.map((a) => d.map((b) => a * b));
/** 从 N(0, σ²=100) 里抽 5 个，算离平均值的平方和 */
export function sampler(seed, size = BIAS.size, s = Math.sqrt(BIAS.var)) {
  const r = random(seed);
  return () => { const xs = Array.from({ length: size }, () => r.normal() * s); return { xs, ...fit(xs) }; };
}
