// 拍扁香蕉：每个数字在动画里走到哪里。只做纯计算，不碰界面。
// 求和和 shape 直接用 axis demo 里已经和 NumPy 对照过的函数。
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
export const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };

/**
 * 第 r 行 c 列的数字，在动画进度 k（0~1）时的位置，单位是格子。
 * axis=0 往下落到第 rows 行，axis=1 往右落到第 cols 列；离终点近的先到。
 * done 是它走完了多少。
 */
export function flyTo(r, c, [rows, cols], axis, k) {
  const wait = axis === 0 ? (rows - 1 - r) / rows : (cols - 1 - c) / cols;
  const done = smooth(0, 1, clamp(k * 1.6 - wait * 0.6, 0, 1));
  return axis === 0 ? { r: r + (rows - r) * done, c, done } : { r, c: c + (cols - c) * done, done };
}
