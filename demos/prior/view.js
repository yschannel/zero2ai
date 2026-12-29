// 4.5 先验的 demo。在页面里写 <Demo name="prior/tug" />。
import { make, setup } from '../shelf/dom.js';
import { axes, clamp, fix } from '../plot/math.js';
import { choose, press, range } from '../plot/dom.js';
import { dot, on, seg, word } from '../plot/draw.js';
import { formula } from '../plot/formula.js';
import { DATA, bell, bestW, curve, fitLoss, peak, penalty, total } from './math.js';
import { tr } from '../i18n/index.js';

const safe = (f) => (p) => f(clamp(p, 1e-9, 1 - 1e-9));

// ---------- 开头：你有多相信它是公平的 ----------
function believe(root) {
  const a = axes({ w: 320, h: 150, x: [0, 1], y: [0, 1.1], l: 12, r: 12, t: 20, b: 26 });
  const $ = setup(root, `<div class="coins">${[0, 1, 2].map(() => `<span class="coin h">${tr`正反`[0]}</span>`).join('')}</div>${range('s', [0, 30, 1], 0, tr`你有多相信它是公平的`)}<div id="top"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const draw = () => {
    const s = Number($('s').value), best = peak(3, 0, s), X = a.X(best);
    $('sV').textContent = s;
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 150" role="img" aria-label="${tr`综合以后，每个 p 有多说得通`}"><path class="axis" d="M12 ${a.Y(0)}H308"/><text x="12" y="${a.Y(0) + 16}">0</text>${best < 0.88 ? `<text x="308" y="${a.Y(0) + 16}" text-anchor="end">1</text>` : ''}<path class="curve" d="${a.path(safe(curve(3 + s, s)), 300)}"/><path class="guide" d="M${X.toFixed(1)} ${a.Y(0)}V${a.Y(1)}"/>${dot('fg', [X, a.Y(1)], 5)}${word('g', clamp(X, 30, 280), a.Y(0) + 16, 'middle', best.toFixed(2))}</svg>`;
    $('note').textContent = s ? tr`同样是 3 次正面，结论从 1 退到了 ${best.toFixed(2)}。` : tr`一点都不信：只看数据，结论是 p = 1，永远是正面。往右拖。`;
  };
  $('s').addEventListener('input', draw);
  draw();
}

// ---------- 先验 × 似然 = 后验：同一个 p，上下两个高度相乘 ----------
function tug(root, eqEl) {
  const rows = ['prior', 'like', 'post'], tone = ['p', 'b', 'g'], A = rows.map((_, i) => axes({ w: 320, h: 300, x: [0, 1], y: [0, 1], l: 12, r: 12, t: 24 + i * 92, b: 300 - 82 - i * 92 }));
  const $ = setup(root, `<div class="tabs wrap" id="tabs"></div><div id="top"></div>${range('s', [0, 30, 1], 5, tr`先验：事先各见过几次正、反`)}<div class="trio two" id="val" aria-live="polite"></div><p class="note tall" id="note"></p>`, 'mid');
  let d = 0, lit = '';
  const draw = () => {
    const s = Number($('s').value), [h, t] = DATA[d], F = [curve(s, s), curve(h, t), curve(h + s, t + s)], P = [0.5, h / (h + t), peak(h, t, s)], NAME = [tr`先验`, tr`似然`, tr`后验`];
    $('sV').textContent = s;
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 300" role="img" aria-label="${tr`从上到下是先验、似然和后验，后验的最高点在另外两个之间`}">${rows.map((name, i) => { const a = A[i], flat = !i && !s; return `<g class="${on(lit, name)}"><path class="axis" d="M12 ${a.Y(0)}H308"/><path class="${tone[i]}" d="${a.path(safe(F[i]), 400)}"/>${flat ? '' : `<path class="guide" d="M${a.X(P[i]).toFixed(1)} ${a.Y(0)}V${a.Y(1)}"/>${dot(`f${tone[i]}`, [a.X(P[i]), a.Y(1)], 4)}${word(tone[i], clamp(a.X(P[i]), 22, 290), a.Y(0) + 15, 'middle', P[i].toFixed(2))}`}<text class="big" x="14" y="${a.Y(1) + 6}">${NAME[i]}</text></g>`; }).join('')}<text x="308" y="296" text-anchor="end">p →</text></svg>`;
    $('val').innerHTML = [[tr`只看数据`, P[1]], [tr`加上先验`, P[2]]].map(([n, v]) => `<div><small>${n}</small><code>${v.toFixed(3)}</code></div>`).join('');
    $('note').textContent = lit === 'prior' ? tr`粉：看数据之前。s 越大，越集中在 0.5。` : lit === 'like' ? tr`蓝：数据怎么说。抛得越多，它越尖。` : lit === 'post' ? tr`绿：两条曲线上下相乘。哪条更尖，它就更靠近哪条。` : !s ? tr`先验是平的，乘上去什么也不改，结果和最大似然一样。` : h + t < 5 ? tr`数据才 ${h + t} 次，似然又宽又平，先验说了算。` : h + t < 50 ? tr`两边都有份量，结果落在中间。` : tr`数据有 ${h + t} 次，似然尖得多，先验几乎说不上话了。`;
    press(tabs, d);
  };
  const tabs = DATA.map(([h, t], i) => make('btn', tr`${h} 正 ${t} 反`, () => { d = i; draw(); }));
  $('tabs').append(...tabs);
  formula(eqEl, ['post green', 'prior pink', 'like blue'], (name) => { lit = name; draw(); });
  $('s').addEventListener('input', draw);
  draw();
}

