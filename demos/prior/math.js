// 4.5 先验：看数据之前的信念，和数据拔河。和 NumPy 对照。
/** 先验写成 p^s (1−p)^s，s 越大越相信硬币是公平的，相当于事先看过 s 次正面、s 次反面 */
export const peak = (h, t, s) => (h + s) / (h + t + 2 * s);
/** 曲线按最高点归成 1，方便放在一起看 */
export const curve = (h, t) => { const at = h + t ? h / (h + t) : 0.5, lg = (p) => (h ? h * Math.log(p) : 0) + (t ? t * Math.log(1 - p) : 0), top = h + t ? lg(Math.min(1 - 1e-12, Math.max(1e-12, at))) : 0; return (p) => Math.exp(lg(p) - top); };
export const DATA = [[3, 0], [7, 3], [70, 30], [700, 300]];
