// 2.5 softmax 的 demo。在页面里写 <Demo name="softmax/blend" />。
import { another, make, setup } from '../shelf/dom.js';
import { svg } from '../pixel/math.js';
import { FRUITS, H, W } from '../nearest/math.js';
import { film } from '../pairs/dom.js';
import { QUIZ, SHIFT, STEPS, argmax, mixed, percents, shareScene, small, softmax } from './math.js';
import { tr } from '../i18n/index.js';

const minus = (n) => String(n).replace('-', '−');
const names = () => FRUITS.map(([name]) => tr(name));
/** 一整条，按概率分成几段，最大的那段是黄色 */
const strip = (p) => `<div class="share">${p.map((v, j) => `<i class="${j === argmax(p) ? 'best' : `b${j}`}" style="flex-grow:${v}"></i>`).join('')}</div>`;

// ---------- 从香蕉拖到苹果。sure：报不报把握 ----------
function morph(root, sure) {
  const $ = setup(root, `<div class="still" id="pic"></div>
    <div class="ends"><span>${tr`香蕉`}</span><input class="seek" id="mix" type="range" min="0" max="${STEPS}" step="1" value="${sure ? 5 : 0}" aria-label="${tr`从香蕉变成苹果`}"><span>${tr`苹果`}</span></div>
    <div class="known" id="known"></div>${sure ? '<div id="strip"></div>' : ''}<p class="note tall" id="note" aria-live="polite"></p>`, 'pixel', 'draw-near', 'morph');
  const draw = () => {
    const x = mixed(Number($('mix').value)), o = small(x), p = softmax(o), pct = percents(p), best = argmax(o), gap = Math.abs(o[0] - o[1]);
    $('pic').innerHTML = svg(Array.from({ length: H }, (_, r) => x.slice(r * W, (r + 1) * W)));
    $('known').innerHTML = FRUITS.map(([name, rows], j) => `<div class="${j === best ? 'near' : ''}"><div class="still">${svg(rows)}</div><b>${tr(name)}</b><span>${tr`${minus(o[j].toFixed(1))} 分`}</span>${sure ? `<strong>${pct[j]}%</strong>` : ''}</div>`).join('');
    if (sure) $('strip').innerHTML = strip(p);
    $('note').textContent = sure ? tr`我有 ${pct[best]}% 的把握，这是${names()[best]}。`
      : gap > 3 ? tr`${names()[best]}的得分高出一大截，不用犹豫。` : tr`香蕉和苹果只差 ${gap.toFixed(1)} 分。非要选也能选，可我心里没底。`;
  };
  $('mix').addEventListener('input', draw);
  draw();
}

// ---------- 三个得分怎么变成概率 ----------
const steps = (root) => film(root, (w) => shareScene(w, Object.assign(names(), { sum: tr`拼成一条，总长 9.406`, one: tr`整条算作 1` })), [
  { say: tr`三个答案，三个得分，有正有负。`, heads: [['o', '(3,)']] },
  { go: tr`取 exp`, say: tr`每个得分 o 变成 e 的 o 次方。−1 也变成了正数 0.368。条的长短就是数的大小。`, heads: [['np.exp(o)', '(3,)']] },
  { go: tr`拼起来`, say: tr`三根条首尾相接，总长就是三个数的和：7.389 + 0.368 + 1.649 = 9.406。`, heads: [['np.exp(o).sum()', '()']] },
  { go: tr`按比例分`, say: tr`整条算作 1，每一段占多少，就是多少概率。香蕉：7.389 ÷ 9.406 = 0.786。`, heads: [['p', '(3,)']] }
]);

// ---------- 先猜：每个得分都加 100 ----------
function guess(root) {
  const $ = setup(root, `<p class="ask small">${tr`o = [1, 2, 3]，每个都加 100，概率会怎么变？`}</p><div class="guess stack" id="opts"></div><dl class="twoways" id="out"></dl>`, 'shiftguess');
  const RIGHT = 2, p = softmax(SHIFT).map((v) => v.toFixed(3)).join(', ');
  const buttons = [tr`更偏向最高的那个`, tr`三个更接近`, tr`完全不变`].map((text, i) => make('btn', text, () => {
    buttons.forEach((b, k) => { b.disabled = true; b.classList.toggle('right', k === RIGHT); b.classList.toggle('wrong', k === i && i !== RIGHT); });
    $('out').innerHTML = [SHIFT, SHIFT.map((v) => v + 100)].map((o) => `<dt>[${o.join(', ')}]</dt><dd>[${p}]</dd>`).join('');
    root.dispatchEvent(new CustomEvent('az-guessed', { bubbles: true }));
  }));
  $('opts').append(...buttons);
}

