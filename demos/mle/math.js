// 4.2 最大似然估计：取对数，两股力平衡的地方就是最高点。和 NumPy 对照。
/** n 次里 k 次正面的对数似然 */
export const logL = (p, k, n) => (k ? k * Math.log(p) : 0) + (n - k ? (n - k) * Math.log(1 - p) : 0);
/** 和最高点比，矮了多少倍：最高点是 1 */
export const relative = (p, k, n) => Math.exp(logL(p, k, n) - logL(k / n, k, n));
export const HIDDEN = [0.7, 0.35, 0.55, 0.82];
/** 例子：10 次里 7 次正面 */
export const K = 7, N = 10;
export const like = (p) => p ** K * (1 - p) ** (N - K);
/** 对数似然的斜率拆成两份：正面想把 p 往大推，反面想往小推 */
export const pushes = (p) => ({ up: K / p, down: (N - K) / (1 - p), slope: K / p - (N - K) / (1 - p) });
/** n 个 0.5 连乘，和 n 个 log 0.5 相加 */
export const product = (n) => 0.5 ** n;
export const logsum = (n) => n * Math.log(0.5);
