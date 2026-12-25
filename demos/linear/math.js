// 2.4 线性层：给每个答案打一个分。只做计算，和 NumPy 对照。
import cases from './cases.json';
import { FLAT_FRUITS, KNOWN4, blank, stroke } from '../nearest/math.js';
import { NEW6, Q, each, hide, st } from '../pairs/math.js';
import { G, XX, dot, squares, times } from '../matmul/math.js';

export const { x: ONE, W, quiz: QUIZ } = cases;
export const argmax = (list) => list.indexOf(Math.max(...list));
/** W @ x + b：一层权重一个得分 */
export const scores = (weights, x, b = weights.map(() => 0)) => weights.map((w, j) => dot(w, x) + b[j]);
export const PRODUCTS = W.map((w) => times(w, ONE));
export const SCORES = scores(W, ONE);

// 直接拿见过的图当权重
export const B4 = XX.map((v) => -v / 2);
export const O4 = G.map((row) => row.map((v, j) => v + B4[j]));
export const FRUIT_B = squares(FLAT_FRUITS).map((v) => -v / 2);
export const PLAIN = NEW6.map((q) => scores(FLAT_FRUITS, q));
export const FAIR = NEW6.map((q) => scores(FLAT_FRUITS, q, FRUIT_B));
/** 六张新图本来画的是什么 */
export const TRUTH = [0, 2, 1, 2, 0, 1];

// 开头：读者自己涂权重
export const brush = (w, from, to, value) => { const mask = stroke(blank(), from, to, 1.3); return w.map((v, k) => (mask[k] ? value : v)); };
/** 一种涂法：只有香蕉亮的格子加分，只有别人亮的格子扣分 */
const [BANANA1, ...OTHERS] = FLAT_FRUITS;
export const ANSWER = BANANA1.map((v, k) => { const others = OTHERS.some((f) => f[k]); return v && !others ? 1 : !v && others ? -1 : 0; });

const GAP = 4, NAME = 20;

/** W @ x：一张图抄三份，每一层乘上自己的权重，再压成一个得分 */
export function scoreScene(width, names) {
  const K = 4, C = W.length, p = Math.min(44, (width - 14) / (2 * K)), s = p - GAP, gapY = p + NAME + 4, right = width - K * p + GAP, wide = 52, items = [];
  const row = (j) => j * gapY + NAME;
  items.push({ kind: 'name', text: names.x, w: K * p, h: NAME, at: [st(0, 0), hide(st(0, 0)), hide(st(0, 0)), hide(st(0, 0))] });
  for (const [j] of each(C)) {
    const label = st(right, j * gapY), one = st(right, row(j));
    items.push({ kind: 'name', text: names.W[j], w: K * p, h: NAME, at: [label, label, label, label] });
    for (const [k] of each(K)) {
      const here = st(right, row(j), k), gone = hide(here);
      items.push({ kind: 'pic', v: ONE[k], w: s, h: s, top: j === 0, at: [st(0, NAME, k), st(0, row(j), k), gone, gone] });
      items.push({ kind: 'w', v: W[j][k], w: s, h: s, at: [here, here, gone, gone] });
      items.push({ kind: 'num', v: PRODUCTS[j][k], w: s, h: s, late: true, at: [gone, gone, here, hide(st(right + (wide - s) / 2, row(j)))] });
    }
    items.push({ kind: j === argmax(SCORES) ? 'out' : 'num', v: SCORES[j], w: wide, h: s, top: true, at: [hide(one), hide(one), hide(one), one] });
  }
  return { pitch: p, height: C * gapY - 4, items };
}

/** Q @ W.T + b：一批图一次打完，b 往下铺，每一行都加上它 */
export function batchScene(width, names) {
  const K = 4, R = Q.length, C = KNOWN4.length, N = 6, p = Math.min(40, (width - 14) / (2 * K), (width - 12 - C * 48 + GAP) / K), s = p - GAP, F = K * p + 12;
  const pc = Math.min(66, (width - F + GAP) / C), wide = pc - GAP, T = 18, base = T + F, step = 2 * p + 12, gapY = p + NAME + 4, right = width - K * p + GAP;
  const items = [], fill = (list) => [...list, ...Array(N - list.length).fill(list.at(-1))], later = (state, d) => ({ ...state, d });
  const colx = (j) => F + j * pc, rowy = (i) => base + i * step, waitY = C * gapY + NAME;
  for (const [i] of each(R)) items.push({ kind: 'name', text: names.Q[i], w: K * p, h: NAME, at: fill([st(0, i * gapY), st(0, i * gapY), hide(st(0, i * gapY))]) });
  for (const [j] of each(C)) {
    const from = st(right, j * gapY), head = st(colx(j) + wide / 2 - 14, 0);
    items.push({ kind: 'name', text: names.W[j], w: K * p, h: NAME, lag: 1 - j / (C - 1), at: fill([from, hide(from)]) });
    items.push({ kind: 'name', text: `W[${j}]`, w: 34, h: T, lag: 1 - j / (C - 1), at: fill([hide(head), head]) });
  }
  items.push({ kind: 'name', text: names.b, w: width, h: NAME, at: fill([st(0, waitY - NAME), st(0, waitY - NAME), hide(st(0, waitY - NAME))]) });
  for (const [i, k] of each(R, K)) { const a = st(0, i * gapY + NAME, k); items.push({ kind: 'pic', v: Q[i][k], w: s, h: s, at: fill([a, a, st(0, rowy(i), k)]) }); }
  for (const [j, k] of each(C, K)) items.push({ kind: 'w', v: KNOWN4[j][k], w: s, h: s, top: true, lag: 1 - j / (C - 1), at: fill([st(right, j * gapY + NAME, k), st(colx(j) + (wide - s) / 2, T, k, 90)]) });
  for (const [i, j] of each(R, C)) {
    const c = st(colx(j), rowy(i)), under = st(colx(j), rowy(i) + p), wait = st(j * pc, waitY), first = st(colx(j), rowy(0) + p);
    items.push({ kind: 'slot', w: wide, h: s, at: fill([hide(c), hide(c), c]) });
    items.push({ kind: j === argmax(G[i]) ? 'out' : 'num', cls: 's', v: G[i][j], w: wide, h: s, late: true, at: [hide(c), hide(c), hide(c), later(c, (i * C + j) * 0.09), c, hide(c)] });
    items.push({ kind: 'w', cls: 's', v: B4[j], w: wide, h: s, top: i === 0, late: true, at: [wait, wait, first, first, under, hide(c)] });
    items.push({ kind: j === argmax(O4[i]) ? 'out' : 'num', cls: 's', v: O4[i][j], w: wide, h: s, top: true, at: [hide(c), hide(c), hide(c), hide(c), hide(c), c] });
  }
  return { pitch: p, height: Math.max(rowy(R - 1) + 2 * p - GAP, waitY + s), items };
}
