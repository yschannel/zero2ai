// 1.5 沿着一个方向算：压哪一维、剩下什么 shape。只做计算。
import { M } from '../shelf/math.js';

const FN = {
  sum: (list) => list.reduce((s, n) => s + n, 0),
  mean: (list) => list.reduce((s, n) => s + n, 0) / list.length,
  max: (list) => Math.max(...list)
};
/** 二维数组沿 axis 压扁。axis 不写（null）就是全部压成一个数。 */
export function reduce(rows, axis, name = 'sum') {
  const f = FN[name];
  if (axis === null) return f(rows.flat());
  return axis === 0 ? rows[0].map((_, c) => f(rows.map((row) => row[c]))) : rows.map((row) => f(row));
}

/** 压完以后的 shape：axes 里的那几维删掉，keep 时换成 1 */
export const shapeAfter = (shape, axes, keep = false) => {
  const gone = new Set(axes.map((a) => (a < 0 ? a + shape.length : a)));
  return keep ? shape.map((n, i) => (gone.has(i) ? 1 : n)) : shape.filter((_, i) => !gone.has(i));
};
/** axis 参数的写法：一个数直接写，几个数写成元组 */
export const axisCode = (axes) => (axes.length === 0 ? '' : axes.length === 1 ? `axis=${axes[0]}` : `axis=(${axes.join(', ')})`);

export const COUNT = M.map((row) => row.map((n) => Number(n > 6)));

/** 考考我：压完是什么 shape。wrong 是两个常见的错答案 */
export const QUIZ = [
  { shape: [3, 4], axes: [0], keep: false, wrong: [[3], [1, 4]] },
  { shape: [5, 2], axes: [1], keep: false, wrong: [[2], [5, 1]] },
  { shape: [2, 3, 4], axes: [1], keep: false, wrong: [[3], [3, 4]] },
  { shape: [2, 3, 4], axes: [-1], keep: false, wrong: [[3, 4], [2, 4]] },
  { shape: [2, 3, 4], axes: [0, 2], keep: false, wrong: [[2, 4], [3, 4]] },
  { shape: [3, 4], axes: [1], keep: true, wrong: [[3], [1, 4]] },
  { shape: [2, 3, 4], axes: [0], keep: true, wrong: [[3, 4], [2, 1, 1]] }
];

/** 压扁动画里 12 个格子的位置。frame 是书柜的边框，out 是压完的结果 */
export function layout(axis, width) {
  const R = M.length, C = M[0].length, pad = 9, gap = 4, h = 40, away = 12;
  const w = Math.min(50, (width - pad * 2 - gap * (C - 1) - away) / (C + 1));
  const x = (c) => pad + c * (w + gap), y = (r) => pad + r * (h + gap);
  const frame = { w: x(C - 1) + w + pad, h: y(R - 1) + h + pad };
  const right = frame.w + away, below = frame.h + away;
  const at = M.flatMap((row, r) => row.map((_, c) => ({ x: x(c), y: y(r), w, h })));
  const out = axis === 0 ? M[0].map((_, c) => ({ x: x(c), y: below, w, h })) : axis === 1 ? M.map((_, r) => ({ x: right, y: y(r), w, h })) : [{ x: right, y: below, w, h }];
  const goal = (i) => out[axis === 0 ? i % C : axis === 1 ? Math.floor(i / C) : 0];
  return { at, out, goal, frame, height: below + h };
}