// ---------- 先验取负对数：越不可信，罚得越重 ----------
function flip(root, eqEl) {
  const a = axes({ w: 320, h: 290, x: [-3, 3], y: [0, 0.52], l: 12, r: 12, t: 24, b: 166 }), b = axes({ w: 320, h: 290, x: [-3, 3], y: [0, 8], l: 12, r: 12, t: 158, b: 26 });
  const $ = setup(root, `<div id="top"></div>${range('w', [-3, 3, 0.05], 1.5, 'w')}${range('t', [0.8, 3, 0.05], 1, 'τ')}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const draw = () => {
    const w = Number($('w').value), t = Number($('t').value), { rest, sq } = penalty(w, t), X = a.X(w), c = Number(rest.toFixed(2)), q = Number(sq.toFixed(2)), far = Math.abs(w) > 2, low = far ? 'middle' : w < 0 ? 'end' : 'start', at = far ? clamp(X, 32, 288) : X + (w < 0 ? -7 : 7);
    $('wV').textContent = fix(w); $('tV').textContent = t.toFixed(2);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 290" role="img" aria-label="${tr`上面是先验这座钟，下面是它的负对数，像一只碗`}"><text x="14" y="16">↑ P(w)</text><text x="14" y="150">↑ −ln P(w)</text><path class="axis" d="M12 ${a.Y(0)}H308M12 ${b.Y(0)}H308"/>${[-2, 0, 2].map((v) => `<text x="${a.X(v)}" y="${b.Y(0) + 16}" text-anchor="middle">${fix(v, 0)}</text>`).join('')}<text x="308" y="${b.Y(0) + 16}" text-anchor="end">w →</text>
      <path class="curve" d="${a.path((x) => bell(x, t), 120)}"/>${seg('b bar3', [X, a.Y(0)], [X, a.Y(bell(w, t))])}${word('b', at, a.Y(bell(w, t)) - (far ? 12 : 5), low, fix(bell(w, t), 3))}
      <g class="${on(lit, 'all')}"><path class="p" d="${b.path((x) => penalty(x, t).all, 120)}"/>${dot('fp', [X, b.Y(rest + sq)], 4.5)}</g><g class="${on(lit, 'rest')}">${seg('n bar3', [X, b.Y(0)], [X, b.Y(rest)])}<path class="guide" d="M12 ${b.Y(rest).toFixed(1)}H308"/></g><g class="${on(lit, 'sq')}">${seg('o bar3', [X, b.Y(rest)], [X, b.Y(rest + sq)])}</g></svg>`;
    eq.set('all', fix(c + q)); eq.set('rest', fix(c)); eq.set('sq', fix(q));
    $('note').textContent = lit === 'rest' ? tr`白：不管 w 是多少，都是这么多，不影响最低点。` : lit === 'sq' ? tr`橙：离 0 越远越高，按平方涨。` : Math.abs(w) < 0.05 ? tr`w = 0，先验最高，罚得最轻。` : tr`左右拖 w：上面的蓝线越短，下面的粉点越高。τ 越小，钟越窄，碗越陡。`;
  };
  const eq = formula(eqEl, ['all pink', 'rest', 'sq orange'], (name) => { lit = name; draw(); });
  ['w', 't'].forEach((id) => $(id).addEventListener('input', draw));
  draw();
}

