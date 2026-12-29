// 4.2 最大似然估计的 demo。在页面里写 <Demo name="mle/flip" />。
import { make, setup } from '../shelf/dom.js';
import { axes, clamp, fix } from '../plot/math.js';
import { choose, guess, range } from '../plot/dom.js';
import { dot, on, seg, tangentAt, word } from '../plot/draw.js';
import { formula } from '../plot/formula.js';
import { HIDDEN, K, N, like, logL, logsum, product, pushes, relative } from './math.js';
import { tr } from '../i18n/index.js';

// ---------- 一枚不知道底细的硬币 ----------
function flip(root) {
  const a = axes({ w: 320, h: 180, x: [0, 1], y: [0, 1.08], l: 12, r: 12, t: 24, b: 24 });
  const $ = setup(root, `<div class="acts" id="acts"></div><p class="ask small" id="val" aria-live="polite"></p><div id="top"></div><div class="acts"><button class="btn" id="show" type="button">${tr`揭晓真正的 p`}</button><button class="btn" id="new" type="button">${tr`换一枚硬币`}</button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let c = 0, n = 0, k = 0, open = false;
  const draw = () => {
    const best = k / n;
    $('val').innerHTML = n ? `${tr`${n} 次，正面 ${k} 次`} <b>${k} ÷ ${n} = ${best.toFixed(3)}</b>` : tr`还没抛`;
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 180" role="img" aria-label="${tr`似然曲线`}"><path class="axis" d="M12 24V${a.Y(0)}H308"/><text x="18" y="16">${tr`↑ 似然（最高点画成一样高）`}</text>${n && best > 0.82 ? '' : `<text x="308" y="${a.Y(0) + 16}" text-anchor="end">p →</text>`}
      ${n ? `<path class="curve" d="${a.path((p) => relative(clamp(p, 1e-9, 1 - 1e-9), k, n), 400)}"/><path class="guide" d="M${a.X(best).toFixed(1)} ${a.Y(0)}V${a.Y(1)}"/>${dot('fg', [a.X(best), a.Y(1)], 5)}${word('g', clamp(a.X(best), 34, 286), a.Y(0) + 16, 'middle', best.toFixed(2))}` : ''}${open ? seg('y dash', [a.X(HIDDEN[c]), a.Y(0)], [a.X(HIDDEN[c]), 24]) : ''}</svg>`;
    $('note').textContent = (!n ? tr`这枚硬币动过手脚，正面的概率没人告诉你。抛几次，看曲线怎么变。` : best === 0 || best === 1 ? tr`只见过一面，最高点顶到了边上。` : n < 30 ? tr`山头又宽又平，很多 p 都说得过去。` : tr`抛得越多，山头越尖，能选的 p 越少。`) + (open ? tr`真正的 p 是 ${HIDDEN[c]}，黄色虚线那里。` : '');
  };
  $('acts').append(...[1, 10, 100].map((m, i) => make(i ? 'btn' : 'act', tr`抛 ${m} 次`, () => { for (let j = 0; j < m; j++) k += Math.random() < HIDDEN[c] ? 1 : 0; n += m; draw(); })));
  $('show').addEventListener('click', () => { open = true; draw(); });
  $('new').addEventListener('click', () => { c = (c + 1) % HIDDEN.length; n = k = 0; open = false; draw(); });
  draw();
}

