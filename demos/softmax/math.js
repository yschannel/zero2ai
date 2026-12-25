// 2.5 softmax：把得分变成概率。只做计算，和 NumPy 对照。
import cases from './cases.json';
import { FLAT_FRUITS } from '../nearest/math.js';
import { FRUIT_B, argmax, scores } from '../linear/math.js';
import { hide, st } from '../pairs/math.js';

export const { o: O, shift: SHIFT, quiz: QUIZ } = cases;
const total = (list) => list.reduce((a, b) => a + b, 0);
export const share = (list) => list.map((v) => v / total(list));
/** 正文里的写法：直接取 exp，得分太大会得到 NaN */
export const plain = (o) => share(o.map(Math.exp));
/** 图里用的：先减最大值，结果一样，不会溢出 */
export const softmax = (o) => plain(o.map((v) => v - Math.max(...o)));
export const EXP = O.map(Math.exp);
export const P = softmax(O);

/** 四舍五入成百分比，差的那 1 补给零头最大的，加起来总是 100 */
export function percents(p) {
  const out = p.map((v) => Math.floor(v * 100)), order = p.map((v, j) => [v * 100 - out[j], j]).sort((a, b) => b[0] - a[0]);
  for (let k = 0, left = 100 - total(out); k < left; k++) out[order[k][1]]++;
  return out;
}

// 从香蕉一点点变成苹果，得分除以 500
export const SMALL = 500, STEPS = 10;
export const mixed = (m) => FLAT_FRUITS[0].map((v, k) => Math.round(v + ((FLAT_FRUITS[1][k] - v) * m) / STEPS));
export const small = (x) => scores(FLAT_FRUITS, x, FRUIT_B).map((v) => v / SMALL);

/** 三个得分 → 取 exp，长出三根条 → 拼成一条 → 按比例分 */
export function shareScene(W, names) {
  const H = 28, BAR = 22, TOP = 22, ROW = H + BAR + 18, strip = TOP + 3 * ROW + 22, best = argmax(O), items = [];
  const cols = [68, 130, 202], wide = [48, 58, 56];
  const four = (a, b, c = b, d = c) => [a, b, c, d];
  const show = (s, from) => [0, 1, 2, 3].map((n) => (n < from ? hide(s) : s));
  ['o', 'exp', 'p'].forEach((text, c) => items.push({ kind: 'name', cls: 'mono', text, w: wide[c], h: 18, at: show(st(cols[c], 0), [0, 1, 3][c]) }));
  let left = 0;
  O.forEach((v, j) => {
    const y = TOP + j * ROW, w = (EXP[j] / total(EXP)) * W, o = st(cols[0], y), e = st(cols[1], y), p = st(cols[2], y);
    const row = st(0, y + H + 5), joined = st(left, strip), from = st(cols[2], strip - 3);
    items.push({ kind: 'name', text: names[j], w: 66, h: H, at: show(st(0, y), 0) });
    items.push({ kind: 'num', v, w: wide[0], h: H, at: show(o, 0) });
    items.push({ kind: 'num', v: EXP[j].toFixed(3), w: wide[1], h: H, at: four(hide(o), e) });
    items.push({ kind: 'bar', cls: j === best ? 'best' : `b${j}`, grow: true, flat: true, w, h: BAR, at: four({ ...hide(row), g: 0 }, row, joined) });
    items.push({ kind: j === best ? 'out' : 'num', v: P[j].toFixed(3), w: wide[2], h: H, top: true, at: four(hide(from), hide(from), hide(from), { ...p, d: j * 0.18 }) });
    left += w;
  });
  const label = st(0, strip - 24);
  items.push({ kind: 'name', text: names.sum, w: W, h: 20, at: [hide(label), hide(label), label, hide(label)] });
  items.push({ kind: 'name', text: names.one, w: W, h: 20, at: [hide(label), hide(label), hide(label), label] });
  return { pitch: 0, height: strip + BAR + 4, items };
}
export { argmax };
