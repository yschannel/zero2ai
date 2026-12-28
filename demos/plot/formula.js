// 能点的公式。式子站在中间，每个零件底下只标几个字；点一个零件，图里对应的东西亮起来。
// 页面里的写法见 Demo.vue。没有 JS 的时候，它就是一条带注释的公式，照样能读。
import { make } from '../shelf/dom.js';
import { tr } from '../i18n/index.js';

/**
 * el 是装公式的 div，names 按顺序给每个零件起名（连接号不算），后面可以跟颜色：'grad gold'、'u tan'。
 * onPick(名字或空串) 在点零件时调用，再点一次就放开。返回 { set(名字, 现在的数) }。
 * 下一行默认叫“拆开”，opens 可以给每一行换个说法；那一行出来时调用 onOpen(第几行)。
 */
export function formula(el, names, onPick = () => {}, { opens = [], onOpen = () => {} } = {}) {
  if (!el) return { set() {} };
  const lines = [...el.querySelectorAll('ul')], parts = {};
  let lit = '', i = 0;
  const pick = (name) => { lit = lit === name ? '' : name; for (const [k, p] of Object.entries(parts)) p.setAttribute('aria-pressed', String(k === lit)); el.classList.toggle('picked', Boolean(lit)); onPick(lit); };
  for (const li of el.querySelectorAll('li')) {
    const math = li.querySelector('mjx-container'), words = [...li.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    const sym = document.createElement('span');
    sym.className = 'sym';
    sym.append(math);
    if (!words) { li.replaceChildren(sym); continue; }
    const [name, tone = ''] = names[i++].split(' '), b = make(`part ${tone}`, '', () => pick(name)), small = document.createElement('small'), now = document.createElement('b');
    small.textContent = words;
    b.append(sym, small, now);
    b.setAttribute('aria-pressed', 'false');
    li.replaceChildren(b);
    parts[name] = b;
  }
  const buttons = lines.slice(1).map((ul, k) => {
    ul.hidden = true;
    const open = make('open', opens[k] ?? tr`拆开`, () => { ul.hidden = false; open.remove(); if (buttons[k + 1]) buttons[k + 1].hidden = false; onOpen(k + 1); });
    open.hidden = k > 0;
    lines[k].after(open);
    return open;
  });
  return { set(name, text) { if (parts[name]) parts[name].lastChild.textContent = text; } };
}
