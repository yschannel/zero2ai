// 4.2 最大似然估计的 demo。在页面里写 <Demo name="mle/flip" />。
import { make, setup } from '../shelf/dom.js';
import { axes, clamp, fix } from '../plot/math.js';
import { choose, guess, plot, range } from '../plot/dom.js';
import { HIDDEN, logsum, product, relative } from './math.js';
import { tr } from '../i18n/index.js';

// ---------- 一枚不知道底细的硬币 ----------
function flip(root) {
  const a = axes({ x: [0, 1], y: [0, 1.12], h: 200 });
  const $ = setup(root, `<div class="acts" id="acts"></div><p class="ask small" id="val" aria-live="polite"></p><div id="plot"></div><div class="acts"><button class="btn" id="show" type="button">${tr`揭晓真正的 p`}</button><button class="btn" id="new" type="button">${tr`换一枚硬币`}</button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let c = 0, n = 0, k = 0, open = false;
  const draw = () => {
    const best = k / n;
    $('val').innerHTML = n ? `${tr`${n} 次，正面 ${k} 次`} <b>p̂ = ${best.toFixed(3)}</b>` : tr`还没抛`;
    $('plot').innerHTML = plot(a, { xs: [0, 0.5, 1], ys: [0, 1], x: 'p', y: tr`似然（最高点算 1）`, label: tr`似然曲线` }, (n ? `<path class="line" d="${a.path((p) => relative(clamp(p, 1e-9, 1 - 1e-9), k, n), 400)}"/><path class="drop" d="M${a.X(best)} ${a.Y(0)}V${a.Y(1)}"/><circle class="ball" cx="${a.X(best)}" cy="${a.Y(1)}" r="6"/>` : '') + (open ? `<path class="truth" d="M${a.X(HIDDEN[c])} ${a.Y(0)}V${a.t}"/>` : ''));
    $('note').textContent = !n ? tr`这枚硬币动过手脚，正面的概率没人告诉你。抛几次，猜猜看。` : best === 0 || best === 1 ? tr`才 ${n} 次，还没见过另一面，它就一口咬定那一面不可能出现。数据太少时，最大似然会说过头。` : n < 30 ? tr`山头又宽又平，很多 p 都说得过去，现在下结论还早。` : tr`抛得越多，山头越尖，能选的 p 越少。`;
    if (open) $('note').textContent += tr`真正的 p 是 ${HIDDEN[c]}，绿线那里。`;
  };
  $('acts').append(...[1, 10, 100].map((m, i) => make(i ? 'btn' : 'act', tr`抛 ${m} 次`, () => { for (let j = 0; j < m; j++) k += Math.random() < HIDDEN[c] ? 1 : 0; n += m; draw(); })));
  $('show').addEventListener('click', () => { open = true; draw(); });
  $('new').addEventListener('click', () => { c = (c + 1) % HIDDEN.length; n = k = 0; open = false; draw(); });
  draw();
}

// ---------- 连乘会乘没了，相加不会 ----------
function vanish(root) {
  const $ = setup(root, `${range('n', [1, 1200, 1], 10, tr`抛几次`)}<div class="twin big2"><div><small>${tr`概率连乘`}</small><code id="a"></code><div class="bar2"><i id="ab"></i></div></div><div><small>${tr`取对数再相加`}</small><code id="b"></code><div class="bar2"><i id="bb"></i></div></div></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const draw = () => {
    const n = Number($('n').value), p = product(n), s = logsum(n);
    $('nV').textContent = n;
    $('a').textContent = p < 1e-4 ? (p ? p.toExponential(2).replace('-', '−') : '0') : String(p.toPrecision(3));
    $('b').textContent = fix(s, 1);
    $('ab').style.width = `${p ? 100 * (1 + Math.log10(p) / 324) : 0}%`;
    $('bb').style.width = `${(-s / 1200 / Math.LN2) * 100}%`;
    $('note').textContent = p ? tr`每次的概率都算 0.5，${n} 个乘在一起。` : tr`乘没了。小到电脑装不下，就成了 0。不管 p 是多少，全是 0，没法比谁大。右边还好好的。`;
  };
  $('n').addEventListener('input', draw);
  draw();
}

const zero = guess({ ask: '抛 5 次全是反面，最大似然给出 p = 0。把它代回去算对数似然，电脑会给什么？', code: 'k, n, p = 0, 5, 0.0\n(k * np.log(p)\n + (n - k) * np.log(1 - p))', options: ['0', '-inf', 'nan'], right: 2 });
const quiz = choose([
  { ask: '取对数以后，最高点的位置会变吗？', options: ['会，数值都变了', '不会，对数不改变谁大谁小', '看底数'], right: 1, why: '对数一直往上走：L 大的，log L 也大。高度变了，最高点还在原来的 p 上。' },
  { ask: '20 次里 5 次正面，p̂ 是多少？', options: ['0.25', '0.5', '0.2'], right: 0, why: 'k ÷ n = 5 ÷ 20。' },
  { ask: '损失是负的对数似然。它的样子是？', options: ['一个朝上开的碗，只有一个底', '一座山，只有一个顶', '有很多坑'], right: 0, why: '山翻过来就是碗。抛硬币和逻辑回归的损失都是这种碗，叫凸函数，往下走不会掉进浅坑。' }
]);

export const mounts = { flip, vanish, zero, quiz };
