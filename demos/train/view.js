// 5.6 训练一个认香蕉的模型的 demo。在页面里写 <Demo name="train/run" />。
import { make, setup } from '../shelf/dom.js';
import { H, SAMPLES, W as WIDE, blank, drawing, stroke } from '../nearest/math.js';
import { NAMES } from '../gradient/math.js';
import { axes, cloneModel } from '../plot/math.js';
import { biggest, canvasPic, choose, guess, paint, plot, press, ticker } from '../plot/dom.js';
import { RATE, SIZES, TEST, blankModel, chances, gradOf, lossOf, score, stepDown, trainSet } from './math.js';
import { localLink, tr } from '../i18n/index.js';

let trained = null; // 上面训练好的模型，画画那张图接着用

// ---------- 从全 0 训练到会认香蕉 ----------
function run(root) {
  const LAST = 300, a = axes({ w: 320, h: 170, x: [0, LAST], y: [0, 1.7], l: 30 });
  const $ = setup(root, `<p class="dim">${tr`训练用几张图`}</p><div class="tabs" id="tabs"></div><div class="strip2" id="some"></div>
    <div class="acts"><button class="act" id="go" type="button"></button><button class="btn" id="one" type="button">${tr`走一步`}</button><button class="btn" id="zero" type="button">${tr`重来`}</button></div>
    <div class="three">${NAMES.map((n, j) => `<figure>${canvasPic(`c${j}`)}<figcaption>${tr`${tr(n)}的权重`}</figcaption></figure>`).join('')}</div><div id="plot"></div>
    <p class="keyline"><i class="k3"></i>${tr`训练的图`}<i class="k1"></i>${tr`没见过的图`}</p><p class="src two2" id="val" aria-live="polite"></p><p class="note tall" id="note" aria-live="polite"></p>`, 'wide');
  let k = 2, data, m, n, log;
  const note = () => { log.push([n, lossOf(m, data.X, data.y), lossOf(m, TEST.X, TEST.y)]); };
  const draw = () => {
    const top = biggest(...m.W), [, L, T] = log.at(-1), right = [score(m, data), score(m, TEST)].map((v) => `${Math.round(v * 100)}%`);
    m.W.forEach((w, j) => paint($(`c${j}`), w, Math.max(top * 0.8, 1e-6)));
    $('plot').innerHTML = plot(a, { xs: [0, 100, 200, 300], ys: [0, 1], x: tr`步数`, y: tr`损失`, label: tr`两条损失曲线，一条是训练的图，一条是没见过的图` }, `<path class="soft" d="${a.line(log.map(([i, , t]) => [i, Math.min(1.7, t)]))}"/><path class="gold" d="${a.line(log.map(([i, l]) => [i, l]))}"/>`);
    $('val').innerHTML = `${tr`训练的 ${data.X.length} 张`}  ${tr`损失`} <b>${L.toFixed(3)}</b>  ${tr`对了`} <b>${n ? right[0] : '–'}</b>\n${tr`没见过的 ${TEST.X.length} 张`}  ${tr`损失`} <b>${T.toFixed(3)}</b>  ${tr`对了`} <b>${n ? right[1] : '–'}</b>`;
    $('go').textContent = t.on ? tr`停` : n >= LAST ? tr`再来一次` : tr`开始训练`;
    $('note').textContent = !n ? tr`权重全是 0，它什么都不认识。损失 1.099，和乱猜一样。` : n < LAST ? tr`第 ${n} 步。看三张权重图，水果的样子正从杂点里浮出来。`
      : [tr`训练的图全对，没见过的有一大半认不出。它把 6 张图背了下来，没学会什么是香蕉。这叫过拟合。`, tr`好多了，可没见过的图，损失降了一截又往上走：它又开始死记硬背了。`, tr`没见过的图也认得八九不离十。图多了，光靠背是背不下来的，只能去学真正的样子。`][k];
    press(tabs, k);
  };
  const reset = (i = k) => { t.stop(); k = i; data = trainSet(SIZES[k]); m = blankModel(); n = 0; log = []; note(); $('some').replaceChildren(...data.X.slice(0, 6).map((x) => { const box = document.createElement('div'); box.innerHTML = canvasPic(); paint(box.firstChild, x, 1); return box.firstChild; })); draw(); };
  const step = () => { stepDown(m, gradOf(m, data.X, data.y), RATE); n++; if (n < 20 || n % 3 === 0) note(); if (n >= LAST) { note(); if (k === 2) trained = cloneModel(m); } };
  const t = ticker(() => { for (let i = n < 12 ? 1 : 3; i && n < LAST; i--) step(); if (n >= LAST) t.on = false; draw(); return n < LAST; });
  const tabs = SIZES.map((s, i) => make('btn', tr`${s} 张`, () => reset(i)));
  $('tabs').append(...tabs);
  $('go').addEventListener('click', () => { if (t.on) t.stop(); else { if (n >= LAST) reset(); t.start(); } draw(); });
  $('one').addEventListener('click', () => { t.stop(); if (n < LAST) { step(); if (log.at(-1)[0] !== n) note(); } draw(); });
  $('zero').addEventListener('click', () => reset());
  reset();
  return () => t.stop();
}

