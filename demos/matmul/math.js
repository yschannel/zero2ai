// 2.3 点积和矩阵乘法。只做计算，和 NumPy 对照。
import cases from './cases.json';
import { FLAT_FRUITS, KNOWN4, sum } from '../nearest/math.js';
import { D, Q, each, hide, st, sums } from '../pairs/math.js';

export const { timing: TIMING, near: NEAR, gaps: GAPS, shapes: SHAPES, A, B, asks: ASKS } = cases;
export const X = KNOWN4;
export const times = (a, b) => a.map((n, i) => n * b[i]);
/** a @ b，两个都是一维 */
export const dot = (a, b) => sum(times(a, b));
export const transpose = (M) => M[0].map((_, c) => M.map((row) => row[c]));
/** M @ N：第 i 行和第 j 列的点积 */
export const matmul = (M, N) => { const cols = transpose(N); return M.map((row) => cols.map((col) => dot(row, col))); };
export const squares = (M) => M.map((row) => dot(row, row));

export const G = matmul(Q, transpose(X));
export const QQ = squares(Q), XX = squares(X);
/** 开头那张图：香蕉和每一张图的点积 */
export const OVERLAP = FLAT_FRUITS.map((f) => [times(FLAT_FRUITS[0], f), dot(FLAT_FRUITS[0], f)]);

/** 两种写法算同一个距离：先减再平方，和拆开平方再合起来 */
export const direct = (a, b) => Math.sqrt((a - b) * (a - b));
export const expanded = (a, b) => a * a + b * b - 2 * (a * b);

const GAP = 4, NAME = 20;

/** Q @ X.T：X 转成一列一列的，Q 挪到左下角，一行碰一列，得一个数 */
export function matmulScene(W) {
  const K = 4, R = Q.length, C = X.length, p = Math.min(44, (W - 14) / (2 * K)), s = p - GAP, F = K * p + 12, right = W - K * p + GAP, gapY = p + NAME + 4;
  const items = [], N = 8, fill = (list) => [...list, ...Array(N - list.length).fill(list.at(-1))];
  const later = (state, d) => ({ ...state, d });
  for (const [name, M, x, off] of [['Q', Q, 0, 2], ['X', X, right, 1]]) {
    M.forEach((_, n) => { const here = st(x, n * gapY); items.push({ kind: 'name', name, v: n, w: K * p - GAP, h: NAME, lag: 1 - n / (M.length - 1), at: fill(off === 2 ? [here, here, hide(here)] : [here, hide(here)]) }); });
  }
  for (const [i, j] of each(R, C)) items.push({ kind: 'slot', w: s, h: s, at: fill([hide(st(F + j * p, F + i * p)), hide(st(F + j * p, F + i * p)), st(F + j * p, F + i * p)]) });
  for (const [i, k] of each(R, K)) { const a = st(0, i * gapY + NAME, k); items.push({ kind: 'pic', v: Q[i][k], w: s, h: s, at: fill([a, a, st(0, F + i * p, k)]) }); }
  for (const [j, k] of each(C, K)) items.push({ kind: 'pic', v: X[j][k], w: s, h: s, top: true, lag: 1 - j / (C - 1), at: fill([st(right, j * gapY + NAME, k), st(F + j * p, 0, k, 90)]) });
  // 第 0 行抄一份，竖起来，站到第 0 列旁边
  const side = F - p - 6, end = hide(st(F, F, 0, 90));
  for (const [k] of each(K)) {
    const a = st(0, NAME, k), up = st(side, 0, k, 90);
    items.push({ kind: 'pic', v: Q[0][k], w: s, h: s, top: true, at: fill([a, a, st(0, F, k), up, hide(up)]) });
    items.push({ kind: 'num', v: Q[0][k] * X[0][k], w: s, h: s, late: true, at: fill([hide(up), hide(up), hide(up), hide(up), up, end]) });
  }
  const seen = [[0, 0, 5, 0], [0, 1, 6, 0.1], [0, 2, 6, 0.5], [1, 2, 7, 0.1], [1, 1, 7, 0.35], [1, 0, 7, 0.6]];
  for (const [i, j, when, d] of seen) { const c = st(F + j * p, F + i * p); items.push({ kind: 'out', v: G[i][j], w: s, h: s, top: true, at: Array.from({ length: N }, (_, n) => (n < when ? hide(c) : later(c, n === when ? d : 0))) }); }
  const row = (i) => st(-2, F + i * p - 2), col = (j) => st(F + j * p - 2, -2);
  items.push({ kind: 'frame', cls: 'r', w: K * p, h: s + 4, at: [hide(row(0)), hide(row(0)), hide(row(0)), row(0), row(0), row(0), row(0), row(1)] });
  items.push({ kind: 'frame', cls: 'c', w: s + 4, h: K * p, at: [hide(col(0)), hide(col(0)), hide(col(0)), col(0), col(0), col(0), col(2), col(0)] });
  return { pitch: p, height: F + R * p - GAP, items };
}

