// 2.4 线性层的 demo。在页面里写 <Demo name="linear/paint" />。
import { another, make, setup } from '../shelf/dom.js';
import { cellColor, px, svg } from '../pixel/math.js';
import { FLAT_FRUITS, FRUITS, H, W as COLS, blank } from '../nearest/math.js';
import { NEW6 } from '../pairs/math.js';
import { film } from '../pairs/dom.js';
import { ANSWER, FAIR, FRUIT_B, PLAIN, QUIZ, TRUTH, argmax, batchScene, brush, scoreScene, scores } from './math.js';
import { dot } from '../matmul/math.js';
import { tr } from '../i18n/index.js';

const press = (buttons, on) => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === on)));
const minus = (n) => String(n).replace('-', '−');
const picture = (flat) => svg(Array.from({ length: H }, (_, r) => flat.slice(r * COLS, (r + 1) * COLS)));

// ---------- 开头：自己涂权重，让香蕉得分最高 ----------
function paint(root) {
  const $ = setup(root, `<div class="tabs" id="tools"></div><canvas class="pad" id="pad" role="img" aria-label="${tr`画板，按住拖动就能涂加分和扣分`}"></canvas>
    <div class="known" id="known"></div><p class="note tall" id="note" aria-live="polite"></p>
    <div class="tabs"><button class="btn" id="clear" type="button">${tr`擦掉重来`}</button><button class="btn" id="show" type="button">${tr`看一种涂法`}</button></div>`, 'pixel', 'draw-near', 'weigh');
  const pad = $('pad'), g = pad.getContext('2d'), U = 20;
  let w = blank(), tool = 1, under = 0, last = null;
  pad.width = COLS * U;
  pad.height = H * U;
  const draw = () => {
    g.fillStyle = cellColor(0);
    g.fillRect(0, 0, pad.width, pad.height);
    FLAT_FRUITS[under].forEach((n, k) => {
      const x = (k % COLS) * U, y = Math.floor(k / COLS) * U;
      if (n) { g.fillStyle = cellColor(n); g.fillRect(x, y, U, U); }
      if (!w[k]) return;
      g.fillStyle = w[k] > 0 ? 'rgba(18, 132, 88, 0.86)' : 'rgba(190, 62, 38, 0.86)';
      g.fillRect(x + 1, y + 1, U - 2, U - 2);
      g.fillStyle = '#FFF';
      g.fillRect(x + 5, y + 9, 10, 2);
      if (w[k] > 0) g.fillRect(x + 9, y + 5, 2, 10);
    });
    const o = scores(FLAT_FRUITS, w), best = argmax(o), only = o.filter((v) => v === o[best]).length === 1;
    thumbs.forEach((el, i) => {
      el.classList.toggle('near', only && i === best);
      el.querySelector('span').textContent = tr`${minus(o[i])} 分`;
    });
    press(thumbs, under);
    press(tools, tool > 0 ? 0 : 1);
    $('note').textContent = !w.some(Boolean) ? tr`还没涂，三个得分都是 0。先在香蕉亮的地方涂上加分。`
      : !only || best ? tr`香蕉还没赢。点下面的苹果或樱桃，在它们亮的地方涂上扣分。`
        : o[1] > 0 || o[2] > 0 ? tr`香蕉最高了。再给苹果、樱桃亮的地方扣点分，差距会更大。` : tr`成了：只有香蕉拿到了正分。`;
  };
  const tools = [[tr`＋ 加分`, 1], [tr`− 扣分`, -1]].map(([t, v]) => make('btn', t, () => { tool = v; draw(); }));
  $('tools').append(...tools);
  const thumbs = FRUITS.map(([name, rows], i) => make('', `<div class="still">${svg(rows)}</div><b>${tr(name)}</b><span></span>`, () => { under = i; draw(); }));
  $('known').append(...thumbs);
  const spot = (e) => {
    const box = pad.getBoundingClientRect();
    return [((e.clientY - box.top) / box.height) * H - 0.5, ((e.clientX - box.left) / box.width) * COLS - 0.5];
  };
  const go = (to) => { w = brush(w, last ?? to, to, tool); last = to; draw(); };
  pad.addEventListener('pointerdown', (e) => { e.preventDefault(); pad.setPointerCapture(e.pointerId); last = null; go(spot(e)); });
  pad.addEventListener('pointermove', (e) => { if (last) go(spot(e)); });
  ['pointerup', 'pointercancel'].forEach((t) => pad.addEventListener(t, () => { last = null; }));
  $('clear').addEventListener('click', () => { w = blank(); draw(); });
  $('show').addEventListener('click', () => { w = [...ANSWER]; draw(); });
  draw();
}

const answers = () => FRUITS.map(([name], j) => tr`${tr(name)}：${`W[${j}]`}`);

// ---------- 一张图，三个答案 ----------
const score = (root) => film(root, (width) => scoreScene(width, { x: tr`x：一张新图`, W: answers() }), [
  { say: tr`x 是一张图，4 格。W 有 3 层，一层是一个答案的权重，有正有负。`, heads: [['x', '(4,)'], ['W', '(3, 4)']] },
  { go: tr`铺开`, say: tr`三个答案都要给它打分，所以 x 往下铺，一层一份。`, heads: [['x', '→ (3, 4)'], ['W', '(3, 4)']] },
  { go: tr`对应相乘`, say: tr`每一格的数，乘上这一格的权重：9 × 2 = 18，2 × (−1) = −2……`, heads: [['W * x', '(3, 4)']] },
  { go: tr`每层加起来`, say: tr`一层加成一个数，就是这个答案的得分。香蕉 23 分，最高。`, heads: [['W @ x', '(3,)']] }
]);

