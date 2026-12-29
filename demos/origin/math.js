// 4.4 损失函数的来历：答案是抛出来的 → 交叉熵；误差是钟形的 → 平方误差。和 NumPy 对照。
import { MODELS } from '../entropy/math.js';
import { density } from '../gauss/math.js';
import { mean, sigmoid, sum } from '../plot/math.js';
import { FIT, RIPE } from '../saturate/math.js';
const times = (a) => a.reduce((x, y) => x * y, 1);
/** 开头：第 2 章的两个模型（没加偏置、加了偏置），给 6 张新图的正确答案的概率 */
export const TWO = MODELS.map(({ right }) => ({ right, like: times(right), ce: -mean(right.map(Math.log)) }));
/** 一个答案的概率：指数当开关 */
export const either = (y, p) => ({ yes: p ** y, no: (1 - p) ** (1 - y), all: p ** y * (1 - p) ** (1 - y) });
/** 3.4 那 8 根香蕉。得分 z = a(x − c)，c 是分界 */
export { RIPE };
export const TOP = { a: FIT[0], c: -FIT[1] / FIT[0] };
export const own = (a, c) => RIPE.map(([x, y]) => either(y, sigmoid(a * (x - c))).all);
export const score = (a, c) => { const p = own(a, c), logs = sum(p.map(Math.log)); return { p, like: times(p), logs, ce: -logs / p.length }; };
/** 买香蕉：斤数和价钱。价钱 = w × 斤数 + 误差 */
export const BUY = [[1, 3.6], [1.8, 4.6], [2.5, 8.4], [3.4, 9.6], [4.3, 13.6]];
export const errors = (w) => BUY.map(([x, y]) => y - w * x);
export const squares = (w) => sum(errors(w).map((e) => e * e));
export const nll = (w, s = 1) => -sum(BUY.map(([x, y]) => Math.log(density(y, w * x, s))));
/** 负对数似然里和 w 无关的那一项 */
export const fixed = (s) => (BUY.length / 2) * Math.log(2 * Math.PI * s * s);
export const BESTW = sum(BUY.map(([x, y]) => x * y)) / sum(BUY.map(([x]) => x * x));
