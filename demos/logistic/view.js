// 5.5 逻辑回归的 demo。在页面里写 <Demo name="logistic/field" />。
import { make, setup } from '../shelf/dom.js';
import { clamp, fix } from '../plot/math.js';
import { choose, drag, press, range, ticker } from '../plot/dom.js';
import { POINTS, accuracy, loss, prob, run, step } from './math.js';
import { tr } from '../i18n/index.js';

const R = 3, S = 300, at = (v) => ((v + R) / (2 * R)) * S;
/** 底色是概率：黄的一边是“熟”，紫的一边是“没熟” */
const field = (w) => {
  const N = 30, u = S / N, cells = [];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const p = prob(w, [((c + 0.5) / N) * 2 * R - R, R - ((r + 0.5) / N) * 2 * R]), a = Math.abs(p - 0.5) * 1.1; if (a > 0.02) cells.push(`<rect class="${p > 0.5 ? 'yes' : 'non'}" x="${c * u}" y="${r * u}" width="${u}" height="${u}" opacity="${a.toFixed(2)}"/>`); }
  const [a, b, d] = w, line = Math.hypot(a, b) < 1e-6 ? '' : (() => { const n = Math.hypot(a, b), p = [(-d * a) / n ** 2, (-d * b) / n ** 2], q = [-b / n, a / n]; return `<path class="border" d="M${at(p[0] - 9 * q[0])} ${S - at(p[1] - 9 * q[1])}L${at(p[0] + 9 * q[0])} ${S - at(p[1] + 9 * q[1])}"/>`; })();
  return cells.join('') + line;
};
const dots = (pts, w) => pts.map((p) => `<circle class="${p[2] ? 'ripe' : 'raw'} ${w && (prob(w, p) >= 0.5) !== Boolean(p[2]) ? 'miss' : ''}" cx="${at(p[0])}" cy="${S - at(p[1])}" r="5"/>`).join('');
const frame = (inside, label) => `<svg class="pl field" viewBox="0 0 ${S} ${S}" role="img" aria-label="${label}">${inside}<text x="${S - 6}" y="${S - 6}" text-anchor="end">${tr`越黄 →`}</text><text x="6" y="16">${tr`↑ 越软`}</text></svg>`;