// ---------- 拿见过的图当权重，公不公平 ----------
function bias(root) {
  const $ = setup(root, '<button class="act" id="go" type="button"></button><div class="dist fair" id="grid"></div><p class="note tall" id="note" aria-live="polite"></p>', 'tablebox', 'biasbox');
  let on = false;
  const head = (pic, cls, i) => `<div class="hd ${cls}"><div class="still">${pic}</div><small>${i}</small></div>`;
  const draw = () => {
    const data = on ? FAIR : PLAIN;
    $('go').textContent = on ? tr`拿掉这个数` : tr`每个答案再加一个数`;
    $('go').classList.toggle('again', on);
    $('grid').innerHTML = `<span></span>${FRUITS.map(([, rows], j) => head(svg(rows), 'c', j)).join('')}<em class="${on ? '' : 'wait'}">${tr`加上`}</em>${FRUIT_B.map((v) => `<i class="${on ? '' : 'wait'}">${minus(v)}</i>`).join('')}`
      + data.map((row, i) => head(picture(NEW6[i]), 'r', i) + row.map((v, j) => `<span class="cel ${j === argmax(row) ? (j === TRUTH[i] ? 'hit' : 'miss') : ''}">${minus(v)}</span>`).join('')).join('');
    $('note').textContent = on ? tr`6 张全对。第 3 张里，樱桃 1635 分，超过了苹果的 846.5 分。` : tr`对了 5 张，第 3 张错了：明明画的是樱桃，苹果却拿了最高分。`;
  };
  $('go').addEventListener('click', () => { on = !on; draw(); });
  draw();
}

// ---------- 一批图，一行代码 ----------
const batch = (root) => film(root, (width) => batchScene(width, { Q: [0, 1].map((i) => tr`第 ${i} 张：${`Q[${i}]`}`), W: answers(), b: tr`b：一个答案一个数` }), [
  { say: tr`Q 一层是一张新图，W 一层是一个答案的权重，b 一个答案一个数。`, heads: [['Q', '(2, 4)'], ['W', '(3, 4)']] },
  { go: tr`把 W 转过来`, say: tr`W 转成 W.T，现在一列是一个答案。`, heads: [['Q', '(2, 4)'], ['W.T', '(4, 3)']] },
  { go: tr`摆好位置`, say: tr`和上一节一样，Q 在左下，W.T 在右上，右下放得分。`, heads: [['Q @ W.T', '(2, 4) @ (4, 3)']] },
  { go: tr`一行碰一列`, say: tr`先不加 b：第 1 张新图给了香蕉 70 分。可上一节算过，它离苹果最近。`, heads: [['Q @ W.T', '(2, 3)']] },
  { go: tr`把 b 铺开`, say: tr`b 只有一排，往下铺，每一张新图都加上同样的三个数。`, heads: [['Q @ W.T + b', '(2, 3) + (3,)']] },
  { go: tr`加上`, say: tr`第 1 张新图改判苹果，19.5 分，对了。黄色的是每张图得分最高的答案。`, heads: [['O = Q @ W.T + b', '(2, 3)']] }
]);

// ---------- 考考我：哪个答案得分最高 ----------
function quiz(root) {
  const $ = setup(root, `<div class="many" id="out"></div><p class="note tall" id="note" aria-live="polite"></p><button class="btn" id="next" type="button">${tr`换一题`}</button>`, 'calc', 'scorebox');
  let q = 0;
  const sign = (n) => (n < 0 ? `(−${-n})` : n);
  const ask = () => {
    const { x, W, b } = QUIZ[q], o = scores(W, x, b), best = argmax(o);
    $('out').innerHTML = `<div class="r"><code>x</code><div class="four">${x.map(px).join('')}</div><span class="end head">b</span></div><hr>`;
    const rows = W.map((w, j) => make('r pickme', `<code>W[${j}]</code><div class="four">${w.map((n) => `<span class="wt">${minus(n)}</span>`).join('')}</div><span class="end wt">${b[j] > 0 ? '+' : ''}${minus(b[j])}</span>`, () => {
      const right = j === best;
      rows.forEach((el, i) => {
        el.classList.toggle('right', i === best);
        el.classList.toggle('wrong', i === j && !right);
        el.querySelector('.end').className = 'end';
        el.querySelector('.end').textContent = `= ${minus(o[i])}`;
        el.disabled = true;
      });
      const sum = W[best].map((n, k) => [n, x[k]]).filter(([n, v]) => n && v).map(([n, v]) => `${v} × ${sign(n)}`).join(' + '), rest = b[best] ? ` + ${sign(b[best])}` : '';
      $('note').className = `note tall ${right ? 'good' : 'bad'}`;
      $('note').textContent = tr`${right ? tr`对！` : tr`不是它。`}第 ${best} 个答案最高：${sum + rest} = ${dot(W[best], x) + b[best]}。`;
    }, tr`第 ${j} 个答案，权重 ${w.join(tr`，`)}，再加 ${b[j]}`));
    $('out').append(...rows);
    $('note').className = 'note tall';
    $('note').textContent = tr`x 是一张 4 格的图。哪个答案得分最高？别忘了加 b。`;
  };
  $('next').addEventListener('click', () => { q = another(QUIZ.length, q); ask(); });
  ask();
}

export const mounts = { paint, score, bias, batch, quiz };
