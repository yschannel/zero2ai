// 4.4 损失函数的来历的 demo。在页面里写 <Demo name="origin/judge" />。
import { make, setup } from '../shelf/dom.js';
import { svg } from '../pixel/math.js';
import { H, W as WIDE } from '../nearest/math.js';
import { NEW6 } from '../pairs/math.js';
import { density } from '../gauss/math.js';
import { axes, clamp, fix, sigmoid } from '../plot/math.js';
import { choose, press, range } from '../plot/dom.js';
import { dot, on, seg, word } from '../plot/draw.js';
import { formula } from '../plot/formula.js';
import { BESTW, BUY, RIPE, TOP, TWO, either as chances, errors, fixed, nll, own, score, squares } from './math.js';
import { tr } from '../i18n/index.js';

const picture = (flat) => svg(Array.from({ length: H }, (_, r) => flat.slice(r * WIDE, (r + 1) * WIDE)));

// ---------- 开头：同样 6 张图，两个模型，两把尺子 ----------
function judge(root) {
  const $ = setup(root, `<div class="tabs" id="tabs"></div><div class="six" id="six"></div><div class="twin big2"><div><small>${tr`6 个正确答案的概率，全乘起来`}</small><code id="a"></code><div class="bar2"><i id="ab"></i></div></div><div><small>${tr`交叉熵`}</small><code id="b"></code><div class="bar2"><i id="bb"></i></div></div></div><p class="note tall" id="note" aria-live="polite"></p>`, 'wide');
  const show = (k) => {
    const { right, like, ce } = TWO[k];
    $('six').innerHTML = NEW6.map((q, i) => `<div><div class="still">${picture(q)}</div><code>${right[i].toFixed(3)}</code></div>`).join('');
    $('a').textContent = like.toFixed(3); $('ab').style.width = `${like * 100}%`;
    $('b').textContent = ce.toFixed(3); $('bb').style.width = `${(ce / 0.4) * 100}%`;
    $('note').textContent = k ? tr`乘积变大了，交叉熵变小了。` : tr`图底下，是模型给正确答案的概率。换另一个模型，看两根条。`;
    press(tabs, k);
  };
  const tabs = [tr`没加偏置的模型`, tr`加上偏置的模型`].map((t, k) => make('btn', t, () => show(k)));
  $('tabs').append(...tabs);
  show(0);
}

// ---------- 一个式子管两种答案：指数当开关 ----------
function either(root, eqEl) {
  const $ = setup(root, `<div class="tabs" id="tabs"></div><div id="top"></div>${range('p', [0.05, 0.95, 0.01], 0.7, tr`模型说，熟的概率 p`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const X = (v) => 12 + v * 200;
  let y = 1, lit = '';
  const draw = () => {
    const p = Number($('p').value), c = chances(y, p), rows = [['yes', 'b', c.yes, `p${y ? '¹' : '⁰'}`], ['no', 'p', c.no, `(1 − p)${y ? '⁰' : '¹'}`], ['all', 'g', c.all, tr`相乘`]];
    $('pV').textContent = p.toFixed(2);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 150" role="img" aria-label="${tr`两个因子和它们的乘积，指数是 0 的那个变成 1`}">${rows.map(([name, tone, v, t], i) => { const Y = 34 + i * 46; return `<g class="${on(lit, name)}"><text class="big" x="12" y="${Y - 12}">${t}</text>${seg('faint', [X(0), Y], [X(1), Y])}${seg(`${tone} bar ${i < 2 && v === 1 ? 'foot' : ''}`, [X(0), Y], [X(v), Y])}${word(tone, 318, Y + 4, 'end', fix(v))}</g>`; }).join('')}</svg>`;
    eq.set('all', fix(c.all)); eq.set('yes', fix(c.yes)); eq.set('no', fix(c.no));
    $('note').textContent = y ? tr`真的熟了，y = 1：粉色的指数是 0，变成 1，不起作用。剩下 p。` : tr`其实没熟，y = 0：蓝色的指数是 0，变成 1，不起作用。剩下 1 − p。`;
    press(tabs, y ? 0 : 1);
  };
  const tabs = [1, 0].map((v) => make('btn', v ? tr`熟了，y = 1` : tr`没熟，y = 0`, () => { y = v; draw(); }));
  $('tabs').append(...tabs);
  const eq = formula(eqEl, ['all green', 'yes blue', 'no pink'], (name) => { lit = name; draw(); });
  $('p').addEventListener('input', draw);
  draw();
}

