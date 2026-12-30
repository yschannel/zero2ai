// 5.3 梯度下降和学习率的 demo。在页面里写 <Demo name="descent/versus" />。
import { make, setup } from '../shelf/dom.js';
import { axes, clamp, fix } from '../plot/math.js';
import { choose, guess, press, range, ticker } from '../plot/dom.js';
import { dot, on, seg, word } from '../plot/draw.js';
import { formula } from '../plot/formula.js';
import { BEST, CBEST, FLOOR, STEEP, cross, crossSlope, factor, meanBend, mse, ring, run, shrink, toy } from './math.js';
import { tr } from '../i18n/index.js';

const far = (v) => (Math.abs(v) > 999 ? '999+' : fix(Math.abs(v)));

// ---------- 开头：同一条山谷，两个学习率，一步一步比 ----------
function versus(root) {
  const RATES = [0.9, 1.1], A = [0, 1].map((k) => axes({ w: 320, h: 210, x: [-4, 10], y: [0, 49], l: k ? 168 : 8, r: k ? 8 : 168, t: 40, b: 26 }));
  const $ = setup(root, `<div id="top"></div><div class="acts"><button class="act" id="one" type="button">${tr`都走一步`}</button><button class="btn" id="zero" type="button">${tr`回到起点`}</button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let n = 0;
  const draw = () => {
    const paths = RATES.map((lr) => Array.from({ length: n + 1 }, (_, i) => 3 - 3 * factor(lr) ** i));
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 210" role="img" aria-label="${tr`左边学习率 0.9，右边 1.1，从同一个地方出发`}"><clipPath id="vs"><rect x="0" y="34" width="320" height="152"/></clipPath>${A.map((a, k) => {
      const ws = paths[k], w = ws.at(-1);
      return `<text class="big" x="${a.l}" y="14">${tr`学习率 ${RATES[k]}`}</text><path class="axis" d="M${a.l} ${a.Y(0)}H${320 - a.r}"/><text x="${a.X(3)}" y="${a.Y(0) + 16}" text-anchor="middle">3</text><text x="${320 - a.r}" y="${a.Y(0) + 16}" text-anchor="end">w</text>${word('n', a.l, 31, 'start', tr`离谷底 ${far(w - 3)}`)}<g clip-path="url(#vs)"><path class="curve" d="${a.path(toy, 80)}"/><path class="${k ? 'p' : 'g'}" d="${a.line(ws.map((v) => [clamp(v, -40, 40), Math.min(400, toy(v))]))}"/>${ws.map((v) => (Math.abs(v) < 20 ? dot(k ? 'fp' : 'fg', [a.X(v), a.Y(toy(v))], 2.8) : '')).join('')}${Math.abs(w) < 20 ? dot('fn', [a.X(w), a.Y(toy(w))], 5) : ''}</g>`;
    }).join('')}</svg>`;
    $('note').textContent = !n ? tr`损失都是 (w − 3)²，都从 w = 0 出发，只有学习率不同。` : n < 4 ? tr`第 ${n} 步。两边都跳到了谷底的对面。再走几步。` : tr`第 ${n} 步。左边越跳越近，右边越跳越远。`;
    $('one').disabled = n >= 25;
  };
  $('one').addEventListener('click', () => { n++; draw(); });
  $('zero').addEventListener('click', () => { n = 0; draw(); });
  draw();
}

