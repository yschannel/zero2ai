// 第 1 章每节开头那根香蕉：同一张数字图，裁、抠、换队形、压扁、加亮。只做计算。
import img from '../flatten/banana.json';
import { apple } from '../nearest/fruits.json';

/** 和 1.5 拍扁的是同一根香蕉，只裁掉下面的空行。 */
export const BANANA = img.slice(0, 22);
export const SHAPE = [BANANA.length, BANANA[0].length];

export const crop = (rows, [[a, b], [c, d]]) => rows.slice(a, b).map((row) => row.slice(c, d));
export const cropCode = ([[a, b], [c, d]]) => `banana[${a}:${b}, ${c}:${d}]`;
export const CROPS = [
  { name: '香蕉把', cut: [[0, 8], [17, 23]] },
  { name: '香蕉尖', cut: [[14, 19], [0, 8]] },
  { name: '香蕉肚', cut: [[14, 20], [8, 16]] }
];

/** banana > 0 */
export const mask = (rows) => rows.map((row) => row.map((n) => n > 0));
/** banana[banana > 0] = 9 */
export const brighten = (rows) => rows.map((row) => row.map((n) => (n > 0 ? 9 : n)));

export function reshape(rows, cols) {
  const flat = rows.flat();
  return Array.from({ length: flat.length / cols }, (_, r) => flat.slice(r * cols, (r + 1) * cols));
}
export const sumRows = (rows) => rows[0].map((_, c) => rows.reduce((s, row) => s + row[c], 0));
/** banana + n：每一格都加上同一个数，整张图变亮 */
export const addAll = (rows, k) => rows.map((row) => row.map((n) => n + k));

