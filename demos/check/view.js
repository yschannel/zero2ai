// 3.6 梯度检验的 demo。在页面里写 <Demo name="check/scale" />。
import { make, setup } from '../shelf/dom.js';
import { axes, fix } from '../plot/math.js';
import { choose, guess, press, range } from '../plot/dom.js';
import { dot, on, seg, word } from '../plot/draw.js';
import { formula } from '../plot/formula.js';
import { CASES, COUNT, RIGHT, SHOWN, byScale } from './math.js';
import { tr } from '../i18n/index.js';

const sci = (v) => v.toExponential(1).replace('-', '−');

// ---------- 差了 k 倍：两支箭头差多长，除以两支一共多长 ----------
function scale(root, eqEl) {
  const a = axes({ w: 320, h: 270, x: [-3, 7], y: [0, 1.1], l: 26, r: 12, t: 122, b: 22 }), MARKS = [[1, tr`全对`], [COUNT, tr`忘了除以 ${COUNT}`], [0.5, tr`漏了一个 2`], [-1, tr`正负号反了`]];
  const $ = setup(root, `<div class="tabs wrap" id="tabs"></div><div id="top"></div>${range('k', [-3, 7, 0.1], 0.5, tr`公式算出的，是正确值的几倍`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const O = a.X(0), U = a.X(1) - a.X(0), arrow = (cls, y, v) => (Math.abs(v) < 0.05 ? '' : `${seg(cls, [O, y], [O + v * U, y])}<path class="${cls}" d="M${O + v * U - Math.sign(v) * 6} ${y - 4}L${O + v * U} ${y}l${-Math.sign(v) * 6} 4"/>`);
  const draw = () => {
    const k = Number($('k').value), v = byScale(k);
    $('kV').textContent = fix(k, 1);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 270" role="img" aria-label="${tr`上面是两个梯度和它们的差，下面是相对误差随倍数的变化`}">
      <g class="${on(lit, 'size')}">${arrow('y', 22, k)}${word('y', 318, 26, 'end', tr`公式 a`)}${arrow('b', 46, 1)}${word('b', 318, 50, 'end', tr`量的 b`)}</g>
      <g class="${on(lit, 'gap')}">${seg('p', [O + Math.min(k, 1) * U, 70], [O + Math.max(k, 1) * U, 70])}${word('p', 318, 74, 'end', tr`差 ${fix(Math.abs(k - 1), 1)}`)}<path class="guide" d="M${O + k * U} 28V74M${O + U} 52V74"/></g>
      <path class="axis" d="M26 122V${a.Y(0)}H308"/><text x="32" y="116">${tr`↑ 相对误差`}</text>${[0.5, 1].map((t) => `<path class="faint" d="M26 ${a.Y(t)}H308"/><text x="20" y="${a.Y(t) + 4}" text-anchor="end">${t}</text>`).join('')}${[-1, 1, 6].map((t) => `<text x="${a.X(t)}" y="${a.Y(0) + 15}" text-anchor="middle">${t}</text>`).join('')}
      <path class="g" d="${a.path(byScale, 400)}"/>${dot('fn', [a.X(k), a.Y(v)], 5)}</svg>`;
    for (const [n, x] of [['rel', v.toFixed(3)], ['gap', fix(Math.abs(k - 1), 1)], ['size', fix(Math.abs(k) + 1, 1)]]) eq.set(n, x);
    $('note').textContent = Math.abs(k - 1) < 0.01 ? tr`两支一样，差是 0。` : k < 0 ? tr`方向反了，差正好等于两支的长度加起来，相对误差是 1。` : tr`${fix(Math.abs(k - 1), 1)} ÷ (${fix(Math.abs(k), 1)} + 1) = ${v.toFixed(3)}`;
    press(tabs, MARKS.findIndex(([m]) => m === k));
  };
  const tabs = MARKS.map(([m, t]) => make('btn', t, () => { $('k').value = m; draw(); }));
  $('tabs').append(...tabs);
  const eq = formula(eqEl, ['rel green', 'gap pink', 'size'], (name) => { lit = name === 'rel' ? '' : name; draw(); });
  $('k').addEventListener('input', draw);
  draw();
}

// ---------- 侦探：哪里写错了 ----------
function detective(root) {
  const NAMES = { none: tr`没错`, n: tr`忘了除以图的张数`, sign: tr`正负号反了`, half: tr`多除了一个 2`, label: tr`忘了减答案 Y` };
  const WHY = {
    none: tr`相对误差只有百亿分之几，那是数值梯度自己的误差。公式是对的。`,
    n: tr`每一格都是正确值的 6 倍，正好是图的张数。(6 − 1) ÷ (6 + 1) = 0.714。`,
    sign: tr`大小都对，正负全反，相对误差正好是 1。照着它走，损失会越走越高。`,
    half: tr`每一格都是一半，(1 − 0.5) ÷ (1 + 0.5) = 0.333。`,
    label: tr`各格的倍数都不一样，不是差一个系数的事，得回去查推导。这里是只用了 P，忘了减 Y。`
  };
  const $ = setup(root, `<p class="lead" id="lead"></p><div class="lab"><small></small><small>${tr`公式算的`}</small><small>${tr`逐个量的`}</small><span id="rows" hidden></span></div><p class="ask small" id="rel"></p><div class="guess" id="opts"></div><p class="note tall" id="note" aria-live="polite"></p><button class="btn" id="next" type="button">${tr`下一份`}</button>`, 'mid');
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
  { ask: '训练到最后，梯度本身只剩 1e-11，相对误差是 0.5。公式错了吗？', options: ['错了', '不一定，梯度太小，数值梯度自己的误差就能盖过它', '一定没错'], right: 1, why: '数值梯度自己就有一点误差。梯度大的时候看不出来，梯度快没了，剩下的就全是它了。所以要在训练刚开始时检验。' }
]);

export const mounts = { scale, detective, gap, quiz };
