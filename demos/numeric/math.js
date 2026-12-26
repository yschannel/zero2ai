// 3.2 数值梯度：割线逼近切线，步子太大和太小都不准。和 NumPy 对照。
import cases from './cases.json';
import { NEW6 } from '../pairs/math.js';
import { FRUIT_B, TRUTH } from '../linear/math.js';
import { SMALL } from '../softmax/math.js';
import { KNOWN, cloneModel, gradOf, lossOf } from '../plot/math.js';

export const CURVE = cases.curve; // 每个 ε 上，中心差分和前向差分的相对误差，由 NumPy 算好
export const cube = (x) => x ** 3;
export const AT = 2, TRUE = 12;
export const slopes = (e, f = cube, x = AT) => ({ forward: (f(x + e) - f(x)) / e, backward: (f(x) - f(x - e)) / e, central: (f(x + e) - f(x - e)) / (2 * e) });

/** 第 2 章末尾那个模型：W 是见过的图，b 是扣回来的分，都除以 500 */
export const MODEL = { W: KNOWN.map((x) => x.map((v) => v / SMALL)), b: FRUIT_B.map((v) => v / SMALL) };
export const EXACT = gradOf(MODEL, NEW6, TRUTH);
export const PICK = EXACT.W[0].reduce((best, v, k) => (Math.abs(v) > Math.abs(EXACT.W[0][best]) ? k : best), 0);
/** 把一个权重挪 e，损失是多少 */
export const moved = (e, k = PICK) => { const m = cloneModel(MODEL); m.W[0][k] += e; return lossOf(m, NEW6, TRUTH); };
/** 两个小数从头数起，有多长是一样的 */
export const same = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i; };