// ---------- 连乘会乘没了，相加不会 ----------
function vanish(root) {
  const $ = setup(root, `${range('n', [1, 1200, 1], 10, tr`抛几次`)}<div class="twin big2"><div><small>${tr`概率连乘`}</small><code id="a"></code><div class="bar2"><i id="ab"></i></div></div><div><small>${tr`取对数再相加`}</small><code id="b"></code><div class="bar2"><i id="bb"></i></div></div></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const draw = () => {
    const n = Number($('n').value), p = product(n), s = logsum(n);
    $('nV').textContent = n;
    $('a').textContent = p < 1e-4 ? (p ? p.toExponential(2).replace('-', '−') : '0') : String(p.toPrecision(3));
    $('b').textContent = fix(s, 1);
    $('ab').style.width = `${p ? 100 * (1 + Math.log10(p) / 324) : 0}%`;
    $('bb').style.width = `${(-s / 1200 / Math.LN2) * 100}%`;
    $('note').textContent = p ? tr`每次的概率都按 0.5 算，${n} 个乘在一起。` : tr`乘没了。小到电脑装不下，就成了 0。每个 p 都是 0，没法比谁大。相加的那边还好好的。`;
  };
  $('n').addEventListener('input', draw);
  draw();
}

// ---------- 取对数：乘变成加，最高点不动 ----------
const FLOOR = -13;
/** 只画高于 FLOOR 的那一段 */
const above = (a, f) => { const pts = []; for (let i = 1; i < 400; i++) { const p = i / 400, v = f(p); if (v >= FLOOR) pts.push([p, v]); } return a.line(pts); };
function logs(root, eqEl) {
  const a = axes({ w: 320, h: 330, x: [0, 1], y: [0, 0.0025], l: 12, r: 12, t: 24, b: 206 }), b = axes({ w: 320, h: 330, x: [0, 1], y: [FLOOR, 0], l: 12, r: 12, t: 162, b: 12 });
  const $ = setup(root, `<small class="cap">${tr`${N} 次里 ${K} 次正面`}</small><div id="top"></div>${range('p', [0.25, 0.95, 0.01], 0.5, 'p')}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const up = (p) => K * Math.log(p), down = (p) => (N - K) * Math.log(1 - p), best = K / N;
  let lit = '';
  const draw = () => {
    const p = Number($('p').value), u = Number(up(p).toFixed(2)), d = Number(down(p).toFixed(2)), s = u + d, X = a.X(p), low = Math.max(FLOOR, s);
    $('pV').textContent = p.toFixed(2);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 330" role="img" aria-label="${tr`上面是似然，下面是取对数以后，两条曲线的最高点上下对齐`}"><path class="guide" d="M${a.X(best)} 24V318"/>
      <path class="axis" d="M12 24V${a.Y(0)}H308M12 ${b.Y(0)}H308M12 ${b.Y(0)}V318"/><text x="18" y="16">↑ L(p)</text><text x="308" y="${a.Y(0) + 15}" text-anchor="end">p →</text><text x="18" y="${b.Y(0) - 6}">↑ ln L(p)</text>
      <g class="${on(lit, 'all')}"><path class="curve" d="${a.path(like, 120)}"/>${dot('fn', [X, a.Y(like(p))], 4.5)}</g>
      <g class="${on(lit, 'up')}"><path class="b" d="${above(b, up)}"/></g><g class="${on(lit, 'down')}"><path class="p" d="${above(b, down)}"/></g><g class="${on(lit, 'all')}"><path class="g" d="${above(b, (q) => up(q) + down(q))}"/></g>
      <g class="${on(lit, 'up')}">${seg('b bar3', [X - 4, b.Y(0)], [X - 4, b.Y(u)])}</g><g class="${on(lit, 'down')}">${seg('p bar3', [X - 4, b.Y(u)], [X - 4, b.Y(low)])}</g><g class="${on(lit, 'all')}">${seg('g bar3', [X + 4, b.Y(0)], [X + 4, b.Y(low)])}${dot('fg', [X, b.Y(low)], 4.5)}</g>${word('g', a.X(best), a.Y(0) + 15, 'middle', String(best))}</svg>`;
    eq.set('all', fix(s)); eq.set('up', fix(u)); eq.set('down', fix(d));
    $('note').textContent = lit === 'up' ? tr`蓝：7 次正面的那一份。p 越大，它越高。` : lit === 'down' ? tr`粉：3 次反面的那一份。p 越大，它越低。` : Math.abs(p - best) < 0.006 ? tr`上下两条曲线，同时到顶。` : tr`绿的一段，正好是蓝的接上粉的：${fix(u)} + (${fix(d)}) = ${fix(s)}。`;
  };
  const eq = formula(eqEl, ['all green', 'up blue', 'down pink'], (name) => { lit = name; draw(); });
  $('p').addEventListener('input', draw);
  draw();
}

// ---------- 斜率是两股力的差，一样大时就到顶了 ----------
function balance(root, eqEl) {
  const a = axes({ w: 320, h: 250, x: [0.25, 0.95], y: [-10.5, -5.6], l: 12, r: 12, t: 24, b: 100 });
  const $ = setup(root, `<div id="top"></div>${range('p', [0.3, 0.9, 0.01], 0.45, 'p')}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const draw = () => {
    const p = Number($('p').value), { slope } = pushes(p), [up, down] = [pushes(p).up, pushes(p).down].map((v) => Number(v.toFixed(1))), W = 6.8, f = (q) => logL(q, K, N);
    $('pV').textContent = p.toFixed(2);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 250" role="img" aria-label="${tr`上面是对数似然和切线，下面是两股力`}"><path class="axis" d="M12 24V${a.Y(-10.5)}H308"/><text x="18" y="16">↑ ln L(p)</text><text x="308" y="${a.Y(-10.5) + 15}" text-anchor="end">p →</text>
      <path class="curve" d="${a.path((q) => Math.max(-10.5, f(q)), 120)}"/><g class="${on(lit, 'all')}">${tangentAt('g', a, p, f(p), slope, 34)}</g>${dot('fn', [a.X(p), a.Y(f(p))], 5)}
      <g class="${on(lit, 'up')}"><text class="big" x="12" y="186">${tr`正面 → 往大推`}</text>${seg('b bar', [112, 182], [112 + up * W * 0.75, 182])}${word('b', 316, 186, 'end', fix(up, 1))}</g>
      <g class="${on(lit, 'down')}"><text class="big" x="12" y="214">${tr`反面 ← 往小推`}</text>${seg('p bar', [112, 210], [112 + down * W * 0.75, 210])}${word('p', 316, 214, 'end', fix(down, 1))}</g>
      <g class="${on(lit, 'all')}"><text class="big" x="12" y="242">${tr`差`}</text>${seg('g bar', [112 + down * W * 0.75, 238], [112 + up * W * 0.75, 238])}${word('g', 316, 242, 'end', fix(up - down, 1))}</g></svg>`;
    eq.set('all', fix(up - down, 1)); eq.set('up', fix(up, 1)); eq.set('down', fix(down, 1));
    $('note').textContent = Math.abs(slope) < 0.06 ? tr`两股力都是 10，抵消了。斜率是 0，到顶了。` : slope > 0 ? tr`往大推的力更强，斜率是正的，p 还该再大一点。` : tr`往小推的力更强，斜率是负的，p 过头了。`;
  };
  const eq = formula(eqEl, ['all green', 'up blue', 'down pink'], (name) => { lit = name; draw(); });
  $('p').addEventListener('input', draw);
  draw();
}

const zero = guess({ ask: '抛 5 次全是反面，最大似然给出 p = 0。把它代回去算对数似然，电脑会给什么？', code: 'k, n, p = 0, 5, 0.0\n(k * np.log(p)\n + (n - k) * np.log(1 - p))', options: ['0', '-inf', 'nan'], right: 2 });
const quiz = choose([
  { ask: '取对数以后，最高点的位置会变吗？', options: ['会，数值都变了', '不会，对数不改变谁大谁小', '看底数'], right: 1, why: '对数一直往上走：L 大的，log L 也大。高度变了，最高点还在原来的 p 上。' },
  { ask: '20 次里 5 次正面，p̂ 是多少？', options: ['0.25', '0.5', '0.2'], right: 0, why: 'k ÷ n = 5 ÷ 20。' },
  { ask: '损失是负的对数似然。它的样子是？', options: ['一个朝上开的碗，只有一个底', '一座山，只有一个顶', '有很多坑'], right: 0, why: '山翻过来就是碗。抛硬币和逻辑回归的损失都是这种碗，叫凸函数，往下走不会掉进浅坑。' }
]);

export const mounts = { flip, vanish, logs, balance, zero, quiz };
