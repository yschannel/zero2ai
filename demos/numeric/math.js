// 3.2 数值梯度：割线逼近切线，步子太大和太小都不准。和 NumPy 对照。
import cases from './cases.json';
import { NEW6 } from '../pairs/math.js';
import { FRUIT_B, TRUTH } from '../linear/math.js';
import { SMALL } from '../softmax/math.js';
import { CELLS, KNOWN, KNOWN_Y, blankModel, cloneModel, gradOf, lossOf } from '../plot/math.js';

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

/** L = w³ 在 w = 2：量出的斜率拆成 真的斜率 + 弯曲的误差 + 剩下的。往左量，弯曲那一项变号；两边平均，它正好消掉 */
export const partsOf = (e) => ({ real: TRUE, bend: 3 * AT * e, rest: e * e });
/** 切线在 x 处有多高 */
export const tangent = (x) => cube(AT) + TRUE * (x - AT);

/** ε = 10⁻ᵖ 时，中心差分量出的斜率从头数起对了几位（不算负号、0 和小数点） */
export function rightDigits(p) {
  const e = 10 ** -p, truth = EXACT.W[0][PICK].toFixed(12), got = ((moved(e) - moved(-e)) / (2 * e)).toFixed(12);
  return got.slice(0, same(got, truth)).replace(/^-?0?\.?0*/, '').length;
}

/** 3.1 那三张图，从全 0 开始一格一格量：第 i 个参数，两边各挪一下（前 3 × 528 个是 W，最后 3 个是 b） */
export const PARAMS = 3 * CELLS + 3;
const START = blankModel(), cell = (i) => (i < 3 * CELLS ? [START.W[Math.floor(i / CELLS)], i % CELLS] : [START.b, i - 3 * CELLS]);
export function measure(i, e = 1e-5) {
  const [row, k] = cell(i), old = row[k];
  row[k] = old + e;
  const up = lossOf(START, KNOWN, KNOWN_Y);
  row[k] = old - e;
  const down = lossOf(START, KNOWN, KNOWN_Y);
  row[k] = old;
  return (up - down) / (2 * e);
}
