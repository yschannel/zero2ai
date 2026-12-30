// 5.6 训练一个认香蕉的模型的 demo。在页面里写 <Demo name="train/run" />。
import { make, setup } from '../shelf/dom.js';
import { H, SAMPLES, W as WIDE, blank, drawing, stroke } from '../nearest/math.js';
import { NAMES } from '../gradient/math.js';
import { axes, cloneModel } from '../plot/math.js';
import { word } from '../plot/draw.js';
import { biggest, canvasPic, choose, guess, paint, plot, press, range, ticker } from '../plot/dom.js';
import { RATE, SIZES, TEST, blankModel, chances, gradOf, lossOf, score, stepDown, trainSet } from './math.js';
import ONE from './one.json';
import { localLink, tr } from '../i18n/index.js';

let trained = null; // 上面训练好的模型，画画那张图接着用

const LAST = 300, percent = (v) => `${Math.round(v * 100)}%`;
/** 一个模型从全 0 练起，边练边记两条损失 */
function trainee(size) {
  const data = trainSet(size), me = { data, m: blankModel(), n: 0, log: [] };
  me.note = () => { me.log.push([me.n, lossOf(me.m, data.X, data.y), lossOf(me.m, TEST.X, TEST.y)]); };
  me.step = () => { stepDown(me.m, gradOf(me.m, data.X, data.y), RATE); me.n++; if (me.n < 20 || me.n % 3 === 0) me.note(); if (me.n === LAST && size === SIZES[2]) trained = cloneModel(me.m); };
  me.note();
  return me;
}
/** 开始、停、重来三合一的按钮 */
const goText = (t, n) => (t.on ? tr`停` : n >= LAST ? tr`再来一次` : tr`开始训练`);

// ---------- 从全 0 训练到会认香蕉 ----------
function run(root) {
  const a = axes({ w: 320, h: 150, x: [0, LAST], y: [0, 1.2], l: 30 });
  const $ = setup(root, `<small class="cap">${tr`训练用 240 张图，这是其中 6 张`}</small><div class="strip2" id="some"></div>
    <div class="acts"><button class="act" id="go" type="button"></button><button class="btn" id="one" type="button">${tr`走一步`}</button><button class="btn" id="zero" type="button">${tr`重来`}</button></div>
    <div class="three">${NAMES.map((n, j) => `<figure>${canvasPic(`c${j}`)}<figcaption>${tr`${tr(n)}的权重`}</figcaption></figure>`).join('')}</div><div id="plot"></div>
    <p class="ask small" id="val" aria-live="polite"></p><p class="note tall" id="note" aria-live="polite"></p>`, 'wide');
  let me;
  const draw = () => {
    const { m, n, log, data } = me, top = biggest(...m.W);
    m.W.forEach((w, j) => paint($(`c${j}`), w, Math.max(top * 0.8, 1e-6)));
    $('plot').innerHTML = plot(a, { xs: [0, 100, 200, 300], ys: [0, 1], x: tr`步数`, y: tr`损失`, label: tr`训练的图，损失随步数下降` }, `<path class="gold" d="${a.line(log.map(([i, l]) => [i, l]))}"/>`);
    $('val').innerHTML = `${tr`损失`} <b>${log.at(-1)[1].toFixed(3)}</b>  ${tr`对了`} <b>${n ? percent(score(m, data)) : '–'}</b>`;
    $('go').textContent = goText(t, n);
    $('note').textContent = !n ? tr`权重全是 0，它什么都不认识。` : n < LAST ? tr`第 ${n} 步。看三张权重图，水果的样子正从杂点里浮出来。` : tr`训练的 240 张，全对了。`;
  };
  const reset = () => { t.stop(); me = trainee(SIZES[2]); $('some').replaceChildren(...me.data.X.slice(0, 6).map((x) => { const box = document.createElement('div'); box.innerHTML = canvasPic(); paint(box.firstChild, x, 1); return box.firstChild; })); draw(); };
  const t = ticker(() => { for (let i = me.n < 12 ? 1 : 3; i && me.n < LAST; i--) me.step(); if (me.n >= LAST) t.on = false; draw(); return me.n < LAST; });
  $('go').addEventListener('click', () => { if (t.on) t.stop(); else { if (me.n >= LAST) reset(); t.start(); } draw(); });
  $('one').addEventListener('click', () => { t.stop(); if (me.n < LAST) { me.step(); if (me.log.at(-1)[0] !== me.n) me.note(); } draw(); });
  $('zero').addEventListener('click', reset);
  reset();
  return () => t.stop();
}