/** 每张图自己的平方和：每一格平方 → 每一层压成一个数 */
export function normsScene(W) {
  const K = 4, p = Math.min(44, (W - 14) / (2 * K)), s = p - GAP, gapY = p + NAME + 4, wide = 46, items = [];
  for (const [name, M, totals, x] of [['Q', Q, QQ, 0], ['X', X, XX, W - K * p + GAP]]) {
    M.forEach((row, n) => {
      const y = n * gapY + NAME, label = st(x, n * gapY), one = st(x, y);
      items.push({ kind: 'name', name, v: n, w: K * p - GAP, h: NAME, at: [label, label, label] });
      row.forEach((v, k) => {
        const here = st(x, y, k);
        items.push({ kind: 'pic', v, w: s, h: s, at: [here, hide(here), hide(here)] });
        items.push({ kind: 'num', v: v * v, w: s, h: s, late: true, at: [hide(here), here, hide(st(x + (wide - s) / 2, y))] });
      });
      items.push({ kind: name.toLowerCase(), v: totals[n], w: wide, h: s, top: true, at: [hide(one), hide(one), one] });
    });
  }
  return { pitch: p, height: Math.max(Q.length, X.length) * gapY - 4, items };
}

/** 一列 + 一排 − 2G，拼出距离矩阵。label 是开头框住 2G 的那个框上写的字 */
export function assembleScene(W, label = '2 * G') {
  const R = Q.length, C = X.length, tw = 46, th = 24, sign = 13, head = 52, P = Math.min(120, (W - head) / C), H = 3 * (th + 3) + 14, top = th + 14, pitch = tw + 4;
  const items = [], cx = (j) => head + j * P + (P - tw - sign) / 2 + sign, cy = (i) => top + i * H;
  const right = W - C * pitch + 4;
  for (const [i, j] of each(R, C)) {
    const x = cx(j), y = cy(i), mid = st(x - sign / 2, y + (H - 14 - th) / 2, 0, 0, 0), row = (n) => y + n * (th + 3);
    const stay = (s) => [s, mid, mid];
    items.push({ kind: 'q', v: QQ[i], w: tw, h: th, top: j === 0, flat: true, at: [st(0, 0, i), st(0, top, (i * H) / pitch, 90), ...stay(st(x, top, (i * H) / pitch, 90))] });
    items.push({ kind: 'x', v: XX[j], w: tw, h: th, top: i === 0, at: [st(right, 0, j), st(cx(j), 0), ...stay(st(x, row(1)))] });
    const g = st(x, row(2));
    items.push({ kind: 'num', v: 2 * G[i][j], w: tw, h: th, at: [g, g, ...stay(g)] });
    for (const [n, v] of [[1, '+'], [2, '−']]) { const m = st(x - sign, row(n)); items.push({ kind: 'minus', v, w: sign, h: th, at: [hide(m), hide(m), m, hide(m), hide(m)] }); }
    const bw = P - 8, bh = 60, big = st(head + j * P + 4, y + (H - 14 - bh) / 2), no = hide(big);
    items.push({ kind: 'out', v: sums[i][j], w: bw, h: bh, tag: [i, j], late: true, at: [no, no, no, big, no] });
    items.push({ kind: D[i][j] === Math.min(...D[i]) ? 'out' : 'num', v: D[i][j], w: bw, h: bh, tag: [i, j], at: [no, no, no, no, big] });
  }
  // 开头把 2G 框起来，等 Q_sq、X_sq 铺进来再撤掉
  const gy = top + 2 * (th + 3), edge = cx(C - 1) + tw, pad = Math.min(10, W - edge), box = st(cx(0) - pad, gy - pad), text = st(cx(0) - pad, gy - pad - NAME - 2);
  const early = (s) => [s, s, hide(s), hide(s), hide(s)];
  items.push({ kind: 'frame', cls: 'g', w: edge - cx(0) + 2 * pad, h: (R - 1) * H + th + 2 * pad, at: early(box) });
  items.push({ kind: 'name', text: label, w: W - text.x, h: NAME, at: early(text) });
  return { pitch, height: top + R * H - 14 + 12, items };
}
