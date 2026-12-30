// 5.2 正规方程：碗底的两个斜率都是 0。手算用 4 单，数取得整一点。和 NumPy 对照。
import { solve2 } from '../linreg/math.js';
import { mean, sum } from '../plot/math.js';
export const X4 = [1, 2, 4, 5], Y4 = [9, 13, 17, 21];
export const XB = X4.map((x) => [x, 1]);
const dot2 = (a, b) => sum(a.map((v, i) => v * b[i])), col = (k) => XB.map((row) => row[k]);
/** A = XᵀX，c = Xᵀy */
export const A = [0, 1].map((r) => [0, 1].map((k) => dot2(col(r), col(k))));
export const C = [0, 1].map((r) => dot2(col(r), Y4));
export const BEST4 = solve2(A, C);
export const mse4 = (w, b) => mean(X4.map((x, i) => (w * x + b - Y4[i]) ** 2));
export const FLOOR4 = mse4(...BEST4);
/** 两个偏导数：(2/n)(Aw − c) 的两格 */
export const slopes4 = (w, b) => A.map(([p, q], r) => (2 / X4.length) * (p * w + q * b - C[r]));
/** 等高线用：陡度矩阵 (2/n)A */
export const H4 = A.map((row) => row.map((v) => (2 / X4.length) * v));
/** 用列向量看：3 单（1 斤 4 元、1 斤 12 元、4 斤 14 元），每一列是空间里的一个向量 */
export const Y3 = [4, 12, 14], JIN3 = [1, 1, 4], ONE3 = [1, 1, 1], KG3 = JIN3.map((v) => v / 2);
export const BEST3 = solve2([[dot2(JIN3, JIN3), dot2(JIN3, ONE3)], [dot2(ONE3, JIN3), dot2(ONE3, ONE3)]], [dot2(JIN3, Y3), dot2(ONE3, Y3)]);
/** 误差 r = u·p + v·q − y */
export const miss = (p, q, u, v) => p.map((x, i) => u * x + v * q[i] - Y3[i]);
export const inner = dot2;
/** 平面上的坐标：第一轴沿着那列 1，第二轴在平面里和它垂直，第三轴垂直于平面，朝着 y 那边 */
const S3 = Math.sqrt(3), S6 = Math.sqrt(6), S2 = Math.SQRT2;
export const lay = ([a, b, c]) => [(a + b + c) / S3, (2 * c - a - b) / S6, (b - a) / S2];
/** 第一列走了 u 份以后，第二列走几份最好 */
export const rest = (p, q, u) => dot2(q, Y3.map((y, i) => y - u * p[i])) / dot2(q, q);
/** 斤和公斤：u + v/2 等于 4 的都一样好 */
export const KGA = [[dot2(JIN3, JIN3), dot2(JIN3, KG3)], [dot2(KG3, JIN3), dot2(KG3, KG3)]], KGC = [dot2(JIN3, Y3), dot2(KG3, Y3)];