// ---------- 对照：6 张和 240 张，别的都一样 ----------
function versus(root) {
  const a = axes({ w: 150, h: 142, x: [0, LAST], y: [0, 2], l: 16, r: 6, t: 20, b: 20 }), USE = [SIZES[0], SIZES[2]];
  const $ = setup(root, `<div class="acts"><button class="act" id="go" type="button"></button><button class="btn" id="zero" type="button">${tr`重来`}</button></div>
    <div class="vs6">${USE.map((s, k) => `<figure><b>${tr`只给 ${s} 张`}</b>${canvasPic(`w${k}`)}<figcaption>${tr`香蕉的权重`}</figcaption><div id="p${k}"></div><p id="v${k}" aria-live="polite"></p></figure>`).join('')}</div>
    <p class="keyline"><i class="k3"></i>${tr`训练的图`}<i class="k0"></i>${tr`没见过的图`}</p><p class="note tall" id="note" aria-live="polite"></p>`, 'wide');
  let two;
  const draw = () => {
    two.forEach(({ m, n, log, data }, k) => {
      paint($(`w${k}`), m.W[0], Math.max(biggest(m.W[0]) * 0.8, 1e-6));
      $(`p${k}`).innerHTML = `<svg class="pl fine" viewBox="0 0 150 142" role="img" aria-label="${tr`两条损失曲线，一条是训练的图，一条是没见过的图`}"><text x="18" y="11">${tr`↑ 损失`}</text><path class="axis" d="M16 20V122H144"/>${[0, 1, 2].map((v) => `<text x="11" y="${a.Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}<text x="144" y="137" text-anchor="end">${tr`练了几步 →`}</text><path class="n" d="${a.line(log.map(([i, , l]) => [i, l]))}"/><path class="y" d="${a.line(log.map(([i, l]) => [i, l]))}"/></svg>`;
      $(`v${k}`).innerHTML = `${tr`训练的`} <b class="seen">${n ? percent(score(m, data)) : '–'}</b><br>${tr`没见过的`} <b>${n ? percent(score(m, TEST)) : '–'}</b>`;
    });
    const n = two[0].n;
    $('go').textContent = goText(t, n);
    $('note').textContent = !n ? tr`起点、学习率、步数都一样，只有图的数量不同。考的是同样的 150 张没见过的图。` : n < LAST ? tr`第 ${n} 步。盯住没见过的那条。` : tr`没见过的图，左边的损失刚降一点就往上走，右边的一路往下。`;
  };
  const reset = () => { t.stop(); two = USE.map(trainee); draw(); };
  const t = ticker(() => { for (let i = two[0].n < 12 ? 1 : 3; i && two[0].n < LAST; i--) two.forEach((v) => v.step()); if (two[0].n >= LAST) t.on = false; draw(); return two[0].n < LAST; });
  $('go').addEventListener('click', () => { if (t.on) t.stop(); else { if (two[0].n >= LAST) reset(); t.start(); } draw(); });
  $('zero').addEventListener('click', reset);
  reset();
  return () => t.stop();
}

// ---------- 盯住一张没见过的香蕉：两个模型越练越肯定，一个肯定错了 ----------
function one(root) {
  const X0 = 12, L = 296, last = ONE.steps.length - 1;
  const $ = setup(root, `<small class="cap">${tr`一张没见过的图，画的是香蕉`}</small><div class="solo">${canvasPic('pic')}</div><div id="top"></div>${range('i', [0, last, 1], 0, tr`练了几步`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  paint($('pic'), TEST.X[0], 1);
  const draw = () => {
    const i = Number($('i').value), now = ONE.p.map((p) => p[i]);
    $('iV').textContent = ONE.steps[i];
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 172" role="img" aria-label="${tr`两个模型把概率分给香蕉、苹果、樱桃，黄色是香蕉`}">${now.map((p, k) => {
      const y = k * 86 + 14; let x = X0;
      return `<text class="big" x="${X0}" y="${y}">${k ? tr`练了 240 张的` : tr`练了 6 张的`}</text>${word(k ? 'g' : 'p', X0 + L, y, 'end', tr`损失 ${(-Math.log(p[0])).toFixed(2)}`)}${p.map((v, j) => { const w = v * L, c = x + w / 2, say = `${tr(NAMES[j])} ${percent(v)}`, show = w > 10 + [...say].reduce((n, t) => n + (t > '\u2e80' ? 13 : 8), 0); x += w; return `<rect class="slab ${j ? '' : 'ban'}" x="${(x - w).toFixed(1)}" y="${y + 10}" width="${w.toFixed(1)}" height="26"/>${show ? `<text class="lab ${j ? 'n' : 'dark'}" x="${c.toFixed(1)}" y="${y + 28}" text-anchor="middle">${say}</text>` : ''}`; }).join('')}<text x="${X0}" y="${y + 52}">${tr`给香蕉 ${percent(p[0])}`}</text>`;
    }).join('')}</svg>`;
    $('note').textContent = !i ? tr`还没练，三个答案一样多。往右拖。` : i === 1 ? tr`才走一步，两个都偏向苹果。` : i < 4 ? tr`下面的改过来了，偏向香蕉。上面的还是偏向苹果。` : tr`两个都越练越肯定。上面的是越来越肯定它是苹果，所以损失越来越大。`;
  };
  $('i').addEventListener('input', draw);
  draw();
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
    [tr`梯度`, 'G = (P - Y).T @ X / n', tr`误差乘图，加起来求平均。`, '/03-5-softmax', '3.5'],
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

export const mounts = { run, versus, one, draw, loop, cram, quiz };
