// 广播规则的纯计算，等价于 np.broadcast_shapes(a, b)。

/**
 * 把两个 shape 从右往左对齐，逐维判断能不能广播。
 * 返回 { ok, result, columns }：
 *   columns 是对齐后的每一列，从左到右；缺的维度记为 null（相当于补 1）。
 *   每列的 status：'same'（相等）、'stretch'（有一个是 1，被拉伸）、'clash'（对不上）。
 */
export function broadcastShapes(a, b) {
  const n = Math.max(a.length, b.length);
  const pad = (s) => Array(n - s.length).fill(null).concat(s);
  const pa = pad(a);
  const pb = pad(b);
  const columns = pa.map((x, i) => {
    const y = pb[i];
    const xv = x ?? 1;
    const yv = y ?? 1;
    let status;
    let out;
    if (xv === yv) { status = 'same'; out = xv; }
    else if (xv === 1 || yv === 1) { status = 'stretch'; out = Math.max(xv, yv); }
    else { status = 'clash'; out = null; }
    return { a: x, b: y, out, status };
  });
  const ok = columns.every((c) => c.status !== 'clash');
  return { ok, result: ok ? columns.map((c) => c.out) : null, columns };
}

// ---------- 1.6 页面里的例子 ----------
/** 小的那个数组铺开以后，第 r 层第 c 格拿到的是哪个数。kind：one 一个数，row 一排，col 一列 */
export const spreadAt = ({ kind, add }, r, c) => (kind === 'one' ? add[0] : kind === 'row' ? add[c] : add[r]);
export const combine = (grid, view) => grid.map((row, r) => row.map((n, c) => (view.op === '−' ? n - spreadAt(view, r, c) : n + spreadAt(view, r, c))));

const mean = (list) => list.reduce((s, n) => s + n, 0) / list.length;
export const std = (list) => Math.sqrt(mean(list.map((n) => (n - mean(list)) ** 2)));

/** 正方形的坑：按层求了平均，忘了 keepdims */
export const SQUARE = [[1, 2], [10, 20]];
export const SQUARE_MEANS = SQUARE.map(mean);
/** 标准化的三步 */
export const RAW = [[1, 2, 3], [100, 300, 200]];
export const CENTERED = RAW.map((row) => row.map((n) => n - mean(row)));
export const SCALED = CENTERED.map((row) => row.map((n) => n / std(row)));

export const PAIRS = [[[3, 4], [4]], [[3, 4], [3]], [[3, 4], [3, 1]], [[3, 1], [4]], [[2, 3, 4], [3, 1]]];
export const PAIR_QUIZ = [
  [[5, 4], [4]], [[5, 4], [5]], [[5, 4], [5, 1]], [[2, 3], [3, 2]], [[6, 1], [3]], [[4, 2], [4]],
  [[2, 1, 3], [4, 1]], [[2, 4], [2, 2]], [[22, 24], [24]], [[22, 24], [22]]
];
/** 打在香蕉图上的光：一排 24 个（左暗右亮），一列 22 个（上暗下亮） */
export const LIGHT_ROW = Array.from({ length: 24 }, (_, i) => Math.floor(i / 4));
export const LIGHT_COL = Array.from({ length: 22 }, (_, i) => Math.floor(i / 4));
