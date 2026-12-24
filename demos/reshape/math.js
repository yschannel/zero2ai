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
 * frames 是书柜的边框：二维一个框；三维是大框里套几个小框，一层就是一个小书柜。
 */
export function layout(shape, how, width) {
  const n = X.length, inner = shape.at(-1), perLayer = n / shape[0];
  if (how !== 'shelf') {
    const gapAt = (i) => (how === 'line' || !i ? 0 : i % perLayer === 0 ? 16 : i % inner === 0 ? 8 : 0);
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
    return { at, cuts, height: 66, frames: [] };
  }
  const nested = shape.length === 3, pad = 9, gap = 4, h = 38;
  const boxes = nested ? shape[0] : 1, rows = n / inner / boxes, out = nested ? 12 : 0, between = 12;
  const w = Math.min(44, (width - (pad + out) * 2 - gap * (inner - 1)) / inner);
  const boxW = pad * 2 + inner * w + (inner - 1) * gap, boxH = pad * 2 + rows * h + (rows - 1) * gap;
  const top = (b) => out + b * (boxH + between);
  const at = X.map((_, i) => {
    const line = Math.floor(i / inner), b = Math.floor(line / rows);
    return { x: out + pad + (i % inner) * (w + gap), y: top(b) + pad + (line % rows) * (h + gap), w, h };
  });
  const height = top(boxes - 1) + boxH + out;
  const frames = Array.from({ length: boxes }, (_, b) => ({ x: out, y: top(b), w: boxW, h: boxH, small: nested }));
  if (nested) frames.unshift({ x: 0, y: 0, w: boxW + out * 2, h: height, small: false });
  return { at, cuts: [], height, frames };
}

/** 从第 a 个数跳到第 b 个数的弧线和箭头，画在 width 宽、48 高的图里。箭头顺着落下的方向。 */
export function arc(a, b, width) {
  const dir = Math.sign(b - a), x = (i) => ((i + 0.5) / X.length) * width, floor = 46;
  // 起点和落点错开一点，相邻两跳的箭头才不会压在一起
  const p = x(a) + dir * 3, q = x(b) - dir * 3, mid = (p + q) / 2, top = Math.abs(b - a) > 2 ? -16 : 0;
  const turn = Math.atan2(floor - top, q - mid), at = (back, side) => [q - back * Math.cos(turn) - side * Math.sin(turn), floor - back * Math.sin(turn) + side * Math.cos(turn)].map((v) => v.toFixed(1)).join();
  const [ex, ey] = at(6, 0).split(',');
  return { d: `M${p.toFixed(1)} ${floor}Q${mid.toFixed(1)} ${top} ${ex} ${ey}`, tip: [`${q.toFixed(1)},${floor}`, at(9, 4.5), at(9, -4.5)].join(' ') };
}
