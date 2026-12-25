// 2.7 交叉熵：正确答案的概率越小，损失越大。只做计算，和 NumPy 对照。
import cases from './cases.json';
import { each, hide, st } from '../pairs/math.js';
import { FAIR, PLAIN, TRUTH, argmax } from '../linear/math.js';
import { SMALL, softmax } from '../softmax/math.js';

export const { P, answers: ANSWERS, marks: MARKS, quiz: QUIZ } = cases;
export const loss = (p) => -Math.log(p);
export const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
/** 每张图的损失，只看正确答案那一格 */
export const losses = (rows, answers) => rows.map((p, i) => loss(p[answers[i]]));

// 开头：分给香蕉百分之 n，剩下的大约七成给苹果，其余给樱桃。都是整数，显示出来加起来正好是 1
export const spread = (n) => { const apple = Math.round((100 - n) * 0.7); return [n, apple, 100 - n - apple].map((v) => v / 100); };

// 动画：一步步算
export const Y = ANSWERS.map((a) => [0, 1, 2].map((j) => (j === a ? 1 : 0)));
export const LOGS = P.map((row) => row.map(loss));
export const KEPT = LOGS.map((row, i) => row.map((v, j) => v * Y[i][j]));
export const LOSSES = losses(P, ANSWERS);

// 2.4 那 6 张新图，得分除以 500：没加 b、加上 b
const chance = (scores) => scores.map((row) => softmax(row.map((v) => v / SMALL)));
export const MODELS = [PLAIN, FAIR].map((scores) => {
  const table = chance(scores), each6 = losses(table, TRUTH);
  return { right: table.map((p, i) => p[TRUTH[i]]), losses: each6, mean: mean(each6), hits: table.filter((p, i) => argmax(p) === TRUTH[i]).length };
});

const GAP = 4, N = 5;
/** P 取负的对数 → 和 Y 相乘，只剩正确答案那格 → 每层加起来 → 求平均 */
export function lossScene(W, names) {
  const pitch = Math.min(76, (W - 14) / 4), w = pitch - GAP, h = 30, side = 3 * pitch + 10, wide = Math.min(w, W - side), step = 22 + 2 * (h + GAP) + 14, items = [];
  const f3 = (v) => (v === 0 ? '0' : v.toFixed(3)), top = (i) => i * step + 22, middle = (top(0) + top(1)) / 2;
  const show = (from, to, s, last = s) => Array.from({ length: N }, (_, n) => (n < from ? hide(s) : n > to ? hide(last) : s));
  for (const [i] of each(2)) {
    const y = top(i);
    items.push({ kind: 'name', text: names[i], w: 3 * pitch, h: 18, at: show(0, N, st(0, y - 22)) });
    for (const [j] of each(3)) {
      const c = st(j * pitch, y), low = st(j * pitch, y + h + GAP);
      items.push({ kind: 'num', cls: 's', v: P[i][j].toFixed(1), w, h, at: show(0, 0, c) });
      items.push({ kind: 'num', cls: 's', v: f3(LOGS[i][j]), w, h, at: show(1, 1, c) });
      items.push({ kind: Y[i][j] ? 'out' : 'num', cls: 's', v: Y[i][j], w, h, top: true, at: show(0, 1, low, c) });
      items.push({ kind: 'num', cls: 's', v: f3(KEPT[i][j]), w, h, at: show(2, 2, c, st(side, y)) });
    }
    items.push({ kind: 'num', cls: 's', v: f3(LOSSES[i]), w: wide, h, top: true, at: show(3, 3, st(side, y), st(side, middle)) });
  }
  items.push({ kind: 'out', cls: 's', v: f3(mean(LOSSES)), w: wide, h, top: true, at: show(4, 4, st(side, middle)) });
  return { pitch: 0, height: 2 * step - 14, items };
}
export { TRUTH, argmax };