// ---------- 现场训练，还能自己加点 ----------
function train(root) {
  const $ = setup(root, `<div id="plot"></div><div class="acts"><button class="act" id="go" type="button"></button><button class="btn" id="one" type="button">${tr`走一步`}</button><button class="btn" id="zero" type="button">${tr`重来`}</button></div>
    <div class="tabs" id="tabs"></div><p class="ask small" id="val" aria-live="polite"></p><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let w = [0, 0, 0], n = 0, pts = [...POINTS], kind = 1;
  $('plot').innerHTML = frame('<g id="in"></g>', tr`一堆香蕉，横着是黄的程度，竖着是软的程度，一条线把熟的和没熟的分开`);
  const draw = () => {
    $('in').innerHTML = field(w) + dots(pts, n ? w : null);
    $('val').innerHTML = `${tr`损失`} <b>${loss(w, pts).toFixed(3)}</b>&emsp;${tr`准确率`} <b>${n ? `${Math.round(accuracy(w, pts) * 100)}%` : '–'}</b>`;
    $('go').textContent = t.on ? tr`停` : tr`训练`;
    $('note').textContent = !n ? tr`黄点是熟的，紫点是没熟的。权重全是 0，每个点都是五成，损失 0.693，也就是 ln 2。` : n < 4 ? tr`第 ${n} 步。第一步就找对了大方向，后面主要是越来越敢肯定。` : tr`第 ${n} 步。圈出来的是分错的。点一下空地，加几个捣乱的点，再接着训练。`;
    press(tabs, 1 - kind);
  };
  const t = ticker(() => { for (let i = 0; i < 2; i++) w = step(w, pts, 0.5); n += 2; if (n >= 600) t.on = false; draw(); return n < 600; });
  const tabs = [tr`点一下加个熟的`, tr`点一下加个没熟的`].map((s, i) => make('btn', s, () => { kind = 1 - i; draw(); }));
  $('tabs').append(...tabs);
  root.querySelector('svg').addEventListener('click', (e) => { const r = e.currentTarget.getBoundingClientRect(); pts = [...pts, [((e.clientX - r.left) / r.width) * 2 * R - R, R - ((e.clientY - r.top) / r.height) * 2 * R, kind]]; draw(); });
  $('go').addEventListener('click', () => { if (t.on) t.stop(); else { if (n >= 600) n = 4; t.start(); } draw(); });
  $('one').addEventListener('click', () => { t.stop(); w = step(w, pts, 0.5); n++; draw(); });
  $('zero').addEventListener('click', () => { t.stop(); w = [0, 0, 0]; n = 0; pts = [...POINTS]; draw(); });
  draw();
  return () => t.stop();
}

// ---------- 权重整体放大：线不动，把握变大 ----------
function sure(root) {
  const base = run(60), size = Math.hypot(base[0], base[1]);
  const $ = setup(root, `<div id="plot"></div>${range('s', [-1, 1, 0.05], 0, tr`w 和 b 一起乘上`)}<p class="ask small" id="val" aria-live="polite"></p><p class="note tall" id="note"></p>`, 'mid');
  $('plot').innerHTML = frame('<g id="in"></g>', tr`拖动那个点，看它的概率`);
  let p = [1.2, 0.4];
  const draw = () => {
    const k = 10 ** Number($('s').value), w = base.map((v) => v * k), z = w[0] * p[0] + w[1] * p[1] + w[2], d = z / (size * k);
    $('sV').textContent = `×${k.toFixed(k < 1 ? 2 : 1)}`;
    $('in').innerHTML = field(w) + `<circle class="ball" cx="${at(p[0])}" cy="${S - at(p[1])}" r="8"/>`;
    $('val').innerHTML = `z = ${fix(z)}&emsp;p = <b>${prob(w, p).toFixed(3)}</b>`;
    $('note').textContent = tr`这个点离线 ${Math.abs(d).toFixed(2)}，一直没变。` + (k > 3 ? tr`线也没动，可是颜色一过线就翻脸：模型变得非常肯定。` : k < 0.4 ? tr`线没动，两边却都淡了：模型什么都不敢肯定。` : tr`拖那个黄球，再拖滑块，看哪个变，哪个不变。`);
  };
  drag(root.querySelector('svg'), (x, y) => { p = [clamp((x / S) * 2 * R - R, -R, R), clamp(R - (y / S) * 2 * R, -R, R)]; draw(); });
  $('s').addEventListener('input', draw);
  draw();
}

const quiz = choose([
  { ask: 'w = [1, 2]，b = −3。点 (2, 1) 被判成哪一类？', options: ['1，因为 z = 1 > 0', '0，因为 z = −1 < 0', '正好在线上'], right: 0, why: 'z = 1×2 + 2×1 − 3 = 1，大于 0，p 就大于 0.5。' },
  { ask: 'sigmoid 是弯的，为什么分界线是直的？', options: ['其实是弯的，看不出来', '弯的只是概率，p = 0.5 的地方就是 z = 0，那是一条直线', '因为只有两个特征'], right: 1, why: 'σ 只把得分换成概率，不改变谁在哪一边。所以逻辑回归叫线性分类器。' },
  { ask: '为什么不直接拿准确率当损失？', options: ['准确率太难算', '参数动一点点，准确率常常一点不变，梯度是 0', '准确率不能求平均'], right: 1, why: '没有点跨过分界线，准确率就纹丝不动，不知道往哪走。所以训练看交叉熵，汇报看准确率。' }
]);

export const mounts = { field: train, sure, quiz };
