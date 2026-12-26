// 4.3 高斯分布：密度、拟合、除以 n 还是 n − 1。和 NumPy 对照。
import cases from './cases.json';
import { mean, random, sum } from '../plot/math.js';
export const { lengths: DATA, bias: BIAS } = cases;
export const density = (x, mu, s) => Math.exp(-((x - mu) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
export const logLike = (xs, mu, s) => sum(xs.map((x) => -Math.log(s * Math.sqrt(2 * Math.PI)) - (x - mu) ** 2 / (2 * s * s)));
export const fit = (xs) => { const mu = mean(xs), v = mean(xs.map((x) => (x - mu) ** 2)); return { mu, v, s: Math.sqrt(v) }; };
export const BEST = fit(DATA);
/** 四步搭出公式。t 是第几步，每一步都是一条曲线 */
export const BUILD = [(x) => Math.exp(-x * x), (x, m) => Math.exp(-((x - m) ** 2)), (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s)), density];
export const area = (f, a = -30, b = 40, n = 7000) => { const h = (b - a) / n; let t = 0; for (let i = 0; i < n; i++) t += f(a + (i + 0.5) * h) * h; return t; };
/** 从 N(0, σ²=4) 里抽 5 个，算离平均值的平方和 */
export function sampler(seed, size = BIAS.size, s = Math.sqrt(BIAS.var)) {
  const r = random(seed);
  return () => { const xs = Array.from({ length: size }, () => r.normal() * s); return { xs, ...fit(xs) }; };
}