// ---------- 正则化：损失里多了一只以 0 为底的碗 ----------
function pull(root, eqEl) {
  const a = axes({ w: 320, h: 220, x: [0, 4.4], y: [0, 40], l: 12, r: 12, t: 24, b: 26 });
  const $ = setup(root, `<div id="top"></div>${range('l', [0, 8, 0.1], 2, 'λ')}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const draw = () => {
    const lam = Number($('l').value), w = bestW(lam), w0 = bestW(0), draw1 = (f) => { const xs = Array.from({ length: 221 }, (_, i) => i / 50).filter((x) => f(x) <= 40); return a.line(xs.map((x) => [x, f(x)])); }, top = (x, f) => [a.X(x), a.Y(f)];
    $('lV').textContent = lam.toFixed(1);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 220" role="img" aria-label="${tr`三条曲线：均方误差、λw² 和它们的和，和的最低点被拉向 0`}"><path class="axis" d="M12 24V${a.Y(0)}H308"/><text x="18" y="16">${tr`↑ 损失`}</text><text x="308" y="${a.Y(0) + 16}" text-anchor="end">w →</text>
      <g class="${on(lit, 'fit')}"><path class="b" d="${draw1(fitLoss)}"/>${dot('fb', top(w0, fitLoss(w0)), 4)}</g><g class="${on(lit, 'reg')}"><path class="p" d="${draw1((x) => lam * x * x)}"/></g><g class="${on(lit, 'all')}"><path class="g" d="${draw1((x) => total(x, lam))}"/><path class="guide" d="M${a.X(w).toFixed(1)} ${a.Y(0)}V${a.Y(total(w, lam)).toFixed(1)}"/>${dot('fg', top(w, total(w, lam)), 5)}${word('g', a.X(w), a.Y(0) + 16, 'middle', w.toFixed(2))}</g></svg>`;
    const parts = [fitLoss(w), lam * w * w].map((v) => Number(v.toFixed(2)));
    eq.set('all', fix(parts[0] + parts[1])); eq.set('fit', fix(parts[0])); eq.set('reg', fix(parts[1]));
    $('note').textContent = lit === 'fit' ? tr`蓝：只听数据，最低点在 ${w0.toFixed(2)}。` : lit === 'reg' ? tr`粉：w 越大，罚得越重。最低点在 0。` : lam ? tr`绿是蓝加粉。λ 越大，最低点被拉得离 0 越近，现在是 ${w.toFixed(2)}。` : tr`λ = 0，没有先验，和原来的损失一样，最低点在 ${w0.toFixed(2)}。`;
  };
  const eq = formula(eqEl, ['all green', 'fit blue', 'reg pink'], (name) => { lit = name; draw(); });
  $('l').addEventListener('input', draw);
  draw();
}

const quiz = choose([
  { ask: '最大似然和贝叶斯是什么关系？', options: ['先做最大似然，再用后验修正', '两条并列的路，都要用到似然', '同一件事的两个名字'], right: 1, why: '最大似然只用似然，直接找最高点；贝叶斯把先验和似然乘起来，得到一整条后验曲线。' },
  { ask: '先验是 5 正 5 反，又抛出 3 正 0 反。后验的最高点在哪？', options: ['8 ÷ 13', '3 ÷ 3', '5 ÷ 10'], right: 0, why: '指数相加：p 的 8 次方乘 (1 − p) 的 5 次方，最高点是 8 ÷ (8 + 5)。' },
  { ask: '训练时在损失里加上 λ·‖w‖²，相当于相信什么？', options: ['权重应该大一些', '权重应该不大', '权重应该是整数'], right: 1, why: '这就是一个以 0 为中心的高斯先验，取负对数以后正好是平方。它叫正则化，用来防止模型死记硬背。' }
]);

export const mounts = { believe, tug, flip, pull, quiz };