// ---------- 走一步，离谷底的距离乘上同一个数 ----------
function ratio(root, eqEl) {
  const a = axes({ w: 320, h: 250, x: [-3, 9], y: [0, 36], l: 12, r: 12, t: 24, b: 92 }), MARKS = [0.01, 0.5, 0.9, 1.1];
  const $ = setup(root, `<div class="tabs" id="tabs"></div><div id="top"></div>${range('lr', [0.01, 1.2, 0.01], 0.1, tr`学习率 lr`)}<div class="acts"><button class="act" id="one" type="button">${tr`走这一步`}</button><button class="btn" id="zero" type="button">${tr`回到起点`}</button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let w = 0, n = 0, lit = '';
  const draw = () => {
    const lr = Number($('lr').value), q = factor(lr), old = w - 3, next = q * old, P = (v) => clamp(a.X(v), 2, 318), gone = Math.abs(old) > 6.5;
    $('lrV').textContent = lr.toFixed(2);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 250" role="img" aria-label="${tr`山谷和这一步，蓝线是现在离谷底多远，绿线是走完以后离谷底多远`}"><path class="axis" d="M12 ${a.Y(0)}H308"/><text x="18" y="16">${tr`↑ 损失`}</text><path class="curve" d="${a.path(toy, 100)}"/><path class="guide" d="M${a.X(3)} 24V236"/><text x="${a.X(3)}" y="246" text-anchor="middle">w = 3</text>
      <path class="n dash" d="M${P(w).toFixed(1)} ${Math.max(20, a.Y(toy(w))).toFixed(1)}L${P(3 + next).toFixed(1)} ${Math.max(20, a.Y(toy(3 + next))).toFixed(1)}"/>${Math.abs(next) < 6 ? `<circle class="ring" cx="${a.X(3 + next).toFixed(1)}" cy="${a.Y(toy(3 + next)).toFixed(1)}" r="5"/>` : ''}${gone ? '' : dot('fn', [a.X(w), a.Y(toy(w))], 5)}
      <g class="${on(lit, 'old')}">${seg('b bar3', [a.X(3), 184], [P(w), 184])}${word('b', 308, 180, 'end', tr`现在`)}</g><g class="${on(lit, 'new')}">${seg('g bar3', [a.X(3), 212], [P(3 + next), 212])}${word('g', 308, 208, 'end', tr`走完`)}</g></svg>`;
    eq.set('new', fix(next)); eq.set('q', fix(q)); eq.set('old', fix(old));
    $('note').textContent = lit === 'q' ? tr`橙：只由学习率决定，和 w 在哪没有关系，每一步都一样。` : Math.abs(q) < 0.005 ? tr`乘上 0，一步到底。` : q > 0.9 ? tr`乘上 ${fix(q)}，距离几乎没变，太慢。` : q > 0 ? tr`乘上 ${fix(q)}，稳稳地靠近。` : q > -1 ? tr`乘上 ${fix(q)}。负号是说跳到了对面，可距离变短了。` : q === -1 ? tr`正好乘上 −1，在两边来回跳，永远不动窝。` : tr`乘上 ${fix(q)}。跳到对面，还更远了。`;
    if (n) $('note').textContent += tr`已经走了 ${n} 步。`;
    $('one').disabled = Math.abs(old) > 1e4;
    press(tabs, MARKS.indexOf(lr));
  };
  const back = () => { w = 0; n = 0; draw(); };
  const tabs = MARKS.map((v) => make('btn', String(v), () => { $('lr').value = v; back(); }));
  $('tabs').append(...tabs);
  $('lr').addEventListener('input', back);
  $('one').addEventListener('click', () => { w = 3 + (w - 3) * factor(Number($('lr').value)); n++; draw(); });
  $('zero').addEventListener('click', back);
  const eq = formula(eqEl, ['new green', 'q orange', 'old blue'], (name) => { lit = name; draw(); });
  draw();
}

