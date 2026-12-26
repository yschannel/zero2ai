// 4.5 先验的 demo。在页面里写 <Demo name="prior/tug" />。
import { make, setup } from '../shelf/dom.js';
import { axes, clamp } from '../plot/math.js';
import { choose, plot, press, range } from '../plot/dom.js';
import { DATA, curve, peak } from './math.js';
import { tr } from '../i18n/index.js';

function tug(root) {
  const a = axes({ x: [0, 1], y: [0, 1.12], h: 210 });
  const $ = setup(root, `<div class="tabs wrap" id="tabs"></div>${range('s', [0, 30, 1], 5, tr`有多相信它是公平的`)}<div id="plot"></div><p class="keyline"><i class="k1"></i>${tr`先验`}<i class="k2"></i>${tr`似然`}<i class="k3"></i>${tr`合起来`}</p><p class="src two2" id="val" aria-live="polite"></p><p class="note tall" id="note"></p>`, 'mid');
  let d = 0;
  const draw = () => {
    const s = Number($('s').value), [h, t] = DATA[d], all = peak(h, t, s), only = h / (h + t), safe = (f) => (p) => f(clamp(p, 1e-9, 1 - 1e-9));
    $('sV').textContent = s;
    $('plot').innerHTML = plot(a, { xs: [0, 0.5, 1], ys: [], x: 'p', label: tr`先验、似然和合起来的三条曲线` }, `<path class="soft" d="${a.path(safe(curve(s, s)), 400)}"/><path class="faint" d="${a.path(safe(curve(h, t)), 400)}"/><path class="fillup" d="${a.path(safe(curve(h + s, t + s)), 400)}L${a.X(1)} ${a.Y(0)}L${a.X(0)} ${a.Y(0)}Z"/><path class="gold" d="${a.path(safe(curve(h + s, t + s)), 400)}"/><path class="drop" d="M${a.X(all)} ${a.Y(0)}V${a.Y(1)}"/>`);
    $('val').innerHTML = `${tr`只看数据`}    <b>${only.toFixed(3)}</b>\n${tr`加上先验`}    <b>${all.toFixed(3)}</b>`;
    $('note').textContent = !s ? tr`什么都不预先相信，先验是平的，结果和最大似然一样。` : h + t < 5 ? tr`数据才 ${h + t} 次，先验说了算，把 1 拉回了合理的地方。` : h + t < 50 ? tr`两边都有份量，结果落在中间。` : tr`数据有 ${h + t} 次，先验几乎插不上话了。`;
    press(tabs, d);
  };
  const tabs = DATA.map(([h, t], i) => make('btn', tr`${h} 正 ${t} 反`, () => { d = i; draw(); }));
  $('tabs').append(...tabs);
  $('s').addEventListener('input', draw);
  draw();
}

const quiz = choose([
  { ask: '最大似然和贝叶斯是什么关系？', options: ['先做最大似然，再用后验修正', '两条并列的路，都要用到似然', '同一件事的两个名字'], right: 1, why: '最大似然只用似然，直接找最高点；贝叶斯把先验和似然乘起来，得到一整条后验曲线。' },
  { ask: '训练时在损失里加上 λ·‖w‖²，相当于相信什么？', options: ['权重应该大一些', '权重应该不大', '权重应该是整数'], right: 1, why: '这就是一个以 0 为中心的高斯先验，取负对数以后正好是平方。它叫正则化，用来防止模型死记硬背。' }
]);

export const mounts = { tug, quiz };
