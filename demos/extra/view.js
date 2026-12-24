// 附录的 demo。在页面里写 <Demo name="extra/lists" />。
import { book, esc, make, setup } from '../shelf/dom.js';
import { LISTS, NUMS, ORDERS, SORTS } from './math.js';
import { tr } from '../i18n/index.js';

const strip = (nums, cls = '') => `<div class="plain">${nums.map((n) => `<span class="${cls}">${n}</span>`).join('')}</div>`;
/** 一排按钮，按哪个显示哪个 */
function tabs($, labels, show) {
  const buttons = labels.map((t, i) => make('btn', esc(t), () => go(i)));
  const go = (i) => { buttons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); show(i); };
  $('tabs').append(...buttons);
  go(0);
}

function lists(root) {
  const $ = setup(root, `<p class="dim given">${tr`a 是 1 到 5。lol 和 m 都是 [[1, 2, 3], [4, 5, 6]]，一个是列表，一个是数组。`}</p><div class="codes" id="tabs"></div><div class="vs2" id="out"></div><p class="note tall" id="note" aria-live="polite"></p>`);
  const side = (name, [code, got, bad]) => `<div><p class="dim">${name}</p><pre class="fn">${esc(code)}</pre><pre class="ans ${bad ? 'bad' : ''}">${esc(got)}</pre></div>`;
  tabs($, LISTS.map((l) => tr(l.tab)), (i) => {
    $('out').innerHTML = side(tr`Python 列表`, LISTS[i].list) + side(tr`NumPy 数组`, LISTS[i].array);
    $('note').textContent = tr(LISTS[i].say);
  });
}

function sorts(root) {
  const $ = setup(root, `<p class="dim">${tr`a 原来是`}</p>${strip(NUMS)}<div class="codes" id="tabs"></div><div class="io" id="out"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'sorts');
  tabs($, SORTS.map((s) => s.code), (i) => {
    const { got, after, say } = SORTS[i];
    $('out').innerHTML = `<figure><figcaption>${tr`交给你的`}</figcaption>${got ? strip(got, 'hit') : '<div class="plain"><span class="wideone">None</span></div>'}</figure><figure><figcaption>${tr`现在的 a`}</figcaption>${strip(after)}</figure>`;
    $('note').textContent = tr(say);
  });
}

function order(root) {
  const $ = setup(root, `<p class="dim">${tr`x 是一排 0 到 5`}</p>${strip([0, 1, 2, 3, 4, 5])}<div class="codes" id="tabs"></div><div id="out"></div><p class="note" id="note" aria-live="polite"></p>`, 'sorts');
  tabs($, ORDERS.map((o) => o.code), (i) => {
    $('out').innerHTML = book(ORDERS[i].rows, (r, c, n) => (n < (i ? 2 : 3) ? 'hit' : ''));
    $('note').textContent = tr`${tr(ORDERS[i].say)}黄色的是最先放的${i ? tr`一列` : tr`一层`}。`;
  });
}

export const mounts = { lists, sorts, order };