// ---------- 学习率的上限：|1 − lr·s| 小于 1 ----------
function limit(root, eqEl) {
  const v = axes({ w: 320, h: 200, x: [-3, 3], y: [0, 12], l: 8, r: 192, t: 30, b: 28 }), g = axes({ w: 320, h: 200, x: [0, 1.6], y: [0, 2], l: 170, r: 10, t: 30, b: 28 });
  const $ = setup(root, `<div id="top"></div>${range('s', [1, 8, 0.1], 2, tr`山谷的陡度 s`)}${range('lr', [0.02, 1.6, 0.02], 0.6, tr`学习率 lr`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const draw = () => {
    const s = Number($('s').value), lr = Number($('lr').value), q = shrink(lr, s), cap = 2 / s, size = (x) => Math.abs(shrink(x, s)), end = Math.min(1.6, 3 / s);
    $('sV').textContent = s.toFixed(1); $('lrV').textContent = lr.toFixed(2);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 200" role="img" aria-label="${tr`左边是山谷，右边是每步乘上的数随学习率的变化，绿色区域里会收敛`}">
      <text x="10" y="14">${tr`↑ 损失`}</text><path class="axis" d="M8 ${v.Y(0)}H128"/><g class="${on(lit, 's')}"><path class="p" d="${v.path((x) => Math.min(12, (s / 2) * x * x), 90)}"/></g><text x="68" y="190" text-anchor="middle">w*</text>
      <text x="172" y="14">↑ |q|</text><path class="axis" d="M170 30V172H310"/><rect class="fg area" x="170" y="${g.Y(1)}" width="${(g.X(Math.min(1.6, cap)) - 170).toFixed(1)}" height="${(g.Y(0) - g.Y(1)).toFixed(1)}"/><path class="guide" d="M170 ${g.Y(1)}H310"/><text x="164" y="${g.Y(1) + 4}" text-anchor="end">1</text>
      <path class="curve" d="${g.path(size, 160, 0, end)}"/>${cap <= 1.6 ? `<path class="guide" d="M${g.X(cap).toFixed(1)} 30V172"/>${word('g', g.X(cap), 188, 'middle', cap.toFixed(2))}` : ''}
      <g class="${on(lit, 'lr')}">${seg('b bar3', [170, 172], [g.X(lr), 172])}</g><g class="${on(lit, 'q')}">${seg('o bar3', [g.X(lr), 172], [g.X(lr), g.Y(Math.min(2.1, size(lr)))])}${size(lr) <= 2 ? dot('fo', [g.X(lr), g.Y(size(lr))], 5) : ''}</g></svg>`;
    eq.set('q', fix(q)); eq.set('lr', lr.toFixed(2)); eq.set('s', s.toFixed(1));
    $('note').textContent = lit === 's' ? tr`粉：山谷越陡，s 越大，绿色区域越窄。` : Math.abs(q) < 1 ? tr`绝对值小于 1，走得到。这条山谷的上限是 2 ÷ ${s.toFixed(1)} = ${cap.toFixed(2)}。` : tr`绝对值不小于 1，到不了谷底。学习率要小于 2 ÷ ${s.toFixed(1)} = ${cap.toFixed(2)}。`;
  };
  const eq = formula(eqEl, ['q orange', 'lr blue', 's pink'], (name) => { lit = name; draw(); });
  ['s', 'lr'].forEach((id) => $(id).addEventListener('input', draw));
  draw();
}

// ---------- 换成交叉熵：上面是山谷，下面是它的斜率，谷底连到 w 的那条线有多斜，就是平均陡度 ----------
function other(root, eqEl) {
  const X = [-1, 11], v = axes({ w: 320, h: 330, x: X, y: [0, 1.5], l: 12, r: 12, t: 24, b: 212 }), g = axes({ w: 320, h: 330, x: X, y: [-0.9, 0.16], l: 12, r: 12, t: 196, b: 22 }), RATES = [1, 4, 10, 40];
  const $ = setup(root, `<small class="cap">${tr`60 根香蕉，只看有多黄。按钮是学习率`}</small><div class="tabs" id="tabs"></div><div id="top"></div><div class="acts"><button class="act" id="one" type="button">${tr`走一步`}</button><button class="btn" id="ten" type="button">${tr`走 10 步`}</button><button class="btn" id="zero" type="button">${tr`回到起点`}</button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let k = 1, w = 0, n = 0, lit = '';
  const inside = (x) => x >= X[0] && x <= X[1], P = (x) => clamp(v.X(x), 3, 317);
  const draw = () => {
    const lr = RATES[k], slope = crossSlope(w), next = w - lr * slope, s = meanBend(w), q = shrink(lr, s), old = w - CBEST;
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 330" role="img" aria-label="${tr`上面是交叉熵的山谷和这一步，下面是斜率，粉线从谷底连到现在的 w`}"><text x="18" y="16">${tr`↑ 损失`}</text><path class="axis" d="M12 ${v.Y(0)}H308"/><path class="curve" d="${v.path(cross, 120)}"/><path class="guide" d="M${v.X(CBEST).toFixed(1)} 40V${g.Y(0).toFixed(1)}"/>
      ${inside(w) && inside(next) ? `<path class="n dash" d="M${v.X(w).toFixed(1)} ${v.Y(cross(w)).toFixed(1)}L${v.X(next).toFixed(1)} ${v.Y(cross(next)).toFixed(1)}"/>` : ''}${inside(next) ? `<circle class="ring" cx="${v.X(next).toFixed(1)}" cy="${v.Y(cross(next)).toFixed(1)}" r="5"/>` : ''}${inside(w) ? dot('fn', [v.X(w), v.Y(cross(w))], 5) : ''}
      <g class="${on(lit, 'old')}">${seg('b bar3', [v.X(CBEST), 136], [P(w), 136])}${word('b', 308, 132, 'end', tr`现在`)}</g><g class="${on(lit, 'new')}">${seg('g bar3', [v.X(CBEST), 160], [P(next), 160])}${word('g', 308, 156, 'end', tr`走完`)}</g>
      <text x="308" y="${g.Y(-0.9) + 18}" text-anchor="end">w →</text><text x="18" y="188">${tr`↑ 斜率`}</text><path class="axis" d="M12 ${g.Y(0).toFixed(1)}H308"/><path class="curve" d="${g.path(crossSlope, 120)}"/><g class="${on(lit, 's')}">${inside(w) ? seg('p', [g.X(CBEST), g.Y(0)], [g.X(w), g.Y(slope)]) + word('p', 308, 262, 'end', tr`平均陡度 ${fix(s, 3)}`) : ''}</g>${dot('fg', [g.X(CBEST), g.Y(0)], 4.5)}${inside(w) ? dot('fn', [g.X(w), g.Y(slope)], 5) : ''}</svg>`;
    eq.set('new', fix(next - CBEST)); eq.set('s', fix(q)); eq.set('old', fix(old));
    const size = Math.abs(q);
    $('note').textContent = lit === 's' ? tr`粉线有多斜，就是平均陡度。1 减去学习率乘它，是 ${fix(q)}。` : Math.abs(old) < 0.005 ? tr`走了 ${n} 步，到谷底了。` : (inside(w) ? '' : tr`w = ${fix(w, 1)}，跑到图外面了。`) + (n ? tr`走了 ${n} 步。` : '') + (size < 1 ? tr`这一步乘上 ${fix(q)}，会更近。` : tr`这一步乘上 ${fix(q)}，会更远。`);
    press(tabs, k);
  };
  const go = (m) => { for (let i = 0; i < m; i++) { w -= RATES[k] * crossSlope(w); n++; } draw(); }, back = () => { w = 0; n = 0; draw(); };
  const tabs = RATES.map((r, i) => make('btn', String(r), () => { k = i; back(); }));
  $('tabs').append(...tabs);
  $('one').addEventListener('click', () => go(1));
  $('ten').addEventListener('click', () => go(10));
  $('zero').addEventListener('click', back);
  const eq = formula(eqEl, ['new green', 's pink', 'old blue'], (name) => { lit = name; draw(); });
  draw();
}