// ---------- 加减和乘除 ----------
function shift(root) {
  const $ = setup(root, '<div class="tabs" id="tabs"></div><div class="trio" id="out"></div><div id="strip"></div><p class="note tall" id="note" aria-live="polite"></p>', 'shifts');
  let o = [...SHIFT];
  const draw = (say) => {
    const p = softmax(o), best = argmax(p), gap = o[1] - o[0];
    $('out').innerHTML = `<span></span>${names().map((n) => `<small>${n}</small>`).join('')}<code>o</code>${o.map((v) => `<b>${minus(v)}</b>`).join('')}<code>p</code>${p.map((v, j) => `<b class="${j === best ? 'best' : ''}">${v.toFixed(3)}</b>`).join('')}`;
    $('strip').innerHTML = strip(p);
    $('note').textContent = say;
    [Math.max(...o) > 90, Math.min(...o) < -90, gap >= 4, gap <= 0.25].forEach((off, i) => { tabs[i].disabled = off; });
  };
  const OPS = [
    [tr`都加 10`, (v) => v + 10, (gap) => tr`挨着的两个还是差 ${gap}，概率一点没变。`],
    [tr`都减 10`, (v) => v - 10, (gap) => tr`挨着的两个还是差 ${gap}，概率一点没变。`],
    [tr`都乘 2`, (v) => v * 2, (gap) => tr`挨着的两个现在差 ${gap}，差距翻倍，概率更集中到最高的那个。`],
    [tr`都除以 2`, (v) => v / 2, (gap) => tr`挨着的两个现在差 ${gap}，差距减半，三个概率更接近。`]
  ];
  const tabs = OPS.map(([text, f, say]) => make('btn', text, () => { o = o.map(f); draw(say(o[1] - o[0])); }));
  $('tabs').append(...tabs, make('btn redo', tr`重来`, () => { o = [...SHIFT]; draw(tr`挨着的两个差 1。`); }));
  draw(tr`挨着的两个差 1。`);
}

// ---------- 考考我：哪一组是它的概率 ----------
function quiz(root) {
  const $ = setup(root, `<div class="trio one" id="o"></div><div class="opts" id="opts"></div><p class="note tall" id="note" aria-live="polite"></p><button class="btn" id="next" type="button">${tr`换一题`}</button>`, 'sharequiz');
  const WHY = [
    tr`三个得分一样，概率就平分，和得分是 7 还是 700 没关系。`,
    tr`只看差多少。挨着的都差 1，和 [1, 2, 3] 的结果一样。`,
    tr`得分全是负的也没关系。最高的是 −1，它的概率最大。`,
    tr`高出 5 分，概率大约是另外两个各自的 148 倍，但它们不会是 0。`,
    tr`前两个得分一样，概率也一样。最低的那个很小，但不是 0。`
  ];
  let q = 0;
  const ask = () => {
    const { o, wrong } = QUIZ[q], right = softmax(o), at = Math.floor(Math.random() * 3), all = [...wrong];
    all.splice(at, 0, right);
    $('o').innerHTML = `<code>o</code>${o.map((v) => `<b>${minus(v)}</b>`).join('')}`;
    const buttons = all.map((p, i) => make('opt', `<span>${p.map((v) => `<b>${v.toFixed(3)}</b>`).join('')}</span>${strip(p)}`, () => {
      buttons.forEach((b, k) => { b.disabled = true; b.classList.toggle('right', k === at); b.classList.toggle('wrong', k === i && i !== at); });
      $('note').className = `note tall ${i === at ? 'good' : 'bad'}`;
      $('note').textContent = (i === at ? tr`对！` : tr`不是它。`) + WHY[q];
    }));
    $('opts').replaceChildren(...buttons);
    $('note').className = 'note tall';
    $('note').textContent = tr`这组得分过一遍 softmax，出来的是哪一组概率？`;
  };
  $('next').addEventListener('click', () => { q = another(QUIZ.length, q); ask(); });
  ask();
}

export const mounts = { blend: (root) => morph(root, false), sure: (root) => morph(root, true), steps, guess, shift, quiz };
