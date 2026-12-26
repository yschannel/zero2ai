// 3.3 链式法则的 demo。在页面里写 <Demo name="chain/pipe" />。
import { make, setup } from '../shelf/dom.js';
import { clamp, fix } from '../plot/math.js';
import { choose, press, range, ticker } from '../plot/dom.js';
import { NAMES } from '../gradient/math.js';
import { softmax } from '../softmax/math.js';
import { NOW, RATES, SCORES, TOTAL, W0, X, forward, lossOfScores, push } from './math.js';
import { tr } from '../i18n/index.js';

// ---------- 四个表盘串在一起 ----------
function pipe(root) {
  const KEYS = ['w', 'o', 'p', 'L'], SPAN = [0.012, 0.075, 0.02, 0.05];
  const $ = setup(root, `<div class="pipe" id="pipe"></div>${range('d', [-0.01, 0.01, 0.001], 0, tr`拧 w`)}<div class="acts"><button class="btn" id="back" type="button">${tr`从后往前乘`}</button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'wide');
  const NAMES4 = [tr`权重 w`, tr`得分 o`, tr`概率 p`, tr`损失 L`], HOW = [tr`乘上格子的数 ${X}`, tr`softmax`, tr`取 −ln`];
  let back = 0;
  const draw = () => {
    const d = Number($('d').value), at = forward(W0 + d);
    $('dV').textContent = fix(d, 3);
    $('pipe').innerHTML = KEYS.map((k, i) => {
      const move = at[k] - NOW[k], deg = clamp(move / SPAN[i], -1, 1) * 62;
      const lit = back && 3 - i < back;
      return `<div class="gauge ${lit ? 'glow' : ''}"><b>${NAMES4[i]}</b><svg viewBox="0 0 80 46" aria-hidden="true"><path class="rim" d="M8 42A32 32 0 0 1 72 42"/><path class="hand" d="M40 42V14" style="transform:rotate(${deg.toFixed(1)}deg)"/></svg><code>${NOW[k].toFixed(3)}</code><em class="${move ? '' : 'none'}">${move > 0 ? '+' : ''}${fix(move, 4)}</em></div>${i < 3 ? `<div class="gear ${back > 2 - i ? 'glow' : ''}"><small>${HOW[i]}</small><b>×${fix(RATES[i], 3)}</b><span>→</span></div>` : ''}`;
    }).join('');
    const parts = [...RATES].reverse().slice(0, back).map((r) => fix(r, 3)).join(' × '), got = [...RATES].reverse().slice(0, back).reduce((s, r) => s * r, 1);
    $('back').textContent = back === 3 ? tr`收起来` : back ? tr`再往前乘一段` : tr`从后往前乘`;
    $('note').textContent = back ? `${parts}${back > 1 ? ` = ${fix(got, 3)}` : ''}${tr`。`}` + [tr`概率动 1 份，损失动这么多。`, tr`得分动 1 份，损失动这么多。`, tr`权重动 1 份，损失动这么多。这就是它的梯度。`][back - 1]
      : d ? tr`w 动了 ${fix(d, 3)}，损失动了 ${fix(at.L - NOW.L, 4)}，差不多是 ${fix(TOTAL, 2)} 倍。` : tr`拧一下 w，看四根指针怎么跟着动。`;
  };
  $('d').addEventListener('input', () => { draw(); });
  $('back').addEventListener('click', () => { back = (back + 1) % 4; draw(); });
  draw();
}

// ---------- 损失在推得分：正确的往上，其余往下 ----------
function shove(root) {
  const $ = setup(root, `<div class="tabs" id="tabs"></div><div class="shoves" id="out"></div><p class="ask small" id="loss"></p>
    <div class="acts"><button class="act" id="go" type="button"></button><button class="btn" id="mix" type="button">${tr`换一组得分`}</button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'wide');
  const SETS = [SCORES, [3, -1, 0], [0, 0, 0], [-2, 3, 1]];
  let o = [...SETS[0]], n = 0, right = 0;
  const draw = () => {
    const p = softmax(o), e = push(o, right);
    $('out').innerHTML = NAMES.map((name, j) => `<div class="${j === right ? 'aimed' : ''}"><b>${tr(name)}</b><div class="tube"><i style="bottom:${clamp((o[j] + 3) / 8, 0, 1) * 100}%"></i><svg viewBox="0 0 24 100" preserveAspectRatio="none" aria-hidden="true"></svg><span class="kick ${e[j] < 0 ? 'up' : 'dn'}" style="bottom:${clamp((o[j] + 3) / 8, 0, 1) * 100}%;height:${(Math.abs(e[j]) * 46).toFixed(1)}%"></span></div><code>${tr`得分 ${fix(o[j])}`}</code><code>p = ${p[j].toFixed(3)}</code><code class="err">p − y = <b>${fix(e[j], 3)}</b></code></div>`).join('');
    $('loss').innerHTML = tr`损失 ${`<b>${lossOfScores(o, right).toFixed(3)}</b>`}`;
    $('go').textContent = t.on ? tr`停` : tr`松手，让它们动`;
    $('note').textContent = tr`正确答案是${tr(NAMES[right])}，箭头是损失推它们的方向和力气。` + (Math.abs(e[right]) < 0.05 ? tr`猜得很准，几乎不推了。` : tr`差得越多，推得越狠。三个力加起来正好是 0。`);
    press(tabs, right);
  };
  const t = ticker((dt) => { push(o, right).forEach((e, j) => { o[j] -= e * dt * 0.0022; }); const go = Math.abs(push(o, right)[right]) > 0.02; if (!go) t.on = false; draw(); return go; });
  const tabs = NAMES.map((name, j) => make('btn', tr`答案是${tr(name)}`, () => { right = j; draw(); }));
  $('tabs').append(...tabs);
  $('go').addEventListener('click', () => { if (t.on) t.stop(); else t.start(); draw(); });
  $('mix').addEventListener('click', () => { t.stop(); n = (n + 1) % SETS.length; o = [...SETS[n]]; draw(); });
  draw();
  return () => t.stop();
}

const quiz = choose([
  { ask: 'a 动 1，b 动 3；b 动 1，c 动 −2。a 动 0.1，c 大约动多少？', options: ['0.1', '−0.6', '0.6'], right: 1, why: '每一段的倍数乘起来：3 × (−2) = −6，再乘 0.1。' },
  { ask: '概率是 [0.7, 0.2, 0.1]，正确答案是第 1 个。损失对三个得分的梯度是？', options: ['[0.7, −0.8, 0.1]', '[−0.3, 0.2, 0.1]', '[0.7, 0.2, 0.1]'], right: 0, why: '概率减答案：[0.7, 0.2, 0.1] − [0, 1, 0]。只有正确答案那格是负的，也就是该往上加分。' },
  { ask: '第 1 张猜对了，把握 0.99；第 2 张猜错了，正确答案只有 0.01。谁对参数的影响大？', options: ['第 1 张', '第 2 张', '一样大'], right: 1, why: '误差分别是 −0.01 和 −0.99，差了快一百倍。猜得好的图几乎不说话，猜得差的在喊。' }
]);

export const mounts = { pipe, shove, quiz };
