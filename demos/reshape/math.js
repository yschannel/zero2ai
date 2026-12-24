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

/**
 * 12 个格子摆在哪。how：shelf 摞成书柜，line 排成一排，cut 排成一排再按 shape 切开。
 * 三维时第二刀切得浅一点，格子之间的缝也窄一点。
 */
export function layout(shape, how, width) {
  const n = X.length, inner = shape.at(-1), perRow = n / shape[0];
  if (how !== 'shelf') {
    const gapAt = (i) => (how === 'line' || !i ? 0 : i % perRow === 0 ? 16 : i % inner === 0 ? 8 : 0);
    const extra = X.reduce((s, _, i) => s + gapAt(i), 0), gap = 3;
    const w = Math.min(44, (width - extra - gap * (n - 1)) / n), at = [], cuts = [];
    let x = 0;
    for (let i = 0; i < n; i++) {
      const g = gapAt(i);
      if (g) cuts.push({ x: x + g / 2 - gap / 2, first: g === 16 });
      x += g;
      at.push({ x, y: 14, w, h: 38 });
      x += w + gap;
    }
    return { at, cuts, height: 66, frame: 0 };
  }
  const pad = 9, gap = 4, wide = shape.length === 3 ? 14 : 0, breaks = (perRow / inner - 1) * wide;
  const w = Math.min(44, (width - pad * 2 - gap * (perRow - 1) - breaks) / perRow), h = 38;
  const at = X.map((_, i) => {
    const r = Math.floor(i / perRow), c = i % perRow;
    return { x: pad + c * (w + gap) + (wide ? Math.floor(c / inner) * wide : 0), y: pad + r * (h + gap), w, h };
  });
  return { at, cuts: [], height: pad * 2 + shape[0] * h + (shape[0] - 1) * gap, frame: pad * 2 + perRow * w + (perRow - 1) * gap + breaks };
}
