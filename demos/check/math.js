// 3.6 梯度检验：相对误差，和从它猜出是哪种错。和 NumPy 对照。
import { NEW6 } from '../pairs/math.js';
import { TRUTH } from '../linear/math.js';
import { EXACT, MODEL } from '../numeric/math.js';
import { chances, norm } from '../plot/math.js';
export const relError = (a, b) => norm(a.map((v, i) => v - b[i])) / Math.max(norm(a) + norm(b), 1e-12);
/** 整个梯度差了 k 倍时，相对误差是多少 */
export const byScale = (k) => Math.abs(k - 1) / (Math.abs(k) + 1);
const flat = (g) => [...g.W.flatMap((w) => [...w]), ...g.b];
export const RIGHT = flat(EXACT);
const P = chances(MODEL, NEW6), n = NEW6.length;
const with_ = (error) => { // 换一种算误差的写法，看梯度变成什么
  const W = [0, 1, 2].map(() => new Float64Array(528)), b = new Float64Array(3);
  NEW6.forEach((x, i) => P[i].forEach((p, j) => { const e = error(p, i, j) / n; x.forEach((v, k) => { W[j][k] += e * v; }); b[j] += e; }));
  return flat({ W, b });
};
const y = (i, j) => (TRUTH[i] === j ? 1 : 0);
/** 五份作业：第一份是对的 */
export const CASES = [
  { bug: 'none', grad: RIGHT }, { bug: 'n', grad: RIGHT.map((v) => v * n) }, { bug: 'sign', grad: RIGHT.map((v) => -v) },
  { bug: 'half', grad: RIGHT.map((v) => v / 2) }, { bug: 'label', grad: with_((p) => p) }
].map((c) => ({ ...c, rel: c.bug === 'none' ? null : relError(c.grad, RIGHT) }));
/** 露出来给读者看的几格 */
export const SHOWN = RIGHT.map((v, i) => [Math.abs(v), i]).sort((a, b) => b[0] - a[0]).filter(([v], i, all) => !i || v < all[i - 1][0] - 1e-4).filter((_, i) => i % 2 === 0).slice(0, 4).map(([, i]) => i);
export { n as COUNT };
