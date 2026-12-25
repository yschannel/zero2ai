// 2.2 距离矩阵：两批图，两两之间的距离。只做计算，和 NumPy 对照。
import cases from './cases.json';
import { FLAT_FRUITS, KNOWN4, SAMPLES, distances, drawing, minus, square, sum } from '../nearest/math.js';

export const { Q, q: COL, x: ROW, timing: TIMING, quiz: QUIZ } = cases;
export const X = KNOWN4;

/** np.sqrt(((Q[:, None, :] - X[None, :, :]) ** 2).sum(axis=2))：第 i 层第 j 格是 Q[i] 和 X[j] 的距离 */
export const distanceMatrix = (A, B) => A.map((a) => distances(B, a));
/** Q[:, None, :] - X[None, :, :] */
export const diff = Q.map((a) => X.map((b) => minus(a, b)));
export const squared = diff.map((table) => table.map(square));
export const sums = squared.map((table) => table.map(sum));
export const D = distanceMatrix(Q, X);

// 开头那张表：六张新图，每张和三张见过的图比
const move = (lines, dy, dx) => lines.map((dots) => dots.map(([y, x]) => [y + dy, x + dx]));
export const NEW6 = [SAMPLES[0], SAMPLES[2], SAMPLES[1], move(SAMPLES[2], 1, 1), move(SAMPLES[0], 1, 1), move(SAMPLES[1], -1, 1)].map(drawing);
export const TABLE = distanceMatrix(NEW6, FLAT_FRUITS);
export const SELF = distanceMatrix(FLAT_FRUITS, FLAT_FRUITS);

/** 一个 float64 占 8 个字节 */
export const bytes = (shape) => shape.reduce((a, b) => a * b, 8);
/** 1 KB 按 1000 字节算 */
export function human(n) {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let k = 0;
  while (n >= 1000 && k < units.length - 1) { n /= 1000; k++; }
  return `${n >= 100 ? Math.round(n) : Math.round(n * 10) / 10} ${units[k]}`;
}
export const CELLS = 528;
export const SIZES = [100, 1000, 10000];
export const RAM = 16e9;

// ---------- 两段连续的变换：每个小格子在每一步的位置 ----------
// 一个状态：从 (x, y) 出发，沿 a 度的方向走 i 格；o 是不透明度。转动时 a 在变，整条就像绕着第 0 格转。
export const ease = (k) => k * k * (3 - 2 * k);
const clamp = (k) => Math.min(1, Math.max(0, k));
const lerp = (a, b, k) => a + (b - a) * k;
export const place = ({ x, y, i, a }, pitch) => [x + i * pitch * Math.cos((a * Math.PI) / 180), y + i * pitch * Math.sin((a * Math.PI) / 180)];
/**
 * t 从 0 走到最后一步，中间可以是小数。
 * 换数字时旧的先淡出、新的再出现，不会叠成一团；late 的到最后才淡出，看得见它挪到位。
 * lag 是第一步里晚多少才开始动（0 到 1），几条就不会同时转、缠在一起。后面的步骤要错开，就在那个状态里写 d。
 * g 是长度的比例，条形从 0 长出来时用。
 */
export function stateAt({ at, lag = 0, late = false }, t) {
  const n = Math.min(Math.floor(t), at.length - 2), a = at[n], b = at[n + 1];
  const wait = b.d ?? 0, u = n === 0 ? clamp((t - lag * 0.5) / 0.5) : clamp((t - n - wait) / (1 - wait)), k = ease(u);
  const o = a.o === b.o ? a.o : b.o < a.o ? (late ? 1 - clamp((u - 0.75) * 4) : 1 - clamp(u * 1.9)) : clamp((u - 0.4) * 2);
  const kx = a.a === b.a ? k : k * k; // 转的时候先转、后挪，斜着的那一下才不会顶出边框
  return { x: lerp(a.x, b.x, kx), y: lerp(a.y, b.y, k), i: lerp(a.i, b.i, k), a: lerp(a.a, b.a, k), o, g: lerp(a.g ?? 1, b.g ?? 1, k) };
}
export const st = (x, y, i = 0, a = 0, o = 1) => ({ x, y, i, a, o });
export const hide = (s) => ({ ...s, o: 0 });
const GAP = 4, MINUS = 9;
export const each = (...ns) => ns.reduce((all, n) => all.flatMap((v) => Array.from({ length: n }, (_, i) => [...v, i])), [[]]);