// ---------- 画成图 ----------
const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`;
/** 0 到 9 对应的颜色，底色固定是深色，日间版里也是“数越大越亮” */
export const cellColor = (n) => mix([20, 18, 12], [255, 222, 100], Math.min(n, 9) / 9);
export const digitColor = (n) => mix([112, 105, 84], [255, 222, 100], Math.min(n, 9) / 9);

/** 四格小图里的一格：底色就是亮度，数字写在上面 */
export const px = (n) => `<span class="px" style="background:${cellColor(n)};color:${n > 5 ? '#14120C' : '#FFF'}">${n}</span>`;
/** 不是图的数：差、平方这些 */
export const num = (cls) => (n) => `<span class="${cls}">${String(n).replace('-', '−')}</span>`;

/** 数字图画成 SVG 字符串。颜色一样的相邻格子合成一条，0 就是底色，不画。 */
export function svg(rows, color = cellColor) {
  const h = rows.length, w = rows[0].length;
  let out = '';
  rows.forEach((row, y) => {
    for (let x = 0; x < w;) {
      let end = x + 1;
      while (end < w && row[end] === row[x]) end++;
      if (row[x]) out += `<rect x="${x}" y="${y}" width="${end - x}" height="1" fill="${color(row[x])}"/>`;
      x = end;
    }
  });
  return `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${out}</svg>`;
}

// 第 3 到 5 章的小图：几条线、几个块，都画在 10×10 里
const C = cellColor, dash = (d, n, w = 0.6, more = '') => `<path d="${d}" fill="none" stroke="${C(n)}" stroke-width="${w}" stroke-linecap="round" ${more}/>`, ball = (x, y, r = 0.9, n = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C(n)}"/>`;
const PURPLE = '#9682FF';
const SMALL_PICS = {
  slope: () => dash('M0.8 1.5C3 9.5 5.5 9.8 9.2 5.5', 5) + dash('M0.9 2.2L4 8.2', 9) + ball(2.2, 4.8),
  nudge: () => dash('M0.8 9C4 8.6 7 6 9 1', 4) + dash('M2.4 9.2L8.8 2.6', 9) + ball(4, 7.6, 0.8) + ball(8, 3.4, 0.8),
  chain: () => [1.9, 5, 8.1].map((x, i) => `<circle cx="${x}" cy="5" r="1.7" fill="none" stroke="${C(4 + i * 2.5)}" stroke-width="0.8"/>`).join(''),
  flat: () => dash('M0.6 2.2H4C6 2.2 6.4 8.6 9.4 8.6', 5) + ball(1.8, 1.3),
  mix: () => [[2, 1.6, 9], [5, 1.6, 5], [8, 1.6, 3]].map(([x, y, n]) => `<rect x="${x - 1.2}" y="${y - 1}" width="2.4" height="2.4" rx="0.3" fill="${C(n)}"/>${dash(`M${x} 3.6L5 5.6`, 4, 0.35)}`).join('') + `<rect x="3.2" y="5.8" width="3.6" height="3.6" rx="0.4" fill="${C(8)}"/>`,
  check: () => `<circle cx="4.2" cy="4.2" r="2.9" fill="none" stroke="${C(6)}" stroke-width="0.8"/>` + dash('M6.5 6.5L9.2 9.2', 6, 1) + dash('M2.9 4.3L3.9 5.3L5.6 3.1', 9, 0.6),
  coin: () => `<circle cx="5" cy="5" r="3.9" fill="${C(8)}"/><circle cx="5" cy="5" r="2.8" fill="none" stroke="#14120C" stroke-width="0.4"/><text x="5" y="6.5" text-anchor="middle" font-size="4" font-weight="700" fill="#14120C">?</text>`,
  peak: () => dash('M0.8 9C4 9 4.6 2.4 5.6 2.4S7.6 9 9.2 9', 5) + ball(5.6, 2.2),
  bell: () => dash('M0.6 8C3.4 8 3.6 1.8 5 1.8S6.6 8 9.4 8', 9) + [2.6, 4.2, 5.1, 6, 7.6].map((x) => ball(x, 9, 0.45, 6)).join(''),
  origin: () => ball(2, 2.4, 1.1, 6) + ball(2, 7.6, 1.1, 6) + dash('M3.4 2.8L6.6 4.6M3.4 7.2L6.6 5.4', 4) + ball(7.9, 5, 1.4),
  tug: () => dash('M0.6 9C3 9 3 3 4 3S5.4 9 7 9', 4) + dash('M3.6 9C6 9 7 1.6 9.4 1.2', 5) + dash('M5.6 9.4V2', 9, 0.6, 'stroke-dasharray="1 1"'),
  fit: () => dash('M0.8 8.6L9.2 2', 9) + [[2, 6.2], [3.6, 7.6], [5.6, 3.6], [7.6, 4.8]].map(([x, y]) => ball(x, y, 0.65, 6)).join(''),
  bowl: () => dash('M0.8 1.4C2 11.4 8 11.4 9.2 1.4', 5) + `<ellipse cx="5" cy="1.5" rx="4.2" ry="0.9" fill="none" stroke="${C(4)}" stroke-width="0.4"/>` + ball(5, 8.1),
  hops: () => dash('M0.8 1.4C2 11.4 8 11.4 9.2 1.4', 4) + dash('M1.4 3.4L8.2 4.8L2.8 6.6L6.6 8', 9, 0.5) + ball(6.6, 8, 0.7),
  scale: () => `<ellipse cx="5" cy="2.6" rx="4.4" ry="1" fill="none" stroke="${C(5)}" stroke-width="0.5"/><circle cx="5" cy="7" r="2.3" fill="none" stroke="${C(9)}" stroke-width="0.6"/>`,
  split: () => dash('M1 2L9 8.4', 9) + [[6, 2], [8, 3.4], [7.6, 5.4]].map(([x, y]) => ball(x, y, 0.75, 9)).join('') + [[2, 5], [3.6, 7.6], [1.8, 8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.75" fill="${PURPLE}"/>`).join('')
};

/** 入口页每一节的小图：这一节对香蕉做了什么。 */
export function thumb(name) {
  if (name === 'digits') {
    const zoom = crop(BANANA, [[5, 9], [18, 22]]);
    return `<svg viewBox="0 0 4 4" aria-hidden="true">${zoom.flatMap((row, y) => row.map((n, x) => `<text x="${x + 0.5}" y="${y + 0.82}" text-anchor="middle" font-size="0.9" font-weight="700" fill="${digitColor(n)}">${n}</text>`)).join('')}</svg>`;
  }
  if (name === 'crop') return svg(crop(BANANA, CROPS[0].cut));
  if (name === 'mask') return svg(mask(BANANA), () => '#ECEBE4');
  if (name === 'reshape') return svg(reshape(BANANA, 44));
  if (name === 'sum') {
    const s = sumRows(BANANA), top = Math.max(...s);
    return svg(Array(3).fill(s.map((n) => (n * 9) / top))); // 只有一排，画粗一点才看得见
  }
  if (name === 'bright') return svg(brighten(BANANA));
  if (name === 'compare') return svg([...BANANA.map((row, y) => [...row, 0, 0, ...apple[y]])]);
  if (name === 'table') {
    const near = [[9, 3, 2], [2, 3, 9], [3, 9, 2], [9, 2, 3]]; // 每一层里最近的那格最亮
    return `<svg viewBox="-0.2 -0.2 3.3 4.3" aria-hidden="true">${near.flatMap((row, y) => row.map((n, x) => `<rect x="${x}" y="${y}" width="0.88" height="0.88" rx="0.12" fill="${cellColor(n)}"/>`)).join('')}</svg>`;
  }
  if (name === 'code') {
    // 几行缩进的代码，最后一行是 return
    return `<svg viewBox="0 0 10 10" aria-hidden="true">${[[0.6, 1.2, 6, 5], [1.8, 3.4, 5, 3], [1.8, 5.6, 6.4, 3], [1.8, 7.8, 4.2, 9]].map(([x, y, w, n]) => `<rect x="${x}" y="${y}" width="${w}" height="1.1" rx="0.3" fill="${cellColor(n)}"/>`).join('')}</svg>`;
  }
  if (name === 'loss') {
    // 负对数那条曲线：左边陡，右边贴着 0
    const line = Array.from({ length: 40 }, (_, k) => { const p = 0.02 + (k / 39) * 0.98; return `${k ? 'L' : 'M'}${(0.6 + p * 9).toFixed(2)} ${(9.2 + Math.log(p) * 2.2).toFixed(2)}`; }).join('');
    return `<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M0.6 0.4V9.4H9.8" fill="none" stroke="${cellColor(4)}" stroke-width="0.35"/><path d="${line}" fill="none" stroke="${cellColor(9)}" stroke-width="0.6"/></svg>`;
  }
  if (name === 'overflow') {
    // 一根比一根高，最后一根顶破了格子
    return `<svg viewBox="0 0 10 10" aria-hidden="true">${[[0.4, 0.5, 2], [2.8, 1.4, 4], [5.2, 3.9, 6], [7.6, 10, 9]].map(([x, h, n]) => `<rect x="${x}" y="${10 - h}" width="2" height="${h}" fill="${cellColor(n)}"/>`).join('')}<path d="M0 1.6H10" stroke="#FFF" stroke-width="0.35" stroke-dasharray="0.9 0.6"/></svg>`;
  }
  if (name === 'share') {
    // 一整条，按比例分给三个答案
    return `<svg viewBox="0 0 10 10" aria-hidden="true">${[[0, 6.8, 9], [7.1, 1.9, 5], [9.3, 0.7, 3]].map(([x, w, n]) => `<rect x="${x}" y="3" width="${w}" height="4" rx="0.3" fill="${cellColor(n)}"/>`).join('')}</svg>`;
  }
  if (name === 'weight') {
    // 有的格子加分，有的扣分
    const sign = [1, 0, -1, 0, 1, 0, -1, 0, 1];
    return `<svg viewBox="-0.1 -0.1 3.1 3.1" aria-hidden="true">${sign.map((s, k) => { const x = k % 3, y = Math.floor(k / 3); return `<rect x="${x}" y="${y}" width="0.9" height="0.9" rx="0.12" fill="${cellColor(s > 0 ? 9 : s < 0 ? 3 : 1)}"/>${s ? `<path d="M${x + 0.22} ${y + 0.45}h0.46${s > 0 ? `M${x + 0.45} ${y + 0.22}v0.46` : ''}" stroke="${s > 0 ? '#14120C' : '#FFF'}" stroke-width="0.13"/>` : ''}`; }).join('')}</svg>`;
  }
  if (name === 'grid') {
    // 一行碰一列，交叉的地方就是结果
    const box = (x, y, n) => `<rect x="${x}" y="${y}" width="0.86" height="0.86" rx="0.12" fill="${cellColor(n)}"/>`;
    return `<svg viewBox="-0.2 -0.2 5.3 4.6" aria-hidden="true">${[0, 1, 2].map((k) => box(k, 3.3, 5) + box(3.4, k, 5)).join('')}${box(3.4, 3.3, 9)}</svg>`;
  }
  if (SMALL_PICS[name]) return `<svg viewBox="0 0 10 10" aria-hidden="true">${SMALL_PICS[name]()}</svg>`;
  if (name === 'grown') return svg(BANANA.map((row, y) => row.map((n, x) => (n ? Math.max(3, n) : (x * 7 + y * 13) % 5 === 0 ? 2 : 0))));
  if (name === 'add') return svg(addAll(BANANA, 3));
  return svg(BANANA);
}
