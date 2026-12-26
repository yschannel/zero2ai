// 3.3 链式法则：一个权重动一点，怎么一段一段传到损失。和 NumPy 对照。
import { softmax } from '../softmax/math.js';

/** 一个权重 → 香蕉的得分 → 香蕉的概率 → 损失。x 是图上那一格的数，别的得分固定 */
export const X = 6, OTHERS = [1.2, 0.4], W0 = 0.1;
export const forward = (w) => { const o = w * X, p = softmax([o, ...OTHERS])[0]; return { w, o, p, L: -Math.log(p) }; };
export const NOW = forward(W0);
/** 三段各自放大几倍 */
export const RATES = [X, NOW.p * (1 - NOW.p), -1 / NOW.p];
export const TOTAL = RATES.reduce((a, b) => a * b, 1);

export const push = (o, right) => softmax(o).map((p, j) => p - (j === right ? 1 : 0));
export const lossOfScores = (o, right) => -Math.log(softmax(o)[right]);
export const SCORES = [0.5, 2, 1];
