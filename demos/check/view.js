// 3.6 梯度检验的 demo。在页面里写 <Demo name="check/scale" />。
import { make, setup } from '../shelf/dom.js';
import { axes, fix } from '../plot/math.js';
import { choose, guess, plot, press, range } from '../plot/dom.js';
import { CASES, COUNT, RIGHT, SHOWN, byScale } from './math.js';
import { tr } from '../i18n/index.js';

const sci = (v) => v.toExponential(1).replace('-', '−');

// ---------- 差了 k 倍，相对误差是多少 ----------
function scale(root) {
  const a = axes({ x: [-3, 7], y: [0, 1.1], h: 190 }), MARKS = [[1, tr`全对`], [COUNT, tr`忘了除以 ${COUNT}`], [0.5, tr`漏了一个 2`], [-1, tr`正负号反了`]];
  const $ = setup(root, `<div class="tabs wrap" id="tabs"></div><div id="plot"></div>${range('k', [-3, 7, 0.1], 1, tr`公式算出的是正确值的几倍`)}<p class="ask small" id="val" aria-live="polite"></p>`, 'mid');
  const draw = () => {
    const k = Number($('k').value), v = byScale(k);
    $('kV').textContent = fix(k, 1);
    $('plot').innerHTML = plot(a, { xs: [-1, 0, 1, 2, 6], ys: [0, 0.5, 1], y: tr`相对误差`, label: tr`倍数和相对误差的关系` }, `<path class="line" d="${a.path(byScale, 400)}"/><circle class="ball" cx="${a.X(k)}" cy="${a.Y(v)}" r="6"/>`);
    $('val').innerHTML = `${tr`相对误差`} <b>${v.toFixed(3)}</b>`;
    press(tabs, MARKS.findIndex(([m]) => m === k));
  };
  const tabs = MARKS.map(([m, t]) => make('btn', t, () => { $('k').value = m; draw(); }));
  $('tabs').append(...tabs);
  $('k').addEventListener('input', draw);
  draw();
}

// ---------- 侦探：哪里写错了 ----------
function detective(root) {
  const NAMES = { none: tr`没错`, n: tr`忘了除以图的张数`, sign: tr`正负号反了`, half: tr`多除了一个 2`, label: tr`忘了减答案 Y` };
  const WHY = {
    none: tr`相对误差只有百亿分之几，那是数值梯度自己的零头。公式是对的。`,
    n: tr`每一格都大了 6 倍，正好是图的张数。(6 − 1) ÷ (6 + 1) = 0.714。`,
    sign: tr`大小都对，正负全反，相对误差正好是 1。照着它走，损失会越走越高。`,
    half: tr`每一格都是一半，(1 − 0.5) ÷ (1 + 0.5) = 0.333。`,
    label: tr`各格的倍数都不一样，不是差一个系数的事，得回去查推导。这里是只用了 P，忘了减 Y。`
  };
  const $ = setup(root, `<p class="lead" id="lead"></p><div class="lab"><small></small><small>${tr`公式算的`}</small><small>${tr`一个个试的`}</small><span id="rows" hidden></span></div><p class="ask small" id="rel"></p><div class="guess" id="opts"></div><p class="note tall" id="note" aria-live="polite"></p><button class="btn" id="next" type="button">${tr`下一份`}</button>`, 'mid');
  const ORDER = [1, 0, 2, 4, 3], lab = root.querySelector('.lab');
  let q = 0;
  const show = () => {
    const c = CASES[ORDER[q]], rel = c.bug === 'none' ? 2.4e-10 : c.rel;
    $('lead').textContent = tr`第 ${q + 1} 份作业，共 ${ORDER.length} 份。它哪里写错了？`;
    lab.querySelectorAll('code').forEach((e) => e.remove());
    lab.insertAdjacentHTML('beforeend', SHOWN.map((i, r) => `<code class="dim">${tr`第 ${r + 1} 个`}</code><code>${fix(c.grad[i], 4)}</code><code>${fix(RIGHT[i], 4)}</code>`).join(''));
    $('rel').innerHTML = `${tr`相对误差`} <b>${rel < 1e-3 ? sci(rel) : rel.toFixed(3)}</b>`;
    $('note').className = 'note tall';
    $('note').textContent = tr`看看两列数是什么关系，再看相对误差。`;
    const keys = Object.keys(NAMES), buttons = keys.map((key) => make('btn', NAMES[key], () => {
      buttons.forEach((b, i) => { b.disabled = true; b.classList.toggle('right', keys[i] === c.bug); b.classList.toggle('wrong', keys[i] === key && key !== c.bug); });
      $('note').className = `note tall ${key === c.bug ? 'good' : 'bad'}`;
      $('note').textContent = (key === c.bug ? tr`破案了！` : tr`不是它。`) + WHY[c.bug];
    }));
    $('opts').replaceChildren(...buttons);
  };
  $('next').addEventListener('click', () => { q = (q + 1) % ORDER.length; show(); });
  show();
}

const gap = guess({ ask: '两个梯度的差都是 0.001。甲的梯度大约是 1000，乙的大约是 0.001。谁更可能写错了？', options: ['甲', '乙', '一样'], right: 1 });
const quiz = choose([
  { ask: '梯度检验没过，相对误差 0.3。第一步该怀疑什么？', options: ['一定是公式推错了', '两边都有可能，包括检验工具自己', '电脑算错了'], right: 1, why: '先拿检验工具去算一个知道答案的函数，比如 w² 的和，确认它没问题，再去查公式。' },
  { ask: '训练到最后，梯度本身只剩 1e-11，相对误差是 0.5。公式错了吗？', options: ['错了', '不一定，梯度太小，零头就能盖过它', '一定没错'], right: 1, why: '数值梯度总带着一点零头。梯度大的时候零头不起眼，梯度快没了，零头就成了主角。所以要在训练刚开始时检验。' }
]);

export const mounts = { scale, detective, gap, quiz };