// ---------- 3.4 的 8 根香蕉：每根都有自己的概率，全乘起来 ----------
function sticks(root, eqEl) {
  const a = axes({ w: 320, h: 270, x: [0, 10], y: [0, 1], l: 12, r: 12, t: 24, b: 116 });
  const $ = setup(root, `<small class="cap">${tr`3.4 的 8 根香蕉，横着是有多黄`}</small><div id="top"></div>${range('c', [2, 8, 0.05], 6.5, tr`分界挪到哪`)}${range('a', [0.2, 4, 0.05], 0.8, tr`曲线多陡`)}<div class="acts"><button class="btn" id="best" type="button">${tr`放到最好`}</button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const top = score(TOP.a, TOP.c).ce;
  let lit = '';
  const draw = () => {
    const c = Number($('c').value), k = Number($('a').value), f = (x) => sigmoid(k * (x - c)), p = own(k, c), { like, logs, ce } = score(k, c), faded = lit && lit !== 'all' ? ' off' : '';
    $('cV').textContent = c.toFixed(2); $('aV').textContent = k.toFixed(2);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 270" role="img" aria-label="${tr`曲线是熟的概率。熟香蕉的线从底下量到曲线，没熟的从顶上量到曲线`}"><path class="faint" d="M12 ${a.Y(1)}H308M12 ${a.Y(0)}H308"/><text x="18" y="16">${tr`↑ 熟的概率 p`}</text><text x="308" y="${a.Y(0) + 15}" text-anchor="end">${tr`越来越黄 →`}</text>
      <path class="curve" d="${a.path(f, 120)}"/><g class="${faded}">${RIPE.map(([x, y], i) => `${seg(y ? 'b bar3' : 'p bar3', [a.X(x), a.Y(y ? 0 : 1)], [a.X(x), a.Y(f(x))])}${dot(y ? 'fb' : 'fp', [a.X(x), a.Y(y)], 4)}<title>${p[i].toFixed(2)}</title>`).join('')}</g>
      <g class="${on(lit, 'all')}"><text class="big" x="12" y="206">${tr`全部相乘 L`}</text>${seg('faint', [122, 202], [252, 202])}${seg('g bar', [122, 202], [122 + like * 130, 202])}${word('g', 316, 206, 'end', like < 1e-3 ? like.toExponential(0).replace('-', '−') : like.toFixed(3))}</g>
      <g class="${on(lit, 'log')}"><text class="big" x="12" y="232">ln L</text>${word('n', 316, 232, 'end', fix(logs))}</g>
      <g class="${on(lit, 'ce', 'avg')}"><text class="big" x="12" y="258">${tr`交叉熵`}</text>${seg('faint', [122, 254], [252, 254])}${seg('o bar', [122, 254], [122 + clamp(ce / 1.5, 0, 1) * 130, 254])}${word('o', 316, 258, 'end', ce.toFixed(3))}</g></svg>`;
    eq.set('ce', ce.toFixed(3)); eq.set('avg', '÷ 8'); eq.set('log', fix(logs)); eq.set('all', like < 1e-3 ? like.toExponential(0).replace('-', '−') : like.toFixed(3));
    $('note').textContent = lit === 'all' ? tr`每根线的长短，是曲线给它的真实答案的概率。蓝的熟，粉的没熟。` : ce < top + 0.0015 ? tr`L 最大，交叉熵最小，在同一个地方。这就是 3.4 训练出来的那条曲线。` : tr`线越长，猜得越有把握。拖一拖：绿的变长时，橙的总在变短。`;
  };
  const eq = formula(eqEl, ['ce orange', 'avg', 'log', 'all green'], (name) => { lit = name; draw(); });
  $('best').addEventListener('click', () => { $('c').value = TOP.c; $('a').value = TOP.a; draw(); });
  ['c', 'a'].forEach((id) => $(id).addEventListener('input', draw));
  draw();
}