// ---------- 真的那只碗，从上往下看：一个方向陡，一个方向平 ----------
function bowl(root, eqEl) {
  const a = axes({ w: 320, h: 260, x: [-1, 7], y: [-3, 14], l: 12, r: 12, t: 24, b: 26 }), b = axes({ w: 320, h: 130, x: [0, 100], y: [-0.7, 4], l: 30, r: 12, t: 24, b: 24 });
  const RATES = [0.004, 0.05, 0.093, 0.105], RINGS = [1, 5, 15, 35, 70, 120].map((c) => a.line(ring(STEEP, BEST, c))), lg = (L) => clamp(Math.log10(L), -0.7, 4);
  const $ = setup(root, `<div class="tabs" id="tabs"></div><div id="top"></div><div id="low"></div><div class="acts"><button class="act" id="go" type="button"></button><button class="btn" id="one" type="button">${tr`走一步`}</button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let k = 1, n = 0, path = run(RATES[1], 100), lit = '', wait = 0;
  const way = (d, len) => { const [[x, y], [u, v]] = [BEST, d.dir]; return [[a.X(x - u * len), a.Y(y - v * len)], [a.X(x + u * len), a.Y(y + v * len)]]; };
  const draw = () => {
    const now = path.slice(0, n + 1), [w, c] = path[n], L = mse(w, c), Q = STEEP.map((d) => shrink(RATES[k], d.size));
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 260" role="img" aria-label="${tr`从上往下看平方误差的碗，橙线是最陡的方向，蓝线是最平的方向`}"><clipPath id="bw"><rect x="12" y="24" width="296" height="210"/></clipPath><path class="axis" d="M12 24V234H308"/><text x="18" y="16">↑ b</text><text x="308" y="250" text-anchor="end">w →</text><g clip-path="url(#bw)">${RINGS.map((d) => `<path class="faint" d="${d}"/>`).join('')}
      <g class="${on(lit, 'steep')}">${seg('o', ...way(STEEP[0], 3))}</g><g class="${on(lit, 'flat')}">${seg('b', ...way(STEEP[1], 14))}</g><path class="y" d="${a.line(now.map((p) => p.map((v) => clamp(v, -99, 99))))}"/>${now.map(([u, v]) => (Math.abs(u) < 99 ? dot('fy', [a.X(u), a.Y(v)], 2.4) : '')).join('')}${dot('fg', [a.X(BEST[0]), a.Y(BEST[1])], 5)}${Math.abs(w) < 99 ? dot('fn', [a.X(w), a.Y(c)], 5) : ''}</g></svg>`;
    $('low').innerHTML = `<svg class="pl fine" viewBox="0 0 320 130" role="img" aria-label="${tr`损失随步数的变化`}"><path class="axis" d="M30 24V106H308"/><text x="36" y="16">${tr`↑ 损失`}</text><text x="308" y="122" text-anchor="end">${tr`步数 →`}</text>${[[0, '1'], [2, '100'], [4, '10⁴']].map(([v, t]) => `<text x="25" y="${b.Y(v) + 4}" text-anchor="end">${t}</text>`).join('')}<path class="guide" d="M30 ${b.Y(lg(FLOOR)).toFixed(1)}H308"/><path class="y" d="${b.line(now.map(([u, v], i) => [i, lg(mse(u, v))]))}"/></svg>`;
    eq.set('steep', fix(Q[0], 3)); eq.set('flat', fix(Q[1], 3));
    $('go').textContent = t.on ? tr`停` : n >= 100 ? tr`重来` : tr`连着走`;
    $('note').textContent = !n ? tr`绿点是正规方程算出的答案。从 w = 0、b = 0 出发，看能不能走到。` : tr`第 ${n} 步，损失 ${L > 1e4 ? L.toExponential(1) : L.toFixed(3)}。` + [tr`平的方向每步只缩小千分之二，太慢。`, tr`陡的方向几步就到了，剩下的都是沿着平的方向慢慢挪。`, tr`陡的方向乘的是负数，来回跳，开头反而慢。`, tr`陡的方向绝对值过了 1，越跳越远。平的方向再好也没用。`][k];
    press(tabs, k);
  };
  const t = ticker((dt) => { wait -= dt; if (wait > 0) return true; wait = n < 12 ? 170 : 45; n++; if (n >= 100) t.on = false; draw(); return n < 100; });
  const load = (i) => { t.stop(); k = i; n = 0; path = run(RATES[i], 100); draw(); };
  const tabs = RATES.map((v, i) => make('btn', String(v), () => load(i)));
  $('tabs').append(...tabs);
  $('go').addEventListener('click', () => { if (t.on) t.stop(); else { if (n >= 100) n = 0; t.start(); } draw(); });
  $('one').addEventListener('click', () => { t.stop(); if (n < 100) n++; draw(); });
  const eq = formula(eqEl, ['steep orange', 'flat blue'], (name) => { lit = name; draw(); });
  draw();
  return () => t.stop();
}

