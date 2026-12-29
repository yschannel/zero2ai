// 3.4 逻辑回归的 demo。在页面里写 <Demo name="saturate/line" />。
import { make, setup } from '../shelf/dom.js';
import { axes, clamp, fix, sigmoid } from '../plot/math.js';
import { choose, press, range, still, ticker } from '../plot/dom.js';
import { dot, on, seg, signed, tangentAt, word } from '../plot/draw.js';
import { formula } from '../plot/formula.js';
import { FIT, LINEAR, RACE, RIPE, WAYS, cross, crossSlope, scoreOf, slopeOfSigmoid, straight, trail } from './math.js';
import { tr } from '../i18n/index.js';

// ---------- 开头：线性回归真算出来的线，给一根新香蕉猜概率 ----------
function line(root) {
  const a = axes({ w: 320, h: 236, x: [0, 10], y: [-0.4, 1.4], l: 46, r: 10, t: 10, b: 30 });
  const $ = setup(root, `<small class="cap">${tr`8 根香蕉，和线性回归算出的那条线`}</small><div id="top"></div>${range('x', [0, 10, 0.5], 9.5, tr`拿一根新香蕉，它有多黄`)}<p class="ask small" id="val" aria-live="polite"></p><p class="note tall" id="note"></p>`, 'mid');
  const draw = () => {
    const x = Number($('x').value), y = straight(x), out = y > 1 || y < 0, X = a.X(x), Y = a.Y(y);
    $('xV').textContent = fix(x, 1);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 236" role="img" aria-label="${tr`横着是有多黄，竖着是熟了的概率`}">
      <rect class="void" x="46" y="10" width="264" height="${(a.Y(1) - 10).toFixed(1)}"/><rect class="void" x="46" y="${a.Y(0).toFixed(1)}" width="264" height="${(206 - a.Y(0)).toFixed(1)}"/>
      ${[[1, tr`熟 1`], [0, tr`没熟 0`]].map(([v, t]) => `<path class="faint" d="M46 ${a.Y(v)}H310"/><text x="40" y="${a.Y(v) + 4}" text-anchor="end">${t}</text>`).join('')}${[0, 5, 10].map((v) => `<text x="${a.X(v)}" y="222" text-anchor="middle">${v}</text>`).join('')}<text x="${a.X(7.5)}" y="222" text-anchor="middle">${tr`越来越黄 →`}</text>
      <path class="n" d="${a.path(straight, 1)}"/>${RIPE.map(([u, v]) => dot(v ? 'fy' : 'fv', [a.X(u), a.Y(v)])).join('')}
      ${seg(`${out ? 'p' : 'g'} dash`, [X, 206], [X, Y])}${dot(out ? 'fp' : 'fg', [X, Y], 6)}${word(out ? 'p' : 'g', X + (x > 5 ? -12 : 12), Y + (x > 5 ? -4 : 14), x > 5 ? 'end' : 'start', fix(y))}</svg>`;
    $('val').innerHTML = `${tr`猜它熟了的概率`} <i class="${out ? 'pk' : 'gn'}">${fix(y)}</i>`;
    $('note').textContent = y > 1 ? tr`比 1 还大。没有哪件事的概率是 ${fix(y)}。` : y < 0 ? tr`比 0 还小。概率不可能是负的。` : tr`这个数还说得通，大约 ${Math.round(y * 100)}% 的把握。往两头拖试试。`;
  };
  $('x').addEventListener('input', draw);
  draw();
}

// ---------- σ：还是那根香蕉，得分随便多大，概率都在 0 和 1 之间 ----------
const pct = (v) => (v > 0.99 || v < 0.01 ? v.toFixed(3) : fix(v)); // 0.998 不能写成 1.00
function sigma(root, eqEl) {
  const a = axes({ w: 320, h: 226, x: [-7, 7], y: [0, 1], l: 46, r: 10, t: 22, b: 42 });
  const $ = setup(root, `<small class="cap">${tr`还是那 8 根香蕉。训练好以后，得分 z = ${fix(FIT[0])} × 有多黄 − ${fix(-FIT[1])}`}</small><div id="top"></div>${range('x', [0, 10, 0.5], 9.5, tr`拿一根新香蕉，它有多黄`)}<div class="trio two" id="trio"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const draw = () => {
    const x = Number($('x').value), z = scoreOf(x), p = sigmoid(z), X = a.X(z), Y = a.Y(p), o = a.X(0), side = z > 0 ? -10 : 10, end = z > 0 ? 'end' : 'start';
    $('xV').textContent = fix(x, 1);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 226" role="img" aria-label="${tr`横着是得分，竖着是概率，曲线始终在 0 和 1 之间`}">
      ${[[1, tr`熟 1`], [0, tr`没熟 0`]].map(([v, t]) => `<path class="faint" d="M46 ${a.Y(v)}H310"/><text x="40" y="${a.Y(v) + 4}" text-anchor="end">${t}</text>`).join('')}${[-5, 0, 5].map((v) => `<text x="${a.X(v)}" y="${a.Y(0) + 18}" text-anchor="middle">${v}</text>`).join('')}<text x="310" y="${a.Y(0) + 34}" text-anchor="end">${tr`得分 z →`}</text>
      <path class="curve" d="${a.path(sigmoid, 80)}"/>${RIPE.map(([u, v]) => dot(v ? 'fy' : 'fv', [a.X(scoreOf(u)), a.Y(v)], 3.5)).join('')}
      <g class="${on(lit, 'score')}">${seg('b', [o, a.Y(0)], [X, a.Y(0)])}</g>
      <g class="${on(lit, 'prob', 'pos')}">${seg('g', [X, a.Y(0)], [X, Y])}${p > 0.12 ? word('g', X + side, (a.Y(0) + Y) / 2 + 4, end, tr`熟 ${pct(p)}`) : ''}</g>
      <g class="${on(lit, 'pos')}">${seg('p', [X, Y], [X, a.Y(1)])}${p < 0.88 ? word('p', X + side, (a.Y(1) + Y) / 2 + 4, end, tr`没熟 ${pct(1 - p)}`) : ''}</g>${dot('fn', [X, Y], 5.5)}</svg>`;
    $('trio').innerHTML = [[tr`得分 z`, fix(z)], [tr`概率 p`, p.toFixed(3)]].map(([k, v]) => `<div><small>${k}</small><code>${v}</code></div>`).join('');
    const e = Math.exp(-z), say = e >= 100 ? fix(e, 0) : e >= 0.1 ? fix(e) : e.toFixed(4);
    eq.set('prob', p.toFixed(3)); eq.set('score', fix(z)); eq.set('pos', say);
    $('note').textContent = lit === 'score' ? tr`蓝：得分可以是任何数，正的负的都行。0 分正好对应 0.5。` : lit === 'pos' ? tr`粉是绿的 ${say} 倍，这个倍数就是 e 的 −z 次方。得分越高，粉色越短。` : lit === 'prob' ? tr`绿：熟了的概率。加上粉色那段，总是 1。`
      : x > 8 ? tr`刚才那条直线给它猜了 ${fix(straight(x))}，现在是 ${p.toFixed(3)}。` : x < 1.5 ? tr`刚才那条直线给它猜了 ${fix(straight(x))}，现在是 ${p.toFixed(3)}。` : tr`得分离 0 越远，越有把握；在 0 附近，拿不准。`;
  };
  const eq = formula(eqEl, ['prob green', 'score blue', 'pos pink'], (name) => { lit = name; draw(); });
  $('x').addEventListener('input', draw);
  draw();
}

/** 三位有效数字，乘起来才对得上 */
const say = (v) => (Math.abs(v) >= 100 ? fix(v, 0) : Math.abs(v) >= 10 ? fix(v, 1) : Math.abs(v) >= 0.1 ? fix(v, 3) : Number(v.toPrecision(3)).toString().replace('-', '−'));

// ---------- 两张图并排：线性回归，和加了 σ 的；同一个起点，同样的学习率，同样的步数 ----------
function versus(root) {
  const { lr, steps } = RACE, Y0 = 176, box = (l, y) => axes({ w: 320, h: 220, x: [-8, 4], y, l, r: 320 - l - 142, t: 44, b: 220 - Y0 }), brief = (v) => (Math.abs(v) >= 1 ? fix(v, 1) : Number(v.toPrecision(2)).toString().replace('-', '−'));
  const SIDES = [{ way: LINEAR, a: box(8, [0, 81]), name: tr`线性回归`, tone: 'g', what: 'ℓ = (z − 1)²' }, { way: WAYS.mse, a: box(170, [0, 1.12]), name: tr`加了 σ`, tone: 'p', what: 'ℓ = (p − 1)²' }];
  const $ = setup(root, `<small class="cap">${tr`正确答案都是 1，学习率都是 ${lr}`}</small><div id="top"></div>${range('z', [-8, 3, 0.5], -6, tr`两边的起点 z`)}<div class="trio two" id="trio" aria-live="polite"></div><div class="acts"><button class="act" id="go" type="button"></button></div><p class="note tall" id="note"></p>`, 'mid');
  let n = 0, wait = 0, paths = [];
  const draw = () => {
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 220" role="img" aria-label="${tr`两条损失曲线，左边越远越陡，右边越远越平`}">${SIDES.map(({ way, a, name, tone, what }, k) => {
      const l = a.X(-8), path = paths[k], z = path[n], P = [a.X(z), a.Y(way.loss(z))];
      return `<text class="big" x="${l}" y="14">${name}</text><text x="${l}" y="32">${what}</text><path class="axis" d="M${l} 44V${Y0}H${l + 142}"/><text x="${l + 142}" y="${Y0 + 15}" text-anchor="end">z →</text>
        <path class="curve" d="${a.path(way.loss, 80, -8, 4)}"/>${path.slice(0, n).map((v) => dot(`f${tone} foot`, [a.X(v), a.Y(way.loss(v))], 3)).join('')}
        ${tangentAt(tone, a, z, way.loss(z), way.slope(z), 26)}${dot('fn', P, 5.5)}${word(tone, l, Y0 + 36, 'start', tr`斜率 ${brief(way.slope(z))}`)}`;
    }).join('')}</svg>`;
    $('trio').innerHTML = SIDES.map(({ name }, k) => `<div><small>${name}</small><code>${fix(paths[k][0], 1)} → ${fix(paths[k][n])}</code></div>`).join('');
    const [L, R] = paths.map((q) => q[n]), z0 = paths[0][0];
    $('go').textContent = wait ? tr`停` : n ? tr`再走一次` : tr`各走 ${steps} 步`;
    $('note').textContent = wait ? tr`第 ${n} 步。` : n === steps ? (R - z0 < 0.5 && z0 < -2 ? tr`同样 ${steps} 步，左边到底了，所以平了；右边只挪了 ${Number((R - z0).toPrecision(1))}，还卡在坡顶。` : tr`这个起点不算离谱，右边也动了，走到 ${fix(R)}。左边在 ${fix(L)}。`)
      : z0 < -3 ? tr`同样错得离谱，左边很陡，右边几乎是平的。` : tr`起点往左拖，错得更离谱：左边越来越陡，右边越来越平。`;
  };
  const stop = () => { clearInterval(wait); wait = 0; };
  const reset = () => { stop(); n = 0; const z = Number($('z').value); $('zV').textContent = fix(z, 1); paths = SIDES.map(({ way }) => trail(way, z)); draw(); };
  $('z').addEventListener('input', reset);
  $('go').addEventListener('click', () => {
    if (wait) { stop(); draw(); return; }
    if (n === steps) n = 0;
    if (still()) { n = steps; draw(); return; }
    wait = setInterval(() => { n++; if (n === steps) stop(); draw(); }, 110); draw();
  });
  reset();
  return stop;
}

// ---------- σ 的导数：熟的那段乘没熟的那段 ----------
function bump(root, eqEl) {
  const a = axes({ w: 320, h: 262, x: [-8, 8], y: [0, 1], l: 40, r: 10, t: 18, b: 134 }), b = axes({ w: 320, h: 262, x: [-8, 8], y: [0, 0.27], l: 40, r: 10, t: 158, b: 28 });
  const $ = setup(root, `<div id="top"></div>${range('z', [-8, 8, 0.1], -2, tr`得分 z`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const draw = () => {
    const z = Number($('z').value), p = sigmoid(z), d = slopeOfSigmoid(z), X = a.X(z), side = z > 0 ? -9 : 9, end = z > 0 ? 'end' : 'start';
    $('zV').textContent = fix(z, 1);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 262" role="img" aria-label="${tr`上面是 σ，下面是它的斜率，中间最高，两头接近 0`}">
      ${[1, 0].map((v) => `<path class="faint" d="M40 ${a.Y(v)}H310"/><text x="34" y="${a.Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}<text x="46" y="${a.Y(1) + 16}">σ(z)</text>
      <path class="curve" d="${a.path(sigmoid, 80)}"/><g class="${on(lit, 'yes')}">${seg('g', [X, a.Y(0)], [X, a.Y(p)])}${p > 0.16 ? word('g', X + side, (a.Y(0) + a.Y(p)) / 2 + 4, end, `p = ${pct(p)}`) : ''}</g><g class="${on(lit, 'no')}">${seg('p', [X, a.Y(p)], [X, a.Y(1)])}${p < 0.84 ? word('p', X + side, (a.Y(1) + a.Y(p)) / 2 + 4, end, `1 − p = ${pct(1 - p)}`) : ''}</g>
      <g class="${on(lit, 'slope')}">${tangentAt('b', a, z, p, d, 30)}</g>${dot('fn', [X, a.Y(p)], 5)}
      ${[0.25, 0].map((v) => `<path class="faint" d="M40 ${b.Y(v)}H310"/><text x="34" y="${b.Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}<text x="46" y="${b.Y(0.25) + 16}">σ′(z)</text><text x="310" y="${b.Y(0) + 18}" text-anchor="end">z →</text>
      <path class="curve" d="${b.path(slopeOfSigmoid, 80)}"/><g class="${on(lit, 'slope')}">${seg('b', [X, b.Y(0)], [X, b.Y(d)])}${dot('fb', [X, b.Y(d)], 5)}</g></svg>`;
    eq.set('slope', say(d)); eq.set('yes', pct(p)); eq.set('no', pct(1 - p));
    $('note').textContent = lit === 'slope' ? tr`蓝：上图切线的斜率，就是下图的高度。` : lit === 'yes' ? tr`绿：得分越低，它越短。` : lit === 'no' ? tr`粉：得分越高，它越短。` : Math.abs(z) < 0.35 ? tr`两段一样长，乘积最大，是 0.25。` : Math.abs(z) > 3 ? (z < 0 ? tr`绿色快没了，乘积也快没了。` : tr`粉色快没了，乘积也快没了。`) : tr`往两头拖，总有一段先缩没。`;
  };
  const eq = formula(eqEl, ['slope blue', 'yes green', 'no pink'], (name) => { lit = name; draw(); });
  $('z').addEventListener('input', draw);
  draw();
}

// ---------- 答案是 1 或 0，斜率都是概率减答案 ----------
function minus(root, eqEl) {
  const a = axes({ w: 320, h: 236, x: [-6, 6], y: [0, 6.4], l: 12, r: 12, t: 24, b: 92 }), P = (v) => 40 + v * 200;
  const $ = setup(root, `<div class="tabs" id="tabs"></div><div id="top"></div>${range('z', [-6, 6, 0.1], -1, tr`得分 z`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let y = 1, lit = '';
  const draw = () => {
    const z = Number($('z').value), p = sigmoid(z), d = crossSlope(y, z), Q = [a.X(z), a.Y(cross(y, z))];
    $('zV').textContent = fix(z, 1);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 236" role="img" aria-label="${tr`上面是损失曲线和切线，下面是概率到答案的距离`}"><path class="axis" d="M12 24V${a.Y(0)}H308"/><text x="18" y="16">${tr`↑ 损失`}</text><text x="308" y="${a.Y(0) + 15}" text-anchor="end">z →</text>
      <path class="curve" d="${a.path((t) => cross(y, t), 80)}"/><g class="${on(lit, 'all')}">${tangentAt('g', a, z, cross(y, z), d, 34)}</g>${dot('fn', Q, 5.5)}
      ${seg('faint', [P(0), 200], [P(1), 200])}${[0, 1].map((v) => `<text x="${P(v)}" y="226" text-anchor="middle">${v}</text>`).join('')}
      <g class="${on(lit, 'all')}">${seg('g', [P(y), 200], [P(p), 200])}${word('g', 308, 204, 'end', signed(d))}</g><g class="${on(lit, 'ans')}"><circle class="ring" cx="${P(y)}" cy="200" r="7"/></g><g class="${on(lit, 'prob')}">${dot('fb', [P(p), 200], 5)}${word('b', P(p), 186, 'middle', `p ${pct(p)}`)}</g></svg>`;
    eq.set('all', signed(d)); eq.set('prob', pct(p)); eq.set('ans', String(y));
    $('note').textContent = Math.abs(d) < 0.03 ? tr`猜得很准，几乎不用动了。` : d < 0 ? tr`概率比答案小，斜率是负的，得分该往上加。` : tr`概率比答案大，斜率是正的，得分该往下减。`;
    press(tabs, y ? 0 : 1);
  };
  const tabs = [1, 0].map((v) => make('btn', v ? tr`熟了，y = 1` : tr`没熟，y = 0`, () => { y = v; draw(); }));
  $('tabs').append(...tabs);
  const eq = formula(eqEl, ['all green', 'prob blue', 'ans gold'], (name) => { lit = name; draw(); });
  $('z').addEventListener('input', draw);
  draw();
}

// ---------- 损失对得分的斜率，拆成两段，乘起来还剩多少 ----------
function factors(root, way, bind) {
  const mse = way === 'mse', { loss, first, slope } = WAYS[way], a = axes({ w: 320, h: mse ? 326 : 290, x: [-8, 5], y: mse ? [0, 1.15] : [0, 8.4], l: 12, r: 12, t: 22, b: mse ? 164 : 128 });
  const $ = setup(root, `<small class="cap">${tr`正确答案是 1，得分 z 越小，错得越离谱`}</small><div id="top"></div>${range('z', [-8, 4, 0.1], -6, mse ? tr`得分 z` : tr`起点的得分 z`)}${mse ? '' : '<div class="acts"><button class="act" id="go" type="button"></button></div>'}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let z = -6, n = 0, lit = '';
  const U = 88, bar = (cls, y, v) => { const len = Math.abs(v) * U, cut = len > 196; return `${seg(`${cls} bar3`, [12, y], [12 + Math.max(1.5, Math.min(len, 190)), y])}${cut ? `<path class="${cls}" d="M206 ${y - 5}l5 5l-5 5M213 ${y - 5}l5 5l-5 5"/>` : ''}`; };
  const draw = () => {
    const f1 = first(z), f2 = slopeOfSigmoid(z), all = slope(z), key = lit === 'same' ? 'all' : lit, py = a.Y(loss(z));
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 ${mse ? 326 : 290}" role="img" aria-label="${tr`上面是损失随得分的变化，下面三根条是两段斜率和它们的乘积`}"><path class="axis" d="M12 22V${a.Y(0)}H308"/><text x="18" y="16">${tr`↑ 损失`}</text><text x="308" y="${a.Y(0) + 15}" text-anchor="end">z →</text>
      <path class="curve" d="${a.path(loss, 80)}"/><g class="${on(key, 'all')}">${tangentAt('g', a, z, loss(z), all, 38)}</g>${dot('fn', [a.X(z), a.Y(loss(z))], 5.5)}<text x="${Math.min(a.X(z) + 12, 236).toFixed(1)}" y="${(py - 12).toFixed(1)}" text-anchor="start">p = ${sigmoid(z).toFixed(z < -5 ? 4 : 3)}</text>
      <g class="${on(key, 'err')}">${bar('p', 206, f1)}${word('p', 226, 210, 'start', say(f1))}</g><g class="${on(key, 'sig')}">${bar('b', 234, f2)}${word('b', 226, 238, 'start', `× ${say(f2)}`)}</g><g class="${on(key, 'all')}">${bar('g', 262, all)}${word('g', 226, 266, 'start', `= ${say(all)}`)}</g>${mse ? `<g class="${on(key, 'none')}"><path class="guide" d="M12 282H308"/>${bar('n', 304, LINEAR.slope(z))}${word('n', 226, 308, 'start', say(LINEAR.slope(z)))}<text x="12" y="322">${tr`对照：线性回归，2(z − 1)`}</text></g>` : ''}</svg>`;
    for (const [k, v] of [['all', all], ['err', f1], ['sig', f2], ['same', all]]) eq.set(k, say(v));
    if (!mse) $('go').textContent = t.on ? tr`停` : tr`松手`;
    $('note').textContent = lit === 'sig' ? tr`蓝：σ 两头是平的，得分离 0 越远，它越接近 0。最大也只有 0.25。`
      : lit === 'err' ? (mse ? tr`粉：p 在 0 和 1 之间，所以它再大也到不了 −2。` : tr`粉：p 越接近 0，它越大，没有上限。`)
      : n ? tr`走了 ${n} 步，得分到了 ${fix(z, 1)}。`
      : z < -3 ? (mse ? tr`粉色到顶了，蓝色却快没了，乘起来几乎是 0。线性回归在这里是 ${say(LINEAR.slope(z))}。` : tr`蓝色快没了，粉色正好大到能补回来，乘起来接近 −1。松手试试。`) : tr`起点不太离谱时，斜率都还在。往左拖试试。`;
  };
  const t = ticker(() => { z = clamp(z - 0.12 * slope(z), -8, 4.5); n++; if (n >= 300) t.on = false; draw(); return n < 300; });
  const reset = () => { t.stop(); n = 0; z = Number($('z').value); $('zV').textContent = fix(z, 1); draw(); };
  const eq = bind((name) => { lit = name; draw(); });
  $('z').addEventListener('input', reset);
  $('go')?.addEventListener('click', () => { if (t.on) { t.stop(); draw(); return; } if (n >= 300) reset(); t.start(); draw(); });
  reset();
  return () => t.stop();
}
function stuck(root, eqEl) { return factors(root, 'mse', (pick) => formula(eqEl, ['all green', 'err pink', 'sig blue'], pick)); }
function rescue(root, eqEl) { return factors(root, 'ce', (pick) => formula(eqEl, ['all green', 'err pink', 'sig blue', 'same green'], pick, { opens: [tr`约掉 p`] })); }

// ---------- 一层一层往回传，信号还剩多少 ----------
function layers(root) {
  const $ = setup(root, `${range('z', [-6, 6, 0.5], 0, tr`每层的 z`)}<div class="fall" id="out"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const draw = () => {
    const v = Number($('z').value), s = slopeOfSigmoid(v), left = Array.from({ length: 11 }, (_, k) => s ** k);
    $('zV').textContent = fix(v, 1);
    $('out').innerHTML = left.map((q, k) => `<div><i style="height:${Math.max(1, 130 * q).toFixed(1)}px"></i><small>${k}</small></div>`).join('');
    $('note').textContent = tr`每过一层乘一次 ${s.toFixed(3)}，过了 10 层，只剩 ${left[10].toExponential(1).replace('-', '−')} 倍。` + (v ? '' : tr`这已经是最好的情况了。`);
  };
  $('z').addEventListener('input', draw);
  draw();
}

const quiz = choose([
  { ask: '2 个样本，2 个特征，w 全是 0。梯度是多少？', code: 'X = [[1, 2],\n     [3, 1]]\ny = [1, 0]\np = [0.5, 0.5]', options: ['[0.5, −0.25]', '[−0.5, 0.25]', '[1, −0.5]'], right: 0, why: 'p − y = [−0.5, 0.5]。第一列点乘它是 1，第二列是 −0.5，再除以 n = 2。忘了除以 n，就会得到 [1, −0.5]。' },
  { ask: 'n 个样本，d 个特征。损失对得分 z 的梯度是什么 shape？', options: ['(n,)', '(d,)', '(n, d)'], right: 0, why: '对谁求导，梯度就和谁一样大。z 是一个样本一个，所以是 (n,)。对 w 求导才是 (d,)。' },
  { ask: 'σ 后面接交叉熵，梯度里为什么没有 σ′？', options: ['交叉熵不用 σ', '−1/p 里的 p 和 σ′ 里的 p 约掉了', 'σ′ 太小，忽略不计'], right: 1, why: '(−1/p) · p(1 − p) = p − 1。p 越小，−1/p 越大，正好把变小的 σ′ 补了回来。' }
]);

export const mounts = { line, sigma, versus, bump, minus, stuck, rescue, layers, quiz };
