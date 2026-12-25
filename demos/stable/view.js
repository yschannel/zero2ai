// 2.6 数值稳定性的 demo。在页面里写 <Demo name="stable/grow" />。
import { another, make, setup } from '../shelf/dom.js';
import { svg } from '../pixel/math.js';
import { FRUITS, H, W } from '../nearest/math.js';
import { film } from '../pairs/dom.js';
import { DIVIDE, HIGH, LOW, O, PICTURE, QUIZ, SETS, argmax, at, attempt, divided, fine, rowsScene } from './math.js';
import { tr } from '../i18n/index.js';

const minus = (n) => String(n).replace('-', '−');
/** 很大很小的数写成 a × 10 的几次方 */
const big = (n) => {
  if (Number.isNaN(n)) return 'nan';
  if (n === Infinity) return 'inf';
  if (n === 0) return '0';
  if (n >= 0.001 && n < 100000) return n.toFixed(3);
  const [a, e] = n.toExponential(1).split('e');
  return `${a}×10<sup>${minus(Number(e))}</sup>`;
};
const prob = (n) => (Number.isNaN(n) ? 'nan' : n.toFixed(3));
const press = (buttons, on) => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === on)));
const row = (code, list, cls = () => '') => `<code>${code}</code>${list.map((v, j) => `<b class="${cls(j)}">${v}</b>`).join('')}`;
const heads = () => `<span></span>${FRUITS.map(([n]) => `<small>${tr(n)}</small>`).join('')}`;

// ---------- 开头：同一张图，得分越来越大 ----------
function grow(root) {
  const $ = setup(root, `<div class="still small">${svg(Array.from({ length: H }, (_, r) => PICTURE.slice(r * W, (r + 1) * W)))}</div>
    <input class="seek" id="by" type="range" min="0" max="${DIVIDE.length - 1}" step="1" value="0" aria-label="${tr`得分放大到多少`}">
    <div class="ends2"><span>${tr`除以 500`}</span><span>${tr`不除`}</span></div>
    <div class="trio" id="out"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'grows');
  const draw = () => {
    const d = DIVIDE[Number($('by').value)], { o, p } = divided(d), broken = !fine(p);
    $('out').innerHTML = heads() + row('o', o.map((v) => minus(Number(v.toFixed(1))))) + row('p', p.map(prob), (j) => (Number.isNaN(p[j]) ? 'off' : !broken && j === argmax(p) ? 'best' : ''));
    $('note').className = `note tall ${broken ? 'bad' : ''}`;
    $('note').textContent = broken ? (d === 1 ? tr`不除，还是 nan。明明香蕉的得分最高。` : tr`得分只大了一点点，香蕉的概率突然成了 nan。`) : tr`得分除以 ${d}。香蕉最高，概率也算得出来。`;
  };
  $('by').addEventListener('input', draw);
  draw();
}

/** 一把尺子：左边太小变成 0，中间装得下，右边太大变成 inf */
const ruler = (dots) => `<div class="ruler"><i class="zero" style="width:${at(LOW)}%"><u>0</u></i><i class="ok"><u>${tr`装得下`}</u></i><i class="inf" style="width:${100 - at(HIGH)}%"><u>inf</u></i>${dots}</div>`;

// ---------- e 的 x 次方，多大多小会装不下 ----------
function limit(root) {
  const $ = setup(root, `<p class="ask" id="val" aria-live="polite"></p>${ruler('<s id="dot" style="top:26px"></s>')}
    <input class="seek" id="x" type="range" min="-1000" max="1000" step="1" value="1" aria-label="x">
    <div class="tabs" id="tabs"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'limits');
  const JUMP = [-746, -745, 1, 709, 710];
  const draw = () => {
    const x = Number($('x').value), v = Math.exp(x);
    $('val').innerHTML = `np.exp(${minus(x)}) = <b>${big(v)}</b>`;
    $('dot').style.left = `${at(x)}%`;
    press(tabs, JUMP.indexOf(x));
    $('note').textContent = v === Infinity ? tr`太大，装不下，变成 inf，同时给一条警告。` : v === 0 ? tr`太小，直接变成 0，而且一句警告都没有。` : x === 709 ? tr`还装得下，不过已经贴着边了。` : x === LOW ? tr`这是能装下的最小的一点点，再小就是 0 了。` : tr`装得下。拖一拖，看看两头。`;
  };
  const tabs = JUMP.map((x) => make('btn', minus(x), () => { $('x').value = x; draw(); }));
  $('tabs').append(...tabs);
  $('x').addEventListener('input', draw);
  draw();
}

// ---------- 先猜：数学上的答案，还是电脑算出来的 ----------
function guess(root) {
  const $ = setup(root, `<pre class="code2">o = [1000, 1001, 1002]\ne = np.exp(o)\ne / e.sum()</pre><p class="ask small">${tr`电脑会算出什么？`}</p><div class="guess stack" id="opts"></div>`, 'nanguess');
  const RIGHT = 2;
  const buttons = ['[0.090, 0.245, 0.665]', '[0, 0, 1]', '[nan, nan, nan]'].map((text, i) => make('btn code', text, () => {
    buttons.forEach((b, k) => { b.disabled = true; b.classList.toggle('right', k === RIGHT); b.classList.toggle('wrong', k === i && i !== RIGHT); });
    root.dispatchEvent(new CustomEvent('az-guessed', { bubbles: true }));
  }));
  $('opts').append(...buttons);
}

