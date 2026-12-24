// 第 1 章各个 demo 共用的界面小工具。样式在 theme/shelf.css，都写在 .nb 下面。
import { tr } from '../i18n/index.js';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** 把 html 放进 root，返回按 id 找元素的函数（只在这个 demo 里找）。 */
export function setup(root, html, ...classes) {
  root.classList.add('nb', ...classes);
  root.innerHTML = html;
  return (id) => root.querySelector(`[id="${id}"]`);
}

export function make(cls, html, onClick, label) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = cls;
  b.innerHTML = html;
  if (label) b.setAttribute('aria-label', label);
  if (onClick) b.addEventListener('click', onClick);
  return b;
}

/** 小书柜：rows 是二维数组，cls(行, 列, 值) 返回这一格的样式名，text 可以换掉显示的字。 */
export const book = (rows, cls = () => '', text = (v) => v, extra = '') =>
  `<div class="bk ${extra}" style="grid-template-columns:repeat(${rows[0].length},auto)">${rows.flatMap((row, r) => row.map((v, c) => `<span class="${cls(r, c, v)}">${text(v)}</span>`)).join('')}</div>`;

/** 随机换一题，不和上一题重复。 */
export function another(n, old) {
  let i;
  do i = Math.floor(Math.random() * n); while (i === old);
  return i;
}

/** 减号、数值、加号 */
export const stepperHtml = (id, name) => `<button type="button" id="${id}-" aria-label="${tr`${name}减一`}">−</button><b id="${id}N"></b><button type="button" id="${id}+" aria-label="${tr`${name}加一`}">+</button>`;
export function stepper($, id, value, min, max, onChange) {
  const set = (v) => {
    value = v;
    $(`${id}N`).textContent = v;
    $(`${id}-`).disabled = v === min;
    $(`${id}+`).disabled = v === max;
    onChange(v);
  };
  $(`${id}-`).addEventListener('click', () => set(value - 1));
  $(`${id}+`).addEventListener('click', () => set(value + 1));
  set(value);
}