// ---------- 每个预测的价钱上，都立着一座钟 ----------
function bells(root, eqEl) {
  const a = axes({ w: 320, h: 360, x: [0, 5.4], y: [0, 17], l: 12, r: 12, t: 24, b: 160 }), b = axes({ w: 320, h: 360, x: [1.8, 4.3], y: [0, 70], l: 12, r: 12, t: 238, b: 24 });
  const $ = setup(root, `<div id="top"></div>${range('w', [1.8, 4.3, 0.01], 2.2, tr`每斤多少钱 w`)}${range('s', [0.6, 2, 0.05], 1, tr`误差的大小 σ`)}<p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let lit = '';
  const draw = () => {
    const w = Number($('w').value), s = Number($('s').value), e = errors(w), sq = squares(w), half = 1 / (2 * s * s), cut = (v) => Math.min(70, v);
    $('wV').textContent = w.toFixed(2); $('sV').textContent = s.toFixed(2);
    $('top').innerHTML = `<svg class="pl fine" viewBox="0 0 320 360" role="img" aria-label="${tr`上面是价钱和立在直线上的钟，下面是两条损失曲线，最低点对齐`}"><path class="axis" d="M12 24V${a.Y(0)}H308M12 238V${b.Y(0)}H308"/><text x="18" y="16">${tr`↑ 价钱`}</text><text x="308" y="${a.Y(0) + 15}" text-anchor="end">${tr`斤数 →`}</text><text x="18" y="232">${tr`↑ 损失`}</text><text x="308" y="${b.Y(0) + 15}" text-anchor="end">w →</text>
      <path class="curve" d="${a.path((x) => w * x, 1, 0, Math.min(5.4, 17 / w))}"/>${BUY.map(([x, y], i) => {
        const pts = Array.from({ length: 41 }, (_, j) => { const t = clamp(w * x - 3 * s + (6 * s * j) / 40, 0, 17); return [x + density(t, w * x, s) * 1.4, t]; });
        return `<path class="fg area" d="${a.line([[x, pts[0][1]], ...pts, [x, pts[40][1]]])}Z"/><g class="${on(lit, 'sq')}">${seg('p bar3', [a.X(x), a.Y(w * x)], [a.X(x), a.Y(y)])}</g>${dot('fy', [a.X(x), a.Y(y)], 4)}${Math.abs(e[i]) < 0.02 ? '' : ''}`;
      }).join('')}
      <path class="guide" d="M${b.X(BESTW).toFixed(1)} 238V${b.Y(0)}"/><g class="${on(lit, 'sq')}"><path class="p" d="${b.path((v) => cut(squares(v)), 80)}"/>${dot('fp', [b.X(w), b.Y(cut(sq))], 4)}</g><g class="${on(lit, 'all', 'squash')}"><path class="g" d="${b.path((v) => cut(squares(v) * half), 80)}"/>${dot('fg', [b.X(w), b.Y(cut(sq * half))], 4.5)}</g>${word('n', b.X(BESTW), b.Y(0) + 15, 'middle', BESTW.toFixed(2))}</svg>`;
    eq.set('all', fix(nll(w, s), 1)); eq.set('const', fix(fixed(s), 1)); eq.set('squash', half.toFixed(2)); eq.set('sq', sq.toFixed(1));
    $('note').textContent = lit === 'const' ? tr`这一项里没有 w。它把整条曲线抬高或放低，图里没有画。` : lit === 'squash' ? tr`σ 只把粉线压扁或拉长，变成绿线。拖动 σ，最低点不动。` : lit === 'sq' ? tr`粉：真实价钱离预测多远，平方以后加起来。` : Math.abs(w - BESTW) < 0.02 ? tr`两条曲线同时到底，都在 ${BESTW.toFixed(2)}。` : tr`钟立在预测的价钱上，真实的价钱（黄点）离得越远，机会越小。`;
  };
  const eq = formula(eqEl, ['all green', 'const', 'squash orange', 'sq pink'], (name) => { lit = name; draw(); });
  ['w', 's'].forEach((id) => $(id).addEventListener('input', draw));
  draw();
}

const quiz = choose([
  { ask: '逻辑回归里，每个答案 y 被看成什么？', options: ['一次抛硬币的结果，正面的概率由模型给', '一个固定不变的数', '一座钟上的一点'], right: 0, why: '长得一样的两根香蕉，答案也可能不同，所以把答案看成随机的，模型给的是它的概率。' },
  { ask: '预测房价，假设误差服从高斯分布。最大似然对应哪个损失？', options: ['交叉熵', '平方误差的平均', '猜错的个数'], right: 1, why: '高斯密度的指数里就是平方，取对数、加负号以后，只剩平方误差还和参数有关。' },
  { ask: '不知道误差的 σ 是多大，还能训练吗？', options: ['不能，先得估出 σ', '能，σ 只把曲线压扁拉长，最低点不动'], right: 1, why: '(w − 3)² 和 (w − 3)² ÷ 10，最低点都在 w = 3。' }
]);

export const mounts = { judge, either, sticks, bells, quiz };