const alias = guess({ ask: '走完以后，w0 还是 [0, 0, 0] 吗？', code: 'w0 = np.zeros(3)\nw = w0\nw -= 0.1 * grad(w)', options: ['还是', '也被改了', '报错'], right: 1 });
const quiz = choose([
  { ask: '逻辑回归的交叉熵有谷底，但陡度各处不同。学习率小于 2 ÷ 最大的陡度，会怎样？', options: ['一定走得到谷底', '有时会飞出去', '一步就到谷底'], right: 0, why: '平均陡度不会超过最大的陡度，所以每一步乘上的数，绝对值都小于 1。' },
  { ask: '损失一路往上涨，你先查什么？', options: ['直接把学习率调小', '先在头几步做梯度检验，过了再怪学习率', '多训练一会儿'], right: 1, why: '公式的正负号反了，损失也会涨，这时调学习率没有用。检验过了，才轮到学习率。' },
  { ask: '损失是 (w − 3)²，学习率 0.9，每走一步，离谷底的距离变成原来的几倍？', options: ['0.8 倍，而且跳到对面', '1.8 倍', '0.1 倍'], right: 0, why: '1 − 2 × 0.9 = −0.8。绝对值小于 1，所以还是越来越近。' },
  { ask: '学习率不变，为什么越走步子越小？', options: ['学习率会自动变小', '越靠近谷底，梯度越小', '电脑的误差'], right: 1, why: '一步的长度是学习率乘梯度。谷底附近很平，梯度小，步子自己就小了。' }
]);

export const mounts = { versus, ratio, limit, other, bowl, alias, quiz };
