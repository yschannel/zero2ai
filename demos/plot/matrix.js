// 照数学书的样子排的矩阵：方括号里只有数，行边标 i，列上标 j。用在 <svg class="pl fine mx"> 里，样式在 theme/stage0.css 的 .mx。
import { short } from './draw.js';
export const CW = 28, RH = 30;
/** 负数加括号，写进算式里用 */
export const par = (v) => (v < 0 ? `(${short(v)})` : short(v));
/** 一对方括号，里面 rows 行 cols 列，(x, y) 是左上角 */
export const brackets = (x, y, rows, cols, cw = CW) => { const w = cols * cw + 10, h = rows * RH; return `<path class="brk" d="M${x + 5} ${y}H${x}V${y + h}H${x + 5}M${x + w - 5} ${y}H${x + w}V${y + h}H${x + w - 5}"/>`; };
/** 一格数。tone 是颜色 b p y o g n；state：on 点亮，cur 正算到它，key 正好是那一格，far 不相干，off 淡下去 */
export const cell = (tone, x, y, text, state = '', data = '', cw = CW) => `<g class="num t${tone} ${state}" ${data}><rect x="${x + 1}" y="${y + 2}" width="${cw - 2}" height="${RH - 4}" rx="5"/><text x="${x + cw / 2}" y="${y + RH / 2 + 5}" text-anchor="middle">${text}</text></g>`;
export const tag = (x, y, text, state = '', tone = '', anchor = 'middle') => `<text class="mark ${tone} ${state}" x="${x}" y="${y}" text-anchor="${anchor}">${text}</text>`;
/** 点了公式的零件：是它就点亮，不是就淡下去；没点的时候，标出现在的 i、j */
export const state = (lit, name, now) => (lit ? (lit === name && now ? 'on' : 'off') : now ? 'cur' : '');
/** 改一格的状态，不重画，动画才不会断 */
export const paintNum = (g, tone, s) => g.setAttribute('class', `num t${tone} ${s}`);
/** 带 data-pick 的格子能点，键盘也能用 */
export const pickable = (box, go) => {
  const hit = (e) => { const t = e.target.closest('[data-pick]'); if (t) { e.preventDefault(); go(t.dataset); box.querySelector(`[data-pick="${t.dataset.pick}"]`)?.focus?.({ preventScroll: true }); } };
  box.addEventListener('click', hit);
  box.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') hit(e); });
};
/** 底下那行算式也跟着亮：公式的零件 → 算式里的颜色 */
const TONE = { err: 'pk', r: 'pk', e: 'pk', feat: 'bl', xt: 'bl', x: 'bl', weight: 'yl', sum: 'or', grad: 'gn', g: 'gn' };
export const follow = (el, lit) => { el.dataset.lit = TONE[lit] ?? ''; };
