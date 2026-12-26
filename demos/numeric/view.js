// 3.2 数值梯度的 demo。在页面里写 <Demo name="numeric/secant" />。
import { make, setup } from '../shelf/dom.js';
import { axes, fix } from '../plot/math.js';
import { choose, guess, plot, press, range } from '../plot/dom.js';
import { AT, CURVE, EXACT, PICK, TRUE, cube, moved, same, slopes } from './math.js';
import { tr } from '../i18n/index.js';

// ---------- 割线怎么贴上切线 ----------
function secant(root) {
  const a = axes({ x: [0.8, 3.2], y: [-7, 34], h: 240 });
  const $ = setup(root, `<div class="tabs" id="tabs"></div><div id="plot"></div>${range('e', [0.02, 1, 0.02], 0.8, 'ε')}<p class="ask small" id="val" aria-live="polite"></p><p class="note tall" id="note"></p>`, 'mid');
  const WAYS = [['forward', tr`只往右挪`], ['backward', tr`只往左挪`], ['central', tr`两边都挪`]];
  let way = 0;
  const draw = () => {
    const e = Number($('e').value), key = WAYS[way][0], s = slopes(e)[key], from = way === 0 ? AT : AT - e, to = way === 1 ? AT : AT + e, line = (x) => cube(from) + s * (x - from);
    $('eV').textContent = e.toFixed(2);
    $('plot').innerHTML = plot(a, { xs: [1, 2, 3], ys: [0, 10, 20], label: tr`一条曲线，过两个点的直线，和真正的切线` }, `<path class="line" d="${a.path(cube)}"/><path class="faint" d="${a.path((x) => 8 + TRUE * (x - 2), 1, 1.1, 3)}"/>
      <path class="tan" d="${a.path(line, 1, 0.95, 3.05)}"/><circle class="ball" cx="${a.X(from)}" cy="${a.Y(cube(from))}" r="5"/><circle class="ball" cx="${a.X(to)}" cy="${a.Y(cube(to))}" r="5"/>`);
    $('val').innerHTML = `${tr`斜率`} <b>${s.toFixed(2)}</b>`;
    $('note').textContent = tr`真正的斜率是 12，差了 ${fix(s - TRUE)}。` + (way === 2 ? tr`两边的误差一正一负，几乎抵消了。` : tr`曲线在拐弯，只看一边就会偏。`);
    press(tabs, way);
  };
  const tabs = WAYS.map(([, t], i) => make('btn', t, () => { way = i; draw(); }));
  $('tabs').append(...tabs);
  $('e').addEventListener('input', draw);
  draw();
}

// ---------- 步子能不能小得没边 ----------
function digits(root) {
  const a = axes({ x: [0, -16], y: [-11, 0.5], h: 210, l: 44 });
  const $ = setup(root, `${range('p', [1, 16, 1], 2, tr`ε 缩小`)}<div class="twin" id="twin"></div><p class="ask small" id="val" aria-live="polite"></p><div id="plot"></div><p class="note tall" id="note"></p>`, 'mid');
  const truth = EXACT.W[0][PICK], power = (p) => `10<sup>−${p}</sup>`;
  const draw = () => {
    const p = Number($('p').value), e = 10 ** -p, up = moved(e), down = moved(-e), s = (up - down) / (2 * e), A = up.toFixed(17), B = down.toFixed(17), n = same(A, B);
    $('pV').innerHTML = power(p);
    $('twin').innerHTML = [[tr`往右挪`, A], [tr`往左挪`, B]].map(([t, v]) => `<div><small>${t}</small><code><s>${v.slice(0, n)}</s><b>${v.slice(n)}</b></code></div>`).join('');
    $('val').innerHTML = `${tr`算出的斜率`} <b>${fix(s, 9)}</b><small>${tr`公式给的 ${fix(truth, 9)}`}</small>`;
    const at = CURVE.find((c) => c.p === p);
    $('plot').innerHTML = plot(a, { xs: [[-1, 'ε=10⁻¹'], [-5, '10⁻⁵'], [-10, '10⁻¹⁰'], [-15, '10⁻¹⁵']], ys: [[0, '1'], [-5, '10⁻⁵'], [-10, '10⁻¹⁰']], y: tr`整个梯度的相对误差`, label: tr`ε 和误差的关系，中间最低` }, `<path class="soft" d="${a.line(CURVE.map((c) => [-c.p, Math.log10(c.forward)]))}"/><path class="line" d="${a.line(CURVE.map((c) => [-c.p, Math.log10(c.central)]))}"/>
      <text x="${a.X(-3.4)}" y="${a.Y(-1.5)}">${tr`只挪一边`}</text><text x="${a.X(-0.5)}" y="${a.Y(-9)}">${tr`两边都挪`}</text><circle class="ball" cx="${a.X(-p)}" cy="${a.Y(Math.log10(at.central))}" r="6"/>`);
    $('note').textContent = p < 4 ? tr`步子还太大，割线离切线远。` : p < 8 ? tr`正好。两个损失的后半截不一样，减出来还剩很多位有用的数。` : n >= 18 ? tr`两个损失一模一样，减出来是 0，什么都没剩下。` : tr`步子太小，两个损失前面全一样（灰色的），一减就没了，只剩末尾几位零头，还不准。`;
  };
  $('p').addEventListener('input', draw);
  draw();
}

const count = guess({ ask: '1587 个参数，两边都挪，算一次梯度要算几次损失？', options: ['2 次', '1587 次', '3174 次'], right: 2 });
const quiz = choose([
  { ask: 'f(w) = w²，在 w = 3，ε = 0.1。两边都挪，算出来的斜率是多少？', code: '(3.1**2 - 2.9**2) / 0.2', options: ['6.1', '6', '5.9'], right: 1, why: '(9.61 − 8.41) ÷ 0.2 = 6，和 2w 一点不差。二次函数上，两边的误差正好完全抵消。' },
  { ask: 'f(w) = w[0]² + 3·w[0]·w[1]，w = [1, 2]。只挪 w[1]，斜率是多少？', options: ['8', '3', '11'], right: 1, why: 'w[0] 固定是 1，f 就是 1 + 3·w[1]，斜率是 3。w[0] 的那个才是 8。' },
  { ask: '为什么 ε 不能取 1e-20？', options: ['电脑记不住这么小的数', '加到权重上，权重根本没变', '算得太慢'], right: 1, why: '1e-20 本身记得住，可是小数只记得住约 16 位有效数字，1.0 + 1e-20 还是 1.0，两次损失一模一样。' }
]);

export const mounts = { secant, digits, count, quiz };
