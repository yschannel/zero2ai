// 2.1 比一比，谁最像：两张图差多远，和一堆图里谁离得最近。只做计算，和 NumPy 对照。
import cases from './cases.json';
import fruits from './fruits.json';
import { BANANA } from '../pixel/math.js';

export const { x: NEW, other: OTHER, X: KNOWN4, quiz: QUIZ } = cases;

export const minus = (a, b) => a.map((n, i) => n - b[i]);
export const square = (a) => a.map((n) => n * n);
export const sum = (a) => a.reduce((s, n) => s + n, 0);
/** np.sqrt(((a - b) ** 2).sum()) */
export const distance = (a, b) => Math.sqrt(sum(square(minus(a, b))));
/** np.sqrt(((X - x) ** 2).sum(axis=1))，X 的每一层是一张图 */
export const distances = (X, x) => X.map((row) => distance(row, x));
/** 最小的在第几个。并列时给最前面的，和 np.argmin 一样 */
export const argmin = (list) => list.indexOf(Math.min(...list));

// ---------- 开头的画板 ----------
export const H = BANANA.length, W = BANANA[0].length;
/** 认识的三张图，顺序和页面上一致 */
export const FRUITS = [['香蕉', BANANA], ['苹果', fruits.apple], ['樱桃', fruits.cherry]];
export const FLAT_FRUITS = FRUITS.map(([, rows]) => rows.flat());
export const blank = () => Array(H * W).fill(0);

const INK = 7;
/** 从 (y0, x0) 画到 (y1, x1)，粗细是 r 格。直接改 pic */
export function stroke(pic, [y0, x0], [y1, x1], r = 1.6) {
  const n = Math.max(1, Math.ceil(Math.hypot(y1 - y0, x1 - x0) * 2));
  for (let i = 0; i <= n; i++) {
    const y = y0 + ((y1 - y0) * i) / n, x = x0 + ((x1 - x0) * i) / n;
    for (let row = Math.max(0, Math.floor(y - r)); row <= Math.min(H - 1, Math.ceil(y + r)); row++) {
      for (let col = Math.max(0, Math.floor(x - r)); col <= Math.min(W - 1, Math.ceil(x + r)); col++) {
        if (Math.hypot(row - y, col - x) <= r) pic[row * W + col] = INK;
      }
    }
  }
  return pic;
}
const ring = (cy, cx, r) => Array.from({ length: 13 }, (_, i) => [cy + r * Math.sin((i * Math.PI) / 6), cx + r * Math.cos((i * Math.PI) / 6)]);
/** 几张现成的手绘：每一笔是一串点 */
export const SAMPLES = [
  [[[3, 20], [8, 19], [13, 14], [16, 8], [16, 3]]],
  [ring(13, 11, 6), ring(13, 11, 3), [[13, 11], [13, 11]], [[6, 11], [3, 13]]],
  [ring(16, 6, 2.2), ring(15, 17, 2.2), [[13, 7], [2, 13], [12, 17]]]
];
export function drawing(lines) {
  const pic = blank();
  lines.forEach((dots) => dots.slice(1).forEach((p, i) => stroke(pic, dots[i], p)));
  return pic;
}