// ---------- 三个得分一起挪，挪到哪里才安全 ----------
function slide(root) {
  const $ = setup(root, `<p class="dim">${tr`三组得分 o，✓ 算得出来，✗ 出了 nan`}</p><div class="tabs" id="sets"></div><p class="dim">${tr`每个都减去`}</p><div class="tabs" id="ways"></div>
    ${ruler([0, 1, 2].map((j) => `<s id="d${j}" style="top:${24 + j * 13}px"></s>`).join(''))}
    <div class="trio wide" id="out"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'slides');
  let set = 0, way = 0;
  const draw = () => {
    const { z, e, p } = attempt(SETS[set], way), ok = fine(p);
    z.forEach((v, j) => { $(`d${j}`).style.left = `${at(v)}%`; });
    $('out').innerHTML = row(way ? 'z' : 'o', z.map(minus)) + row('exp', e.map(big)) + row('p', p.map(prob), (j) => (Number.isNaN(p[j]) ? 'off' : ok && j === argmax(p) ? 'best' : ''));
    press(sets, set);
    press(ways, way);
    const safe = SETS.map((o) => fine(attempt(o, way).p));
    sets.forEach((b, i) => { b.lastChild.textContent = safe[i] ? '✓' : '✗'; b.classList.toggle('safe', safe[i]); });
    $('note').className = `note tall ${ok ? 'good' : 'bad'}`;
    $('note').textContent = !ok ? (e.every((v) => v === 0) ? tr`三个都太小，全成了 0。0 ÷ 0，也是 nan。` : tr`有得分掉进了 inf，inf ÷ inf，算出 nan。`)
      : safe.every(Boolean) ? tr`减最大的，三组都算得出来。` : tr`这一组没事，可是有别的组会出事。`;
  };
  const sets = SETS.map((o, i) => make('btn code', `${o.join(', ').replaceAll('-', '−')}<em></em>`, () => { set = i; draw(); }));
  const ways = [tr`不减`, tr`最小的`, tr`最大的`].map((text, i) => make('btn', text, () => { way = i; draw(); }));
  $('sets').append(...sets);
  $('ways').append(...ways);
  draw();
}

// ---------- 按层算 ----------
const rows = (root) => film(root, (w) => rowsScene(w, O.map((_, i) => tr`第 ${i} 张新图：${`O[${i}]`}`)), [
  { say: tr`一层是一张新图，三格是它在三个答案上的得分。`, heads: [['O', '(2, 3)']] },
  { go: tr`每层找最大`, say: tr`每一层挑出最大的那个，一层一个。`, heads: [['O', '(2, 3)'], ['row_max', '(2, 1)']] },
  { go: tr`往右铺开`, say: tr`keepdims 留下的那个 1 往右铺，每一格都分到自己这一层的最大值。`, heads: [['O', '(2, 3)'], ['row_max', '→ (2, 3)']] },
  { go: tr`相减`, say: tr`每一层最大的变成 0，其余都是负数。`, heads: [['O - row_max', '(2, 3)']] },
  { go: tr`取 exp`, say: tr`最大的那格正好是 1，别的都比 1 小，不会溢出。`, heads: [['e', '(2, 3)']] },
  { go: tr`每层求和`, say: tr`每一层加成一个数，还是用 keepdims 留住位置。`, heads: [['e', '(2, 3)'], ['row_sum', '(2, 1)']] },
  { go: tr`再铺开`, say: tr`和刚才一样，往右铺满自己这一层。`, heads: [['e', '(2, 3)'], ['row_sum', '→ (2, 3)']] },
  { go: tr`相除`, say: tr`每一层加起来都是 1。第 1 张的得分上千，也照样算得出来。`, heads: [['P', '(2, 3)']] }
]);

// ---------- 考考我：这几行跑出来会怎样 ----------
function quiz(root) {
  const $ = setup(root, `<p class="dim" id="shape"></p><pre class="code2" id="code"></pre><div class="guess" id="opts"></div><p class="note tall" id="note" aria-live="polite"></p><button class="btn" id="next" type="button">${tr`换一题`}</button>`, 'stablequiz');
  const KINDS = ['right', 'error', 'wrong'];
  const WHY = [
    tr`最大值是 (6,)，和 (6, 3) 靠右对齐，6 对 3，铺不开。`,
    tr`(3,) 被当成一排，往下铺，第 j 格减掉了第 j 层的最大值。正方形不报错。`,
    tr`最大值和总和都是 (6, 1)，每一层减自己的、除自己的。`,
    tr`总和把 6 层全加在了一起，所以整张表加起来才是 1，不是每一层。`,
    tr`axis=0 是往下压，算成了每一列的概率，可一列是同一个答案。`
  ];
  let q = 0;
  const ask = () => {
    const { shape, max, sum, result } = QUIZ[q];
    $('shape').textContent = tr`O 是 (${shape.join(', ')})，一层是一张图`;
    $('code').textContent = `m = ${max}\ne = np.exp(O - m)\ns = ${sum}\nP = e / s`;
    const buttons = [tr`对`, tr`报错`, tr`不报错，但算错`].map((text, i) => make('btn', text, () => {
      const right = KINDS.indexOf(result);
      buttons.forEach((b, k) => { b.disabled = true; b.classList.toggle('right', k === right); b.classList.toggle('wrong', k === i && i !== right); });
      $('note').className = `note tall ${i === right ? 'good' : 'bad'}`;
      $('note').textContent = (i === right ? tr`对！` : tr`不是它。`) + WHY[q];
    }));
    $('opts').replaceChildren(...buttons);
    $('note').className = 'note tall';
    $('note').textContent = tr`想要每一张图自己的概率，这样写对吗？`;
  };
  $('next').addEventListener('click', () => { q = another(QUIZ.length, q); ask(); });
  ask();
}

export const mounts = { grow, limit, guess, slide, rows, quiz };
