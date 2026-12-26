// 5.1 线性回归的 demo。在页面里写 <Demo name="linreg/squares" />。
import { setup } from '../shelf/dom.js';
import { axes, fix } from '../plot/math.js';
import { choose, plot, range } from '../plot/dom.js';
import { BEST, FLOOR, NOBIAS, X, Y, errors, grad, mse } from './math.js';
import { tr } from '../i18n/index.js';

// ---------- 误差的平方，就是真的画一个正方形 ----------
function squares(root) {
  const a = axes({ w: 340, h: 300, x: [0, 5.8], y: [0, 26], l: 30 }), unit = a.Y(0) - a.Y(1);
  const $ = setup(root, `<div id="plot"></div>${range('w', [0, 7, 0.05], 1.5, tr`每斤多少钱 w`)}${range('b', [0, 12, 0.1], 10, tr`配送费 b`)}
    <div class="acts"><button class="btn" id="pin" type="button" aria-pressed="false">${tr`不许有 b`}</button><button class="btn" id="best" type="button">${tr`放到最好`}</button></div><p class="ask small" id="val" aria-live="polite"></p><p class="note tall" id="note"></p>`, 'mid');
  let pin = false;
  const draw = () => {
    const w = Number($('w').value), b = pin ? 0 : Number($('b').value), e = errors(w, b), L = mse(w, b), g = grad(w, b);
    $('wV').textContent = w.toFixed(2); $('bV').textContent = b.toFixed(1);
    $('b').disabled = pin;
    $('pin').setAttribute('aria-pressed', String(pin));
    $('plot').innerHTML = plot(a, { xs: [1, 2, 3, 4, 5], ys: [0, 10, 20], x: tr`斤`, y: tr`总价（元）`, label: tr`斤数和总价，一条线，每个点到线的误差画成正方形` }, X.map((x, i) => {
      const s = Math.abs(e[i]) * unit, top = Math.min(a.Y(Y[i]), a.Y(Y[i] + e[i]));
      return `<rect class="sq" x="${e[i] > 0 ? a.X(x) - s : a.X(x)}" y="${top}" width="${s}" height="${s}"/>`;
    }).join('') + `<path class="tan" d="${a.path((x) => w * x + b, 1, 0, Math.min(5.8, w ? (26 - b) / w : 5.8))}"/>` + X.map((x, i) => `<circle class="spot" cx="${a.X(x)}" cy="${a.Y(Y[i])}" r="4"/>`).join(''));
    $('val').innerHTML = `${tr`正方形的平均面积`} <b>${L.toFixed(2)}</b>`;
    const done = pin ? Math.abs(w - NOBIAS) < 0.04 : L < FLOOR + 0.02;
    $('note').textContent = done ? (pin ? tr`这已经是最好的了，可线必须过原点，左边全低估，右边全高估。不是没调好，是这种线做不到。` : tr`最好的一条。面积不是 0，因为点本来就不在一条直线上。`)
      : pin ? tr`没有 b，线永远从原点出发，只能转，不能上下挪。` : tr`梯度：w 是 ${fix(g[0], 1)}，b 是 ${fix(g[1], 1)}。` + (Math.abs(g[0]) > Math.abs(g[1]) ? (g[0] > 0 ? tr`先把 w 调小试试。` : tr`先把 w 调大试试。`) : g[1] > 0 ? tr`先把 b 调小试试。` : tr`先把 b 调大试试。`);
  };
  ['w', 'b'].forEach((id) => $(id).addEventListener('input', draw));
  $('pin').addEventListener('click', () => { pin = !pin; draw(); });
  $('best').addEventListener('click', () => { if (pin) $('w').value = NOBIAS; else { $('w').value = BEST[0]; $('b').value = BEST[1]; } draw(); });
  draw();
}

const quiz = choose([
  { ask: 'X 是 (8, 1)，8 份订单，每份一个特征。添上一列 1 以后，shape 是？', code: 'np.hstack((X, np.ones((8, 1))))', options: ['(9, 1)', '(8, 2)', '(8, 1)'], right: 1, why: '每一层多了一格，层数不变。w 也从 (1,) 变成 (2,)，最后那个就是 b。' },
  { ask: '下面哪个能造出一列 1？', options: ['np.ones(8, 1)', 'np.ones(8)', 'np.ones((8, 1))'], right: 2, why: 'shape 是一个元组，要多写一层括号。np.ones(8) 是一排，(8,)，和 (8, 1) 拼不到一起。' },
  { ask: '一条线把所有点都高估了，w 和 b 的梯度是正还是负？斤数都是正的。', options: ['都是正的', '都是负的', '一正一负'], right: 0, why: '误差是预测减真实，全是正的；乘上正的斤数，还是正的。往反方向走，两个都调小。' }
]);

export const mounts = { squares, quiz };
