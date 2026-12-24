// 1.4 数组变形：换 shape、-1 怎么算、插一个 1、在内存里怎么跳。只做计算。
export const X = [7, 3, 12, 1, 9, 5, 8, 2, 6, 0, 11, 4]; // 和 1.2、1.3 那个书柜是同样的 12 个数

/** 按 reshape 的规则算出新 shape。算不出来就说明原因。 */
export function resolve(size, args) {
  const holes = args.filter((n) => n === -1).length, known = args.reduce((p, n) => (n === -1 ? p : p * n), 1);
  if (holes > 1) return { ok: false, why: 'many' };
  if (holes) return size % known ? { ok: false, why: 'uneven' } : { ok: true, shape: args.map((n) => (n === -1 ? size / known : n)) };
  return known === size ? { ok: true, shape: args } : { ok: false, why: 'size' };
}

export const rowsOf = (list, cols) => Array.from({ length: list.length / cols }, (_, r) => list.slice(r * cols, (r + 1) * cols));

/** 开头拼香蕉：528 个数能排成的宽度 */
export const WIDTHS = [11, 12, 16, 22, 24, 33, 44, 48];

/** np.expand_dims：在第 k 个空位插一个 1 */
export const insertOne = (shape, k) => [...shape.slice(0, k), 1, ...shape.slice(k)];
export const noneCode = (n, k) => `m[${insertOne(Array(n).fill(':'), k).map((v) => (v === 1 ? 'None' : v)).join(', ')}]`;

/** 几种读法：同一排内存，不同的说明。start 和 step 都按“第几个数”算，一个数占 8 个字节。 */
export const READS = [
  { code: 'x', shape: [12], step: [1], start: 0 },
  { code: 'x.reshape(3, 4)', shape: [3, 4], step: [4, 1], start: 0 },
  { code: 'x.reshape(2, 6)', shape: [2, 6], step: [6, 1], start: 0 },
  { code: 'x[::2]', shape: [6], step: [2], start: 0 },
  { code: 'x[::-1]', shape: [12], step: [-1], start: 11 }
];
export const BYTES = 8;
/** 读法里的每一格，对应内存里第几个数 */
export function places({ shape, step, start }) {
  if (shape.length === 1) return [Array.from({ length: shape[0] }, (_, i) => start + i * step[0])];
  return Array.from({ length: shape[0] }, (_, r) => Array.from({ length: shape[1] }, (_, c) => start + r * step[0] + c * step[1]));
}

/** 写 -1 的几道题 */
export const HOLES = [[3, -1], [-1, 6], [-1], [5, -1], [-1, -1]];
/** 考考我：能不能变 */
export const QUIZ = [
  { code: 'x.reshape(4, 3)', args: [4, 3] }, { code: 'x.reshape(5, 2)', args: [5, 2] }, { code: 'x.reshape(2, -1)', args: [2, -1] },
  { code: 'x.reshape(8, -1)', args: [8, -1] }, { code: 'x.reshape(12, 1)', args: [12, 1] }, { code: 'x.reshape(2, 2, 3)', args: [2, 2, 3] },
  { code: 'x.reshape(-1, 1)', args: [-1, 1] }, { code: 'x.reshape(3, 3)', args: [3, 3] }
];
