// 第 3 章起的细线图共用的几笔。颜色用类名：y 黄、g 绿、p 粉、b 蓝、o 橙、n 正文色。样式在 theme/stage0.css 的 .fine。
import { fix } from './math.js';
/** 点了公式的一个零件，没点到的淡下去 */
export const on = (lit, ...names) => (lit && !names.includes(lit) ? ' off' : '');
export const seg = (cls, [x1, y1], [x2, y2]) => `<path class="${cls}" d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}"/>`;
export const word = (cls, x, y, anchor, text) => `<text class="lab ${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}">${text}</text>`;
export const dot = (cls, [x, y], r = 4.5) => `<circle class="${cls}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`;
export const signed = (x, n = 2) => (x > 0 ? '+' : '') + fix(x, n);
/** 去掉多余的 0：2.00 写成 2，0.60 写成 0.6 */
export const short = (x, n = 2) => { const s = fix(x, n); return s.includes('.') ? s.replace(/\.?0+$/, '') : s; };
/** 斜率是 k 的一小段切线，在画面上固定长 2 × len 像素 */
export const tangentAt = (cls, a, x, y, k, len = 34) => { const dx = 1, px = a.X(x + dx) - a.X(x), py = a.Y(y + k * dx) - a.Y(y), s = len / Math.hypot(px, py); return seg(cls, [a.X(x) - px * s, a.Y(y) - py * s], [a.X(x) + px * s, a.Y(y) + py * s]); };
