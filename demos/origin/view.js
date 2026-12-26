// 4.4 的 demo。在页面里写 <Demo name="origin/chain" />。
import { make, setup } from '../shelf/dom.js';
import { svg } from '../pixel/math.js';
import { H, W as WIDE } from '../nearest/math.js';
import { NEW6 } from '../pairs/math.js';
import { density } from '../gauss/math.js';
import { axes, fix } from '../plot/math.js';
import { choose, plot, press, range } from '../plot/dom.js';
import { BESTK, BUY, CE, LIKELY, LOGS, NOISE, RIGHT, errors, mse, nll } from './math.js';
import { tr } from '../i18n/index.js';

const picture = (flat) => svg(Array.from({ length: H }, (_, r) => flat.slice(r * WIDE, (r + 1) * WIDE)));

// ---------- 从“这批答案出现的概率”一步步走到交叉熵 ----------
function chain(root) {
  const S = LOGS.reduce((a, b) => a + b, 0);
  const STEPS = [
    [tr`每张图`, RIGHT.map((p) => p.toFixed(3)), '', '', tr`模型给每张图的正确答案留了多少概率。答案好比抛出来的，这就是“抛出它”的机会。`],
    [tr`乘起来`, RIGHT.map((p) => p.toFixed(3)), ' × ', LIKELY.toFixed(4), tr`6 张图互不影响，全抛对的机会就是乘积。这就是似然：把参数当成未知的，它越大越好。`],
    [tr`取对数`, LOGS.map((v) => fix(v, 3)), ' + ', fix(S, 3), tr`乘变成加。最高点的位置没变。`],
    [tr`加负号`, LOGS.map((v) => fix(-v, 3)), ' + ', fix(-S, 3), tr`习惯上损失越小越好，所以翻过来。`],
    [tr`除以 6`, LOGS.map((v) => fix(-v, 3)), ' + ', CE.toFixed(3), tr`求个平均，图多图少都能比。0.097，和 2.7 算出的交叉熵一模一样。它就是交叉熵。`]
  ];
  const $ = setup(root, `<div class="tabs wrap" id="tabs"></div><div class="six" id="six"></div><p class="ask" id="val" aria-live="polite"></p><p class="note tall" id="note" aria-live="polite"></p>`, 'wide');
  const show = (k) => {
    const [, each, op, all, say] = STEPS[k];
    $('six').innerHTML = NEW6.map((q, i) => `<div><div class="still">${picture(q)}</div><code>${each[i]}</code></div>`).join('');
    $('val').innerHTML = all ? `${k === 4 ? `(${tr`加起来`}) ÷ 6` : op === ' × ' ? tr`全部相乘` : tr`全部相加`} = <b>${all}</b>` : '&nbsp;';
    $('note').textContent = say;
    press(tabs, k);
  };
  const tabs = STEPS.map(([t], k) => make('btn', t, () => show(k)));
  $('tabs').append(...tabs);
  show(0);
}

// ---------- 每个点头上都立着一座钟 ----------
function bells(root) {
  const a = axes({ x: [0, 5.4], y: [0, 17], h: 250 }), b = axes({ x: [1.5, 4.5], y: [0, 1.05], h: 170 });
  const $ = setup(root, `<div class="duo even"><div id="left"></div><div id="right"></div></div>${range('k', [1.5, 4.5, 0.01], 2, tr`每斤几块钱`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'wide');
  const M = Math.max(mse(1.5), mse(4.5)), lo = nll(BESTK), N = Math.max(nll(1.5), nll(4.5)) - lo;
  const draw = () => {
    const k = Number($('k').value), e = errors(k);
    $('kV').textContent = k.toFixed(2);
    $('left').innerHTML = plot(a, { xs: [1, 2, 3, 4, 5], ys: [0, 5, 10, 15], x: tr`斤`, y: tr`价钱`, label: tr`买香蕉的斤数和价钱，每个预测的地方立着一座钟` }, `<path class="tan" d="${a.path((x) => k * x, 1, 0, Math.min(5.4, 17 / k))}"/>${BUY.map(([x, y], i) => {
      const pts = Array.from({ length: 41 }, (_, j) => { const t = k * x - 3 + (6 * j) / 40; return [x + density(t, k * x, NOISE) * 1.5, t]; });
      return `<path class="fillup" d="${a.line(pts)}Z"/><path class="stick" d="M${a.X(x)} ${a.Y(y)}H${a.X(x + density(y, k * x, NOISE) * 1.5)}"/><circle class="spot" cx="${a.X(x)}" cy="${a.Y(y)}" r="4"/>`;
    }).join('')}`);
    $('right').innerHTML = plot(b, { xs: [2, 3, 4], ys: [], label: tr`两条曲线，最低点在同一个地方` }, `<path class="line" d="${b.path((v) => mse(v) / M)}"/><path class="soft" d="${b.path((v) => 0.08 + ((nll(v) - lo) / N) * 0.8)}"/><circle class="ball" cx="${b.X(k)}" cy="${b.Y(mse(k) / M)}" r="6"/><circle class="ball" cx="${b.X(k)}" cy="${b.Y(0.08 + ((nll(k) - lo) / N) * 0.8)}" r="4"/>`) + `<p class="src">${tr`平方误差`}  <b>${mse(k).toFixed(2)}</b>\n${tr`负对数似然`} <b>${nll(k).toFixed(2)}</b></p>`;
    $('note').textContent = Math.abs(k - BESTK) < 0.02 ? tr`两条曲线同时到底，都在 ${BESTK.toFixed(2)}。最大似然和最小平方误差，选的是同一条线。` : Math.max(...e.map(Math.abs)) > 3 ? tr`有的点掉到钟外面去了，那里的密度几乎是 0，似然被它拖得很低。` : tr`钟立在预测的价钱上，真实的价钱落在离山顶越近的地方，黄线越长。`;
  };
  $('k').addEventListener('input', draw);
  draw();
}

const quiz = choose([
  { ask: '逻辑回归里，每个答案 y 被看成什么？', options: ['一次抛硬币的结果，正面的概率由模型给', '一个固定不变的数', '一座钟上的一点'], right: 0, why: '长得一样的两张图，答案也可能不同，所以把答案看成随机的，模型给的是它的概率。' },
  { ask: '预测房价，假设误差服从高斯分布。最大似然对应哪个损失？', options: ['交叉熵', '平方误差的平均', '猜错的个数'], right: 1, why: '高斯密度的指数里就是平方，取对数、加负号以后，只剩平方误差还和参数有关。' },
  { ask: '不知道误差的 σ 是多大，还能训练吗？', options: ['不能，先得估出 σ', '能，σ 只把曲线压扁拉长，最低点不动'], right: 1, why: '(w − 3)² 和 (w − 3)² ÷ 10，最低点都在 w = 3。' }
]);

export const mounts = { chain, bells, quiz };