// ---------- 画一张给它认 ----------
function draw(root) {
  const $ = setup(root, `<canvas class="cp pad2" id="pad" width="${WIDE}" height="${H}" role="img" aria-label="${tr`画板，按住拖动就能画`}"></canvas><div class="tabs" id="tabs"></div><div class="bars" id="out"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const pad = $('pad');
  let pic = drawing(SAMPLES[0]), last = null;
  if (!trained) { const d = trainSet(SIZES[2]); trained = blankModel(); for (let i = 0; i < 60; i++) stepDown(trained, gradOf(trained, d.X, d.y), 0.5); }
  const show = () => {
    const x = pic.map((v) => v / 9), empty = !pic.some(Boolean), [p] = chances(trained, [x]), best = p.indexOf(Math.max(...p));
    paint(pad, x, 1);
    $('out').innerHTML = NAMES.map((n, j) => `<div class="${!empty && j === best ? 'best' : ''}"><b>${tr(n)}</b><i><u style="width:${empty ? 0 : p[j] * 100}%"></u></i><code>${empty ? '–' : `${Math.round(p[j] * 100)}%`}</code></div>`).join('');
    $('note').textContent = empty ? tr`画一根香蕉、一个苹果或者一串樱桃。` : tr`我觉得是${tr(NAMES[best])}。` + (p[best] < 0.6 ? tr`不过心里没底。` : tr`画成别的东西也试试：它只会从三个里挑，画什么都得选一个。`);
  };
  const spot = (e) => { const r = pad.getBoundingClientRect(); return [((e.clientY - r.top) / r.height) * H - 0.5, ((e.clientX - r.left) / r.width) * WIDE - 0.5]; };
  pad.addEventListener('pointerdown', (e) => { e.preventDefault(); pad.setPointerCapture(e.pointerId); last = spot(e); stroke(pic, last, last); show(); });
  pad.addEventListener('pointermove', (e) => { if (!last) return; const to = spot(e); stroke(pic, last, to); last = to; show(); });
  ['pointerup', 'pointercancel'].forEach((s) => pad.addEventListener(s, () => { last = null; }));
  $('tabs').append(make('btn', tr`擦掉重画`, () => { pic = blank(); show(); }), ...NAMES.map((n, j) => make('btn', tr(n), () => { pic = drawing(SAMPLES[j]); show(); })));
  show();
}

// ---------- 阶段 0 的全图：点一环，看它从哪来 ----------
function loop(root) {
  const STEPS = [
    [tr`数据`, 'X (n, 528)', tr`图变成数字，一张图一层。`, '/01-1-array-shape', '1.1'],
    [tr`打分`, 'O = X @ W.T + b', tr`每个答案一套权重，一次矩阵乘法打完所有的分。`, '/02-4-linear', '2.4'],
    [tr`概率`, 'P = softmax_rows(O)', tr`取 exp，按比例分。先减最大值，免得溢出。`, '/02-5-softmax', '2.5'],
    [tr`损失`, 'L = -(Y * np.log(P)).sum(axis=1).mean()', tr`正确答案的概率，取对数，加负号。它就是负的对数似然。`, '/04-4-origin', '4.4'],
    [tr`梯度`, 'G = (P - Y).T @ X / n', tr`误差 × 图，加起来求平均。`, '/03-5-matrix', '3.5'],
    [tr`更新`, 'W -= lr * G', tr`朝反方向走一小步，然后回到“打分”，再来一遍。`, '/05-3-descent', '5.3']
  ];
  const $ = setup(root, `<div class="wheel" id="wheel"><svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="104"/></svg></div><p class="ask small" id="code"></p><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const show = (k) => { const [, code, say, link, tag] = STEPS[k]; $('code').textContent = code; $('note').innerHTML = `${say} <a href="${import.meta.env.BASE_URL}${localLink(link).slice(1)}">${tr`回 ${tag} 看看`}</a>`; press(tabs, k); };
  const tabs = STEPS.map(([t], k) => { const b = make('btn', t, () => show(k)), r = (k / 6) * 2 * Math.PI - Math.PI / 2; b.style.left = `${50 + 34.7 * Math.cos(r)}%`; b.style.top = `${50 + 34.7 * Math.sin(r)}%`; return b; });
  $('wheel').append(...tabs);
  show(0);
}

const cram = guess({ ask: '只给它 6 张图训练，训练到 6 张全对。换成没见过的图，它能认对多少？', options: ['也差不多全对', '一半不到', '一张都不对'], right: 1 });
const quiz = choose([
  { ask: '训练的图对了 100%，没见过的图只对了 45%。最该做什么？', options: ['再多训练几步', '多找些图来训练', '把学习率调大'], right: 1, why: '它在背答案。再训练下去只会背得更牢，图多了才背不下来。' },
  { ask: '为什么要留一批图，训练时一眼都不给它看？', options: ['省时间', '只有没见过的图，才测得出它是学会了还是背下来了', '图太多装不下'], right: 1, why: '好比考试不能考原题。这批图叫测试集。' },
  { ask: '权重从全 0 开始，第 0 步的损失应该是多少？3 个答案。', options: ['0', 'ln 3，约 1.099', '1'], right: 1, why: '每个答案都是 1/3，−ln(1/3) = ln 3。第 0 步的损失不是这个数，说明哪里写错了，这是个很好用的检查。' }
]);

export const mounts = { run, draw, loop, cram, quiz };
