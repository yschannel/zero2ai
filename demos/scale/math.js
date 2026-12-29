// 5.4 特征缩放：同一件事换个单位，碗就被压扁。和 NumPy 对照。
import { KM, X, Y } from '../linreg/math.js';
import { mean } from '../plot/math.js';
import { eigen } from '../descent/math.js';
import { solve2 } from '../linreg/math.js';
export const std = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((v) => (v - m) ** 2))); };
export const standardize = (a) => { const m = mean(a), s = std(a); return a.map((v) => (v - m) / s); };
export const JIN = X, METER = KM.map((v) => Math.round(v * 1000));
/** 总价减掉平均值，两个特征也减掉平均值，就不用管 b 了。单位缩小 k 倍，数就大 k 倍 */
const center = (a) => { const m = mean(a); return a.map((v) => v - m); };
export const COST = center(X.map((x, i) => Y[i] + 1.5 * KM[i]));
/** 一个特征的陡度：(2/n) Σ x²。数大 k 倍，陡 k² 倍；标准化以后正好是 2 */
export const steepOf = (a) => 2 * mean(a.map((v) => v * v));
export const KM0 = center(KM);
export function setting(k, tidy) {
  const A = tidy ? standardize(JIN) : center(JIN), B = tidy ? standardize(KM) : center(KM).map((v) => v * k), n = A.length;
  const H = [[A, A], [A, B], [B, B]].map(([p, q]) => (2 / n) * p.reduce((s, v, i) => s + v * q[i], 0)), g = [A, B].map((p) => (2 / n) * p.reduce((s, v, i) => s + v * COST[i], 0));
  const M = [[H[0], H[1]], [H[1], H[2]]], dirs = eigen(M), best = solve2(M, g), lr = 1.8 / dirs[0].size;
  const step = ([u, v]) => [u - lr * (M[0][0] * u + M[0][1] * v - g[0]), v - lr * (M[1][0] * u + M[1][1] * v - g[1])];
  let at = [0, 0], steps = 0;
  const path = [at], far = Math.hypot(...best);
  while (Math.hypot(at[0] - best[0], at[1] - best[1]) > far / 100 && steps < 1e6) { at = step(at); steps++; if (path.length < 160) path.push(at); }
  return { best, dirs, lr, path, steps };
}
