// 5.5 决策边界的 demo。在页面里写 <Demo name="logistic/field" />。
import { make, setup } from '../shelf/dom.js';
import { axes, clamp, fix, sigmoid } from '../plot/math.js';
import { choose, drag, press, range, ticker } from '../plot/dom.js';
import { dot, on, seg, word } from '../plot/draw.js';
import { formula } from '../plot/formula.js';
import { APART, BLEND, DEMO, POINTS, accuracy, grad, history, loss, prob, run, size, step } from './math.js';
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

// ---------- 得分的三份，加起来看正负 ----------
function judge(root, eqEl) {
  const a = axes({ w: 320, h: 290, x: [-1, 4], y: [-1, 3], l: 12, r: 12, t: 24, b: 100 }), Z = (v) => 160 + v * 17, [u, v, b] = DEMO;
  const $ = setup(root, `<small class="cap">${tr`w₁ = 1，w₂ = 2，b = −3。拖动那个点`}</small><div id="top"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 290" role="img" aria-label="${tr`上面是一条直线和一个点，下面是得分的三份首尾相接`}"><g id="in"></g></svg>`;
  let p = [2, 1], lit = '';
  const draw = () => {
    const parts = [u * p[0], v * p[1], b].map((t) => Number(t.toFixed(1))), z = parts[0] + parts[1] + parts[2], stops = [0, parts[0], parts[0] + parts[1], z];
    $('in').innerHTML = `<path class="fy area" d="M${a.X(-1)} ${a.Y(2)}L${a.X(4)} ${a.Y(-0.5)}V24H12Z"/><path class="axis" d="M12 24V190H308"/><text x="18" y="16">${tr`↑ x₂ 有多软`}</text><text x="308" y="206" text-anchor="end">${tr`x₁ 有多黄 →`}</text><path class="n" d="M${a.X(-1)} ${a.Y(2)}L${a.X(4)} ${a.Y(-0.5)}"/>${word('n', 300, 180, 'end', 'z = 0')}
      <path class="guide" d="M160 216V282"/><text x="160" y="214" text-anchor="middle">0</text>${['b', 'p', 'o'].map((t, k) => `<g class="${on(lit, ['x1', 'x2', 'b'][k])}">${seg(`${t} bar3`, [Z(stops[k]), 228 + k * 14], [Z(stops[k + 1]), 228 + k * 14])}<path class="guide" d="M${Z(stops[k + 1])} ${228 + k * 14}v14"/></g>`).join('')}<g class="${on(lit, 'z')}">${seg('g bar3', [160, 270], [Z(z), 270])}${dot('fg', [Z(z), 270], 4.5)}</g>${dot('fn', [a.X(p[0]), a.Y(p[1])], 6)}`;
    ['x1', 'x2', 'b'].forEach((n, k) => eq.set(n, fix(parts[k], 1))); eq.set('z', fix(z, 1));
    $('note').textContent = Math.abs(z) < 0.05 ? tr`z 正好是 0，p 正好是 0.5。这样的点都在这条线上。` : z > 0 ? tr`z 是正的，p = ${sigmoid(z).toFixed(2)}，判成熟了。` : tr`z 是负的，p = ${sigmoid(z).toFixed(2)}，判成没熟。`;
  };
  drag(root.querySelector('svg'), (x, y) => { if (y > 200) return; p = [clamp(Math.round(a.toX(x) * 10) / 10, -1, 4), clamp(Math.round(a.toY(y) * 10) / 10, -1, 3)]; draw(); });
  const eq = formula(eqEl, ['z green', 'x1 blue', 'x2 pink', 'b orange'], (name) => { lit = name; draw(); });
  draw();
}

// ---------- 权重整体放大：线不动，距离不动，得分变大 ----------
function sure(root, eqEl) {
  const base = run(60);
  const $ = setup(root, `<div id="plot"></div>${range('s', [-1, 1, 0.05], 0, tr`w 和 b 一起乘上`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  $('plot').innerHTML = frame('<g id="in"></g>', tr`拖动那个点，看它的概率`);
  let p = [1.6, 0.9], lit = '';
  const draw = () => {
    const k = 10 ** Number($('s').value), w = base.map((v) => v * k), len = size(w), z = w[0] * p[0] + w[1] * p[1] + w[2], d = z / len, foot = [p[0] - (d * w[0]) / len, p[1] - (d * w[1]) / len];
    $('sV').textContent = `×${k.toFixed(k < 1 ? 2 : 1)}`;
    const far = Math.min(40, Math.floor(1.45 * R * len)), lines = len > 9 ? [] : Array.from({ length: 2 * far + 1 }, (_, i) => i - far).filter(Boolean);
    const cross = (t) => [-1, 1].map((q) => [at((-w[2] * w[0]) / len ** 2 + (t * w[0]) / len ** 2 - (q * 9 * w[1]) / len), S - at((-w[2] * w[1]) / len ** 2 + (t * w[1]) / len ** 2 + (q * 9 * w[0]) / len)]);
    const hits = lines.filter((t) => t / z > 0 && Math.abs(t) <= Math.abs(z)).map((t) => [p[0] + ((t - z) * w[0]) / len ** 2, p[1] + ((t - z) * w[1]) / len ** 2]);
    $('in').innerHTML = field(w) + `<g class="rung ${lit && lit !== 'len' ? 'off' : ''}">${lines.map((t) => { const [m, n] = cross(t); return `<path d="M${m[0].toFixed(1)} ${m[1].toFixed(1)}L${n[0].toFixed(1)} ${n[1].toFixed(1)}"/>`; }).join('')}</g><path class="todot ${lit && lit !== 'd' ? 'off' : ''}" d="M${at(p[0])} ${S - at(p[1])}L${at(foot[0])} ${S - at(foot[1])}"/><g class="hit ${lit && lit !== 'z' ? 'off' : ''}">${hits.map(([m, n]) => `<circle cx="${at(m).toFixed(1)}" cy="${(S - at(n)).toFixed(1)}" r="3.5"/>`).join('')}</g><circle class="ball" cx="${at(p[0])}" cy="${S - at(p[1])}" r="6"/>`;
    eq.set('z', fix(z)); eq.set('len', fix(len)); eq.set('d', fix(d));
    $('note').textContent = `p = ${prob(w, p).toFixed(3)}${tr`。`}` + (lit === 'd' ? tr`蓝线是点到线的距离，拖滑块，它不变。` : lit === 'len' ? (lines.length ? tr`每过一条橙线，得分差 1。权重越大，橙线越密。` : tr`橙线太密，画不下了：走一小步，得分就变很多。`) : lit === 'z' ? tr`从分界线走到黄球，每过一条橙线，得分变 1，用绿点标出。` : k > 3 ? tr`线没动，距离没动，可颜色一过线就翻脸：模型非常肯定。` : k < 0.4 ? tr`线没动，两边却都淡了：模型什么都不敢肯定。` : tr`拖那个黄球，再拖滑块，看哪个变，哪个不变。`);
  };
  drag(root.querySelector('svg'), (x, y) => { p = [clamp((x / S) * 2 * R - R, -R, R), clamp(R - (y / S) * 2 * R, -R, R)]; draw(); });
  const eq = formula(eqEl, ['z green', 'len orange', 'd blue'], (name) => { lit = name; draw(); });
  $('s').addEventListener('input', draw);
  draw();
}

// ---------- 对照：能完全分开，和混在一起 ----------
function grow(root) {
  const LAST = 600, EVERY = 10, SETS = [APART, BLEND], logs = SETS.map((pts) => history(pts, LAST, EVERY)), a = axes({ w: 320, h: 300, x: [0, LAST], y: [0, 6.5], l: 24, r: 12, t: 192, b: 26 }), M = 146, spot = (v) => ((v + R) / (2 * R)) * M;
  const $ = setup(root, `<div id="top"></div>${range('n', [0, LAST, EVERY], 0, tr`训练了几步`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const small = (k, w, x0) => {
    const len = size(w), end = len < 1e-6 ? null : [-1, 1].map((s) => { const p = [(-w[2] * w[0]) / len ** 2 - (s * 9 * w[1]) / len, (-w[2] * w[1]) / len ** 2 + (s * 9 * w[0]) / len]; return [spot(p[0]), M - spot(p[1])]; });
    return `<g transform="translate(${x0} 22)"><clipPath id="gr${k}"><rect width="${M}" height="${M}"/></clipPath><rect class="void" width="${M}" height="${M}"/><g clip-path="url(#gr${k})">${SETS[k].map((p) => dot(p[2] ? 'fy' : 'fv', [spot(p[0]), M - spot(p[1])], 2.6)).join('')}${end ? seg('n', ...end) : ''}</g></g>`;
  };
  const draw = () => {
    const n = Number($('n').value), i = n / EVERY, W = logs.map((l) => l[i]);
    $('nV').textContent = n;
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 300" role="img" aria-label="${tr`左边的两类能完全分开，右边混在一起，下面是权重的大小随步数的变化`}"><text class="big" x="8" y="14">${tr`能完全分开`}</text><text class="big" x="166" y="14">${tr`混进了 4 根`}</text>${small(0, W[0], 8)}${small(1, W[1], 166)}
      <text x="30" y="188">↑ ‖w‖</text><path class="axis" d="M24 192V274H308"/><text x="308" y="290" text-anchor="end">${tr`步数 →`}</text>${[2, 4, 6].map((v) => `<text x="18" y="${a.Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}${logs.map((l, k) => `<path class="${k ? 'p' : 'g'}" d="${a.line(l.slice(0, i + 1).map((w, m) => [m * EVERY, size(w)]))}"/>${dot(k ? 'fp' : 'fg', [a.X(n), a.Y(size(W[k]))], 4)}`).join('')}</svg>`;
    $('note').textContent = !n ? tr`绿的是左边，粉的是右边。往右拖。` : tr`左边 ‖w‖ = ${fix(size(W[0]))}，右边 ${fix(size(W[1]))}。` + (n > 200 ? tr`左边还在涨，右边早就停了。` : '');
  };
  $('n').addEventListener('input', draw);
  draw();
}

// ---------- 对照：准确率是台阶，交叉熵是斜坡 ----------
function stair(root) {
  const base = run(60), B = [-3, 3], A = [0, 1].map((k) => axes({ w: 320, h: 190, x: B, y: k ? [0, 1.4] : [0.4, 1], l: k ? 170 : 8, r: k ? 8 : 170, t: 32, b: 26 })), at2 = (b) => [base[0], base[1], b];
  const $ = setup(root, `<div id="top"></div>${range('b', [...B, 0.01], -1.5, tr`只动 b，把线平着挪`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const N = 240, xs = Array.from({ length: N + 1 }, (_, i) => B[0] + ((B[1] - B[0]) * i) / N), acc = xs.map((b) => [b, accuracy(at2(b), POINTS)]), ce = xs.map((b) => [b, loss(at2(b), POINTS)]);
  const stairs = acc.map(([x, y], i) => (i ? `H${A[0].X(x).toFixed(1)}V${A[0].Y(y).toFixed(1)}` : `M${A[0].X(x).toFixed(1)} ${A[0].Y(y).toFixed(1)}`)).join('');
  const draw = () => {
    const b = Number($('b').value), w = at2(b), y = [accuracy(w, POINTS), loss(w, POINTS)], g = grad(w, POINTS)[2];
    $('bV').textContent = fix(b);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 190" role="img" aria-label="${tr`左边准确率像台阶，右边交叉熵是光滑的曲线`}"><text class="big" x="8" y="14">${tr`准确率`}</text><text class="big" x="170" y="14">${tr`交叉熵`}</text>${A.map((a) => `<path class="axis" d="M${a.l} 164H${320 - a.r}"/><text x="${320 - a.r}" y="180" text-anchor="end">b →</text>`).join('')}<path class="p" d="${stairs}"/><path class="g" d="${A[1].line(ce)}"/>${dot('fp', [A[0].X(b), A[0].Y(y[0])], 4.5)}${dot('fg', [A[1].X(b), A[1].Y(y[1])], 4.5)}
      ${word('p', 150, 14, 'end', y[0].toFixed(3))}${word('g', 312, 14, 'end', y[1].toFixed(3))}</svg>`;
    $('note').textContent = tr`左边脚下是平的，斜率是 0，不知道往哪走。右边的斜率是 ${fix(g, 3)}，` + (Math.abs(g) < 0.004 ? tr`到底了。` : g < 0 ? tr`该把 b 调大。` : tr`该把 b 调小。`);
  };
  $('b').addEventListener('input', draw);
  draw();
}

const quiz = choose([
  { ask: 'w = [1, 2]，b = −3。点 (2, 1) 被判成哪一类？', options: ['1，因为 z = 1 > 0', '0，因为 z = −1 < 0', '正好在线上'], right: 0, why: 'z = 1×2 + 2×1 − 3 = 1，大于 0，p 就大于 0.5。' },
  { ask: 'sigmoid 是弯的，为什么分界线是直的？', options: ['其实是弯的，看不出来', '弯的只是概率，p = 0.5 的地方就是 z = 0，那是一条直线', '因为只有两个特征'], right: 1, why: 'σ 只把得分换成概率，不改变谁在哪一边。所以逻辑回归叫线性分类器。' },
  { ask: '为什么不直接拿准确率当损失？', options: ['准确率太难算', '参数动一点点，准确率常常一点不变，梯度是 0', '准确率不能求平均'], right: 1, why: '没有点跨过分界线，准确率就纹丝不动，不知道往哪走。所以训练看交叉熵，汇报看准确率。' }
]);

export const mounts = { field: train, judge, sure, grow, stair, quiz };
