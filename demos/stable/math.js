// 2.6 数值稳定性：得分太大太小时会怎样，先减最大值，按层算 softmax。和 NumPy 对照。
import cases from './cases.json';
import { NEW6, each, hide, st } from '../pairs/math.js';
import { FAIR, argmax } from '../linear/math.js';
import { plain } from '../softmax/math.js';

export const { divide: DIVIDE, sets: SETS, O, quiz: QUIZ } = cases;
/** 2.4 里第 4 张新图，画的是香蕉，得分 1133、−1561.5、−332 */
export const PICTURE = NEW6[4], RAW = FAIR[4];
export const divided = (d) => { const o = RAW.map((v) => v / d); return { o, p: plain(o) }; };

/** 减哪个数：不减、最小的、最大的 */
export const WAYS = [() => 0, (o) => Math.min(...o), (o) => Math.max(...o)];
export const attempt = (o, way) => { const z = o.map((v) => v - WAYS[way](o)); return { z, e: z.map(Math.exp), p: plain(z) }; };
export const fine = (p) => p.every(Number.isFinite);

/** float64 装得下的范围：e 的几次方会变成 0、变成 inf */
export const LOW = -745, HIGH = 709, EDGE = 1100;
export const at = (x) => ((x + EDGE) / (2 * EDGE)) * 100;

// 按层算
export const ROW_MAX = O.map((row) => Math.max(...row));
export const SHIFTED = O.map((row, i) => row.map((v) => v - ROW_MAX[i]));
export const E = SHIFTED.map((row) => row.map(Math.exp));
export const ROW_SUM = E.map((row) => row.reduce((a, b) => a + b, 0));
export const P = E.map((row, i) => row.map((v) => v / ROW_SUM[i]));

const GAP = 4, N = 8;
/** 每层找最大 → 往右铺成一整层 → 相减 → 取 exp → 每层求和 → 铺开 → 相除 */
export function rowsScene(W, names) {
  const pitch = Math.min(76, (W - 14) / 4), w = pitch - GAP, h = 30, side = 3 * pitch + 10, wide = Math.min(w, W - side), step = 22 + 2 * (h + GAP) + 14, items = [];
  // from、to：在第几步到第几步看得见；moves 写哪一步起换到哪个位置
  const track = (from, to, moves) => Array.from({ length: N }, (_, n) => { const s = moves.filter(([k]) => k <= n).at(-1)?.[1] ?? moves[0][1]; return n < from || n > to ? hide(s) : s; });
  const f3 = (v) => v.toFixed(3);
  for (const [i] of each(2)) {
    const y = i * step + 22, low = y + h + GAP;
    items.push({ kind: 'name', text: names[i], w: 3 * pitch, h: 18, at: track(0, N, [[0, st(0, y - 22)]]) });
    const one = (v, from, home, cls) => {
      const col = argmax(O[i]), near = st(side, y), start = home === null ? st(col * pitch, y) : st(home, y);
      items.push({ kind: 'num', cls, v, w: wide, h, top: true, at: track(from, from, [[0, start], [from, near]]) });
      for (const [j] of each(3)) items.push({ kind: 'num', cls, v, w, h, at: track(from + 1, from + 1, [[0, near], [from + 1, st(j * pitch, low)], [from + 2, st(j * pitch, y)]]) });
    };
    one(ROW_MAX[i], 1, null, 's');
    one(f3(ROW_SUM[i]), 5, pitch, 's');
    for (const [j] of each(3)) {
      const c = st(j * pitch, y);
      items.push({ kind: 'num', cls: 's', v: O[i][j], w, h, at: track(0, 2, [[0, c]]) });
      items.push({ kind: 'num', cls: 's', v: SHIFTED[i][j], w, h, at: track(3, 3, [[0, c]]) });
      items.push({ kind: 'num', cls: 's', v: f3(E[i][j]), w, h, at: track(4, 6, [[0, c]]) });
      items.push({ kind: j === argmax(P[i]) ? 'out' : 'num', cls: 's', v: f3(P[i][j]), w, h, at: track(7, 7, [[0, c]]) });
    }
  }
  return { pitch: 0, height: 2 * step - 14, items };
}
export { argmax };