/** 一列减一排：并排放着 → q 转成一列 → 各自铺开 → 凑成对 → 相减 */
export function spreadScene(W) {
  const R = COL.length, C = ROW.length, p = Math.min(48, (W - 26) / (2 * C)), s = p - GAP - 2, P = W / C, off = (P - 2 * s - MINUS) / 2, right = W - (C - 1) * p - s;
  const items = [];
  for (const [r, c] of each(R, C)) {
    const y = r * p, mid = c * P + (P - s) / 2;
    items.push({ kind: 'q', v: COL[r], w: s, h: s, top: c === 0, at: [st(0, 0, r), st(0, 0, r, 90), st(c * p, 0, r, 90), st(c * P + off, 0, r, 90), st(mid, 0, r, 90, 0)] });
    items.push({ kind: 'x', v: ROW[c], w: s, h: s, top: r === 0, at: [st(right, 0, c), st(right, 0, c), st(right, y, c), st(c * P + off + s + MINUS, y), st(mid, y, 0, 0, 0)] });
    const m = st(c * P + off + s, y), d = st(mid, y);
    items.push({ kind: 'minus', v: '−', w: MINUS, h: s, at: [hide(m), hide(m), hide(m), m, hide(m)] });
    items.push({ kind: 'out', v: COL[r] - ROW[c], w: s, h: s, at: [hide(d), hide(d), hide(d), hide(d), d] });
  }
  return { pitch: p, height: R * p - GAP, items };
}

/** 换成图：两个独立的书柜 → 每张图竖过来 → 铺开 → 凑成对 → 减 → 平方 → 每条压成一个数 → 开方 */
export function pairScene(W) {
  const A = Q.length, B = X.length, K = X[0].length, p = Math.min(40, (W - 28) / (2 * K)), s = p - GAP, P = W / B, off = (P - 2 * s - MINUS) / 2;
  const tall = K * p + 10, height = A * tall - 10 - GAP, cw = Math.min(56, (W - 28) / (2 * B)), right = W - K * p + GAP, right2 = W - (B - 1) * cw - s, bw = Math.min(84, P - 8), bh = 60;
  // 开头每一层上面都写着是哪张图，层和层分开放，看得出一层就是一张图
  const NAME = 20, gapY = p + NAME + 4, row = (n) => n * gapY + NAME;
  const items = [];
  for (const [name, count, x] of [['Q', A, 0], ['X', B, right]]) {
    for (const [n] of each(count)) {
      const here = st(x, n * gapY);
      items.push({ kind: 'name', name, v: n, w: K * p - GAP, h: NAME, lag: 1 - n / (count - 1), at: [here, ...Array(7).fill(hide(here))] });
    }
  }
  for (const [i, j] of each(A, B)) {
    const y = i * tall, mid = j * P + (P - s) / 2, top = (height - A * 60 - 10 * (A - 1)) / 2;
    for (const [k] of each(K)) {
      const m = st(j * P + off + s, y + k * p), d = st(mid, y, k, 90), flat = st(mid, y + 1.5 * p, 0, 90, 0), no = hide(d);
      items.push({ kind: 'pic', v: Q[i][k], w: s, h: s, top: j === 0, lag: A === 1 ? 0 : 1 - i / (A - 1), at: [st(0, row(i), k), st(0, y, k, 90), st(j * cw, y, k, 90), st(j * P + off, y, k, 90), no, no, no, no] });
      items.push({ kind: 'pic', v: X[j][k], w: s, h: s, top: i === 0, lag: 1 - j / (B - 1), at: [st(right, row(j), k), st(right2 + j * cw, 0, k, 90), st(right2 + j * cw, y, k, 90), st(j * P + off + s + MINUS, y, k, 90), no, no, no, no] });
      items.push({ kind: 'num', v: diff[i][j][k], w: s, h: s, at: [no, no, no, no, d, no, no, no] });
      items.push({ kind: 'num', v: squared[i][j][k], w: s, h: s, late: true, at: [no, no, no, no, no, d, flat, flat] });
      items.push({ kind: 'minus', v: '−', w: MINUS, h: s, at: [hide(m), hide(m), hide(m), m, hide(m), hide(m), hide(m), hide(m)] });
    }
    const c = st(j * P + (P - bw) / 2, y + (K * p - GAP - bh) / 2), last = st(c.x, top + i * (bh + 10)), off2 = hide(c);
    items.push({ kind: 'out', v: sums[i][j], w: bw, h: bh, tag: [i, j], late: true, at: [off2, off2, off2, off2, off2, off2, c, hide(last)] });
    items.push({ kind: D[i][j] === Math.min(...D[i]) ? 'out' : 'num', v: D[i][j], w: bw, h: bh, tag: [i, j], at: [off2, off2, off2, off2, off2, off2, off2, last] });
  }
  return { pitch: p, height, items };
}
