// 1.1 能点的书柜：从没分过开始，分一次，多一维。只算每个格子、每个框摆在哪。
export const SHAPE = [2, 3, 4];
export const NUMS = '795130264887316094528173';

/** 分了 d 次以后，第 i 个数此刻待在谁的格子里。没分开的数都跟着那一格的第一个。 */
const PER = [24, 12, 4, 1];
export const holder = (i, d) => Math.floor(i / PER[d]) * PER[d];

/**
 * 摆法。二维以内是一张表；分第三次时每格拉成一排，一层就成了一个 (3, 4) 的小书柜。
 * at 是 24 个数的位置，frames 是边框，groups[k] 是 shape 里第 k 个数说的那些部分。
 */
export function layout(d, width) {
  const pad = 9, gap = 4, W = Math.min(width, 420);
  if (d < 3) {
    const rows = d ? 2 : 1, cols = d === 2 ? 3 : 1, h = d ? 72 : 148, w = (W - pad * 2 - gap * (cols - 1)) / cols;
    const at = [...NUMS].map((_, i) => {
      const k = holder(i, d) / PER[d];
      return { x: pad + (k % cols) * (w + gap), y: pad + Math.floor(k / cols) * (h + gap), w, h };
    });
    const height = pad * 2 + rows * h + (rows - 1) * gap;
    const layers = [0, 1].map((r) => ({ x: pad, y: pad + r * (h + gap), w: W - pad * 2, h }));
    return { at, height, size: [40, 28, 24][d], frames: [{ x: 0, y: 0, w: W, h: height }], groups: [layers, at.filter((_, i) => i % 4 === 0)].slice(0, d) };
  }
  const out = 12, between = 12, h = 36, w = Math.min(52, (W - (pad + out) * 2 - gap * 3) / 4);
  const boxW = pad * 2 + w * 4 + gap * 3, boxH = pad * 2 + h * 3 + gap * 2, top = (b) => out + b * (boxH + between);
  const at = [...NUMS].map((_, i) => ({ x: out + pad + (i % 4) * (w + gap), y: top(Math.floor(i / 12)) + pad + (Math.floor(i / 4) % 3) * (h + gap), w, h }));
  const height = top(1) + boxH + out, layers = [0, 1].map((b) => ({ x: out, y: top(b), w: boxW, h: boxH, small: true }));
  const lines = at.filter((_, i) => i % 4 === 0).map((c) => ({ x: c.x, y: c.y, w: w * 4 + gap * 3, h }));
  return { at, height, size: 17, frames: [{ x: 0, y: 0, w: boxW + out * 2, h: height }, ...layers], groups: [layers, lines, at] };
}
