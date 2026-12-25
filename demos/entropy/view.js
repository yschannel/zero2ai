// 2.7 交叉熵的 demo。在页面里写 <Demo name="entropy/judge" />。
import { another, make, setup } from '../shelf/dom.js';
import { svg } from '../pixel/math.js';
import { FRUITS, H, W } from '../nearest/math.js';
import { NEW6 } from '../pairs/math.js';
import { film } from '../pairs/dom.js';
import { ANSWERS, MARKS, MODELS, QUIZ, TRUTH, argmax, loss, losses, lossScene, spread } from './math.js';
import { tr } from '../i18n/index.js';

const press = (buttons, on) => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === on)));
const name = (j) => tr(FRUITS[j][0]);
const picture = (flat) => svg(Array.from({ length: H }, (_, r) => flat.slice(r * W, (r + 1) * W)));
const percent = (id, value) => `<input class="seek" id="${id}" type="range" min="1" max="99" step="1" value="${value}" aria-label="${tr`正确答案的概率`}">`;

// ---------- 开头：同一张香蕉图，猜得好还是差 ----------
function judge(root) {
  const $ = setup(root, `<div class="still small">${svg(FRUITS[0][1])}</div><p class="dim">${tr`画的是香蕉，拖动我给它的概率`}</p>${percent('p', 40)}
    <div class="trio" id="out"></div><div id="strip"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'judges');
  const draw = () => {
    const p = spread(Number($('p').value)), best = argmax(p);
    $('out').innerHTML = `<span></span>${[0, 1, 2].map((j) => `<small>${name(j)}</small>`).join('')}<code>p</code>${p.map((v, j) => `<b class="${j === best ? 'best' : ''}">${v.toFixed(2)}</b>`).join('')}`;
    $('strip').innerHTML = `<div class="share">${p.map((v, j) => `<i class="${j === best ? 'best' : `b${j}`}" style="flex-grow:${v}"></i>`).join('')}</div>`;
    $('note').textContent = best ? (p[0] < 0.1 ? tr`猜错了，还很有把握。这是最糟的一种。` : tr`猜错了，不过香蕉还留了一点机会。`)
      : p[0] >= 0.8 ? tr`猜对了，也很有把握。` : tr`猜对了，可是把握不大。`;
  };
  $('p').addEventListener('input', draw);
  draw();
}

// ---------- 负的对数：概率越小，罚得越重 ----------
function curve(root) {
  const X = (p) => 30 + p * 262, Yy = (v) => 168 - v * 31;
  const path = Array.from({ length: 200 }, (_, k) => { const p = 0.007 + (k / 199) * 0.993; return `${k ? 'L' : 'M'}${X(p).toFixed(1)} ${Yy(loss(p)).toFixed(1)}`; }).join('');
  const $ = setup(root, `<svg class="plot" viewBox="0 0 300 200" role="img" aria-label="${tr`横着是正确答案的概率，竖着是 −ln p`}">
      <path class="axis" d="M30 8V168H296"/>${[0, 1, 2, 3, 4, 5].map((v) => `<text x="22" y="${Yy(v) + 4}" text-anchor="end">${v}</text>`).join('')}
      ${[0, 0.5, 1].map((p) => `<text x="${X(p)}" y="184" text-anchor="middle">${p}</text>`).join('')}
      <path class="line" d="${path}"/><path class="drop" id="drop"/><circle id="dot" r="6"/></svg>
    ${percent('p', 50)}<p class="ask" id="val" aria-live="polite"></p><div class="tabs" id="tabs"></div>`, 'curves');
  const at = (p) => {
    const v = loss(p);
    $('p').value = p * 100;
    $('dot').setAttribute('cx', X(p));
    $('dot').setAttribute('cy', Yy(v));
    $('drop').setAttribute('d', `M${X(p)} 168V${Yy(v)}H30`);
    $('val').innerHTML = `−ln(${p}) = <b>${v.toFixed(3)}</b>`;
    press(tabs, MARKS.indexOf(p));
  };
  const tabs = MARKS.map((p) => make('btn', String(p), () => at(p)));
  $('tabs').append(...tabs);
  $('p').addEventListener('input', () => at(Number($('p').value) / 100));
  at(0.5);
}

// ---------- 一批图，一步步算 ----------
const steps = (root) => film(root, (w) => lossScene(w, ANSWERS.map((a, i) => tr`第 ${i} 张图，画的是${name(a)}`)), [
  { say: tr`每张图两排：上面是我给的概率 P，下面是答案 Y，正确的那格是 1。`, heads: [['P', '(2, 3)'], ['Y', '(2, 3)']] },
  { go: tr`取负的对数`, say: tr`P 的每一格都变成 −ln p。概率越小，变得越大。`, heads: [['-np.log(P)', '(2, 3)'], ['Y', '(2, 3)']] },
  { go: tr`乘上 Y`, say: tr`乘 0 的都没了，只剩正确答案那一格。`, heads: [['Y * -np.log(P)', '(2, 3)']] },
  { go: tr`每层加起来`, say: tr`一层加成一个数，就是这张图的损失。第 1 张猜错了，损失更大。`, heads: [['losses', '(2,)']] },
  { go: tr`求平均`, say: tr`(0.357 + 1.204) ÷ 2 = 0.780。一批图，最后只剩一个数。`, heads: [['loss', '()']] }
]);

// ---------- 6 张新图：没加 b 和加上 b ----------
function batch(root) {
  const $ = setup(root, '<div class="tabs" id="tabs"></div><div class="lossrows" id="out"></div><p class="ask small" id="mean" aria-live="polite"></p><p class="note tall" id="note"></p>', 'batches');
  const show = (k) => {
    const m = MODELS[k];
    press(tabs, k);
    $('out').innerHTML = `<span></span><small>${tr`正确答案的概率`}</small><small>${tr`损失`}</small>` + NEW6.map((q, i) => `<div class="still">${picture(q)}</div><b>${m.right[i].toFixed(3)}</b><div class="bar"><i style="width:${(m.losses[i] / 0.9) * 62}%"></i><u>${m.losses[i].toFixed(3)}</u></div>`).join('');
    $('mean').innerHTML = tr`平均损失：${`<i>${m.mean.toFixed(3)}</i>`}`;
    $('note').textContent = k ? tr`加上 b，6 张全对，平均损失降到原来的三分之一左右。` : tr`没加 b，对了 5 张。猜错的第 3 张，损失也最大。`;
  };
  const tabs = [tr`没加 b`, tr`加上 b`].map((t, k) => make('btn', t, () => show(k)));
  $('tabs').append(...tabs);
  show(0);
}

// ---------- 先猜：概率里有 0 ----------
function zero(root) {
  const $ = setup(root, `<pre class="code2">p = [1, 0, 0]\ny = [1, 0, 0]\n-(y * np.log(p)).sum()</pre><p class="ask small">${tr`猜得完全正确，电脑会算出什么？`}</p><div class="guess stack" id="opts"></div>`, 'nanguess');
  const RIGHT = 2;
  const buttons = ['0', 'inf', 'nan'].map((text, i) => make('btn code', text, () => {
    buttons.forEach((b, k) => { b.disabled = true; b.classList.toggle('right', k === RIGHT); b.classList.toggle('wrong', k === i && i !== RIGHT); });
    root.dispatchEvent(new CustomEvent('az-guessed', { bubbles: true }));
  }));
  $('opts').append(...buttons);
}

// ---------- 考考我：哪张图的损失最大 ----------
function quiz(root) {
  const $ = setup(root, `<div class="lossquiz" id="out"></div><p class="note tall" id="note" aria-live="polite"></p><button class="btn" id="next" type="button">${tr`换一题`}</button>`, 'entropyquiz');
  const WHY = [
    tr`三张都猜对了，可第 2 张只给了正确答案 0.4，把握最小。`,
    tr`第 1 张猜错了，但它给正确答案 0.45，比第 0 张的 0.4 还高一点。`,
    tr`第 0 张只给香蕉 0.02，却给了苹果 0.97。有把握地猜错，罚得最重。`,
    tr`第 0 张和第 1 张的概率一模一样，可正确答案不同，要看的那一格就不同。`
  ];
  let q = 0;
  const ask = () => {
    const { P, answers } = QUIZ[q], each = losses(P, answers), most = argmax(each);
    const rows = P.map((p, i) => make('pickrow', `<small>${tr`第 ${i} 张，画的是${name(answers[i])}`}</small><span>${p.map((v, j) => `<b data-j="${j}">${v}</b>`).join('')}<em></em></span>`, () => {
      rows.forEach((el, k) => {
        el.disabled = true;
        el.classList.toggle('right', k === most);
        el.classList.toggle('wrong', k === i && i !== most);
        el.querySelector(`[data-j="${answers[k]}"]`).classList.add('best');
        el.querySelector('em').textContent = each[k].toFixed(2);
      });
      $('note').className = `note tall ${i === most ? 'good' : 'bad'}`;
      $('note').textContent = (i === most ? tr`对！` : tr`不是它。`) + WHY[q];
    }));
    const head = document.createElement('div');
    head.className = 'headrow';
    head.innerHTML = `${[0, 1, 2].map((j) => `<small>${name(j)}</small>`).join('')}<small>${tr`损失`}</small>`;
    $('out').replaceChildren(head, ...rows);
    $('note').className = 'note tall';
    $('note').textContent = tr`三张图，每张三个概率。哪一张的损失最大？`;
  };
  $('next').addEventListener('click', () => { q = another(QUIZ.length, q); ask(); });
  ask();
}

export const mounts = { judge, curve, steps, batch, zero, quiz };
