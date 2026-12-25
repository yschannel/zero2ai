// 2.3 点积和矩阵乘法的 demo。在页面里写 <Demo name="matmul/overlap" />。
import { another, esc, make, setup } from '../shelf/dom.js';
import { svg } from '../pixel/math.js';
import { FRUITS, W } from '../nearest/math.js';
import { film } from '../pairs/dom.js';
import { formatShape } from '../axis/math.js';
import { A, ASKS, B, GAPS, NEAR, OVERLAP, SHAPES, TIMING, assembleScene, direct, dot, expanded, matmulScene, normsScene, transpose } from './math.js';
import { tr } from '../i18n/index.js';

const press = (buttons, on) => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === on)));
const rowsOf = (flat) => Array.from({ length: flat.length / W }, (_, r) => flat.slice(r * W, (r + 1) * W));

// ---------- 开头：两张图，对应的格子相乘 ----------
function overlap(root) {
  const $ = setup(root, `<div class="tabs" id="tabs"></div><div class="mul"><div class="still">${svg(FRUITS[0][1])}</div><b>×</b><div class="still" id="b"></div><b>=</b><div class="still" id="ab"></div></div>
    <p class="ask small" id="sum" aria-live="polite"></p><p class="note tall" id="note"></p>`, 'pixel');
  const show = (i) => {
    const [cells, total] = OVERLAP[i], name = tr(FRUITS[i][0]);
    press(tabs, i);
    $('b').innerHTML = svg(FRUITS[i][1]);
    $('ab').innerHTML = svg(rowsOf(cells.map((n) => n / 9)));
    $('sum').innerHTML = tr`全加起来：${`<i>${total}</i>`}`;
    $('note').textContent = i ? tr`只有两张图都亮的格子，乘出来才亮。香蕉和${name}重合得不多。` : tr`香蕉和它自己，每一格都对上了，所以加起来最大。`;
  };
  const tabs = FRUITS.map(([n], i) => make('btn', tr(n), () => show(i)));
  $('tabs').append(...tabs);
  show(1);
}

// ---------- 一行碰一列 ----------
const multiply = (root) => film(root, matmulScene, [
  { say: tr`还是那两个书柜，一层就是一张图。`, heads: [['Q', '(2, 4)'], ['X', '(3, 4)']] },
  { go: tr`把 X 转过来`, say: tr`X 的每一层竖起来，变成一列。现在一列是一张图，这就是 X.T。`, heads: [['Q', '(2, 4)'], ['X.T', '(4, 3)']] },
  { go: tr`摆好位置`, say: tr`Q 挪到左下角。右下角空出来的 2 行 3 列，就是放结果的地方。`, heads: [['Q @ X.T', '(2, 4) @ (4, 3)']] },
  { go: tr`拿一行，碰一列`, say: tr`Q 的第 0 行竖起来，和 X.T 的第 0 列并排站好，4 格正好对 4 格。`, heads: [['Q @ X.T', '(2, 4) @ (4, 3)']] },
  { go: tr`对应相乘`, say: tr`9 × 8、2 × 3、7 × 6、3 × 4，乘出来 4 个数。`, heads: [['Q @ X.T', '(2, 4) @ (4, 3)']] },
  { go: tr`加起来`, say: tr`4 个数加成一个，放进这一行和这一列交叉的地方。这就是一个点积。`, heads: [['Q @ X.T', '(2, 4) @ (4, 3)']] },
  { go: tr`换下一列`, say: tr`第 0 行接着碰第 1 列、第 2 列，每碰一次，得一个数。`, heads: [['Q @ X.T', '(2, 4) @ (4, 3)']] },
  { go: tr`换下一行`, say: tr`第 1 行也一样。6 个点积都有了，叫它 G。`, heads: [['G = Q @ X.T', '(2, 3)']] }
]);

// ---------- 看 shape 判断 @ 能不能算 ----------
function shapes(root) {
  const WHY = [
    tr`中间两个 4 对上了，用完就没了，剩下两头的 2 和 3。`,
    tr`中间是 4 和 3，对不上，一行 4 格，一列只有 3 格。所以要先把 X 转成 X.T。`,
    tr`图变大也一样，中间的 528 消失，6 张新图对 3 张见过的图。`,
    tr`x 只有一排，@ 会把它当成一列来乘，乘完再把多出来的 1 去掉。`,
    tr`x 在前面，就当成一行来乘，乘完也把 1 去掉。`
  ];
  const $ = setup(root, '<div class="codes" id="tabs"></div><p class="ask small" id="code"></p><div class="inner" id="out"></div><p class="note tall" id="note" aria-live="polite"></p>', 'shapebox');
  const show = (q) => {
    const { a, b, code, out } = SHAPES[q], bad = out === '报错';
    press(tabs, q);
    $('code').innerHTML = `<i>${esc(code)}</i>`;
    const cell = (s, k, n) => { const mid = n === 0 ? k === s.length - 1 : k === 0; return `<b class="${mid ? (bad ? 'clash' : 'gone') : 'keep'}">${s[k]}</b>`; };
    const shape = (s, n) => `<span>(${s.map((_, k) => cell(s, k, n)).join('<i>, </i>')}${s.length === 1 ? ',' : ''})</span>`;
    $('out').innerHTML = `${shape(a, 0)}<em>@</em>${shape(b, 1)}<em>→</em><strong class="${bad ? 'clash' : ''}">${bad ? tr`报错` : out}</strong>`;
    $('note').textContent = WHY[q];
  };
  const tabs = SHAPES.map(({ a, b }, i) => make('btn', `${formatShape(a)} @ ${formatShape(b)}`, () => show(i)));
  $('tabs').append(...tabs);
  show(0);
}

// ---------- 考考我：这一格是哪一行碰哪一列 ----------
function quiz(root) {
  const cols = transpose(B), $ = setup(root, `<p class="dim">${tr`A 是 (3, 3)，B 是 (3, 4)，结果 A @ B 是 (3, 4)`}</p><div class="falk" id="out"></div><p class="note tall" id="note" aria-live="polite"></p><button class="btn" id="next" type="button">${tr`换一题`}</button>`, 'falkbox');
  let q = 0, row = null, col = null;
  const draw = () => {
    const [r, c] = ASKS[q], done = row !== null && col !== null, ok = done && row === r && col === c;
    const tile = (n, cls) => `<span class="${cls}">${n}</span>`;
    const part = (cls, list) => { const el = document.createElement('div'); el.className = cls; el.append(...list); return el; };
    const colBtns = cols.map((v, j) => make(`fline c ${col === j ? 'on' : ''}`, v.map((n) => tile(n, '')).join(''), () => { if (!done) { col = j; draw(); } }, tr`B 的第 ${j} 列`));
    const rowBtns = A.map((v, i) => make(`fline r ${row === i ? 'on' : ''}`, v.map((n) => tile(n, '')).join(''), () => { if (!done) { row = i; draw(); } }, tr`A 的第 ${i} 行`));
    const cells = document.createElement('div');
    cells.className = 'cells2';
    cells.innerHTML = A.flatMap((_, i) => cols.map((_, j) => tile(i === r && j === c ? (ok ? dot(A[r], cols[c]) : '?') : '', i === r && j === c ? 'hit' : ''))).join('');
    $('out').replaceChildren(document.createElement('span'), part('colset', colBtns), part('rowset', rowBtns), cells);
    $('note').className = `note tall ${done ? (ok ? 'good' : 'bad') : ''}`;
    $('note').textContent = !done ? tr`问号那一格，是 A 的哪一行，碰 B 的哪一列？各点一个。`
      : ok ? tr`对！${A[r].map((n, k) => `${n} × ${cols[c][k]}`).join(' + ')} = ${dot(A[r], cols[c])}。`
        : tr`再看看问号的位置：它在第 ${r} 行、第 ${c} 列，就是 A 的第 ${r} 行碰 B 的第 ${c} 列。`;
    $('next').textContent = done && !ok ? tr`再试一次` : tr`换一题`;
  };
  $('next').addEventListener('click', () => {
    const [r, c] = ASKS[q];
    if (!(row !== null && col !== null && (row !== r || col !== c))) q = another(ASKS.length, q);
    row = col = null;
    draw();
  });
  draw();
}

// ---------- 每张图自己的平方和 ----------
const norms = (root) => film(root, normsScene, [
  { say: tr`还是那两个书柜，一层就是一张图。`, heads: [['Q', '(2, 4)'], ['X', '(3, 4)']] },
  { go: tr`平方`, say: tr`每一格都乘它自己。第 0 张新图的 9、2、7、3，变成 81、4、49、9。`, heads: [['Q ** 2', '(2, 4)'], ['X ** 2', '(3, 4)']] },
  { go: tr`每层加起来`, say: tr`每张图只剩一个数，就是它的平方和。第 0 张新图：81 + 4 + 49 + 9 = 143。`, heads: [['Q_sq', '(2,)'], ['X_sq', '(3,)']] }
]);

// ---------- 拼出距离矩阵 ----------
const assemble = (root) => film(root, (width) => assembleScene(width, tr`2 * G (2, 3)，就是 2ab 那一项`), [
  { say: tr`Q_sq 是 a²，X_sq 是 b²，框里是 2ab，比如 264 = 2 × 132。`, heads: [['Q_sq', '(2,)'], ['X_sq', '(3,)']] },
  { go: tr`把 Q_sq 转过来`, say: tr`Q_sq 转成一列，X_sq 排成一排，和上一节的 q、x 一样。`, heads: [['Q_sq[:, None]', '(2, 1)'], ['X_sq[None, :]', '(1, 3)']] },
  { go: tr`铺开`, say: tr`每一格都凑齐了三个数：新图的平方和，加上见过的图的平方和，再减去 2 倍的点积。`, heads: [['Q_sq[:, None] + X_sq[None, :] - 2 * G', '(2, 3)']] },
  { go: tr`算出来`, say: tr`这就是距离的平方，和上一节算的一模一样，可是从头到尾没有造过 diff。`, heads: [['D2', '(2, 3)']] },
  { go: tr`开方`, say: tr`开方，就是距离矩阵。`, heads: [['D', '(2, 3)']] }
]);

// ---------- 快多少：放慢 20 倍重放 ----------
function race(root) {
  const SLOW = 20, still = matchMedia('(prefers-reduced-motion: reduce)').matches, { broadcast, matmul } = TIMING;
  const $ = setup(root, `<button class="act" id="go" type="button">${tr`一起跑`}</button>
    <div class="race" id="race">${[[tr`广播，造 diff`, broadcast], [tr`用 @`, matmul]].map(([name, t]) => `<span>${name}</span><div class="lane"><i style="--t:${t * SLOW}s"></i></div><b>${tr`${t.toFixed(3)} 秒`}</b>`).join('')}</div>
    <p class="note tall" id="note" aria-live="polite">${tr`1000 张图两两比，每张 8 格。两边都太快了，所以放慢 20 倍给你看。`}</p>`);
  let timer = 0;
  $('go').addEventListener('click', () => {
    $('race').classList.remove('go', 'done');
    $('race').getBoundingClientRect();
    $('race').classList.add('go');
    $('go').disabled = true;
    timer = setTimeout(() => {
      $('race').classList.add('done');
      $('go').disabled = false;
      $('go').textContent = tr`再跑一次`;
      $('note').textContent = tr`又快了 5 倍左右。时间是在 Kagami 电脑上测的，各跑 5 次，取最快的一次。`;
    }, still ? 0 : broadcast * SLOW * 1000 + 100);
  });
  return () => clearTimeout(timer);
}

// ---------- 两张图越来越像，拆开的算法会怎样 ----------
function precision(root) {
  const $ = setup(root, `<p class="dim">${tr`两张只有 1 格的图：a = ${NEAR}，b 比 a 大一点点。大多少？`}</p><div class="codes" id="tabs"></div><dl class="twoways" id="out"></dl><p class="note tall" id="note" aria-live="polite"></p>`);
  const neat = (n) => (n === 0 ? '0' : Math.abs(n) >= 1e-4 ? String(Number(n.toPrecision(6))) : n.toExponential(2).replace('e', ' × 10^').replace('-', '−'));
  const plain = (n) => n.toFixed(Math.max(0, Math.round(-Math.log10(n))));
  const sup = (s) => s.replace(/\^([−\d-]+)/, (_, e) => `<sup>${e.replace('-', '−')}</sup>`);
  const show = (i) => {
    const b = NEAR + GAPS[i], sq = expanded(NEAR, b), root2 = sq < 0 ? 'nan' : neat(Math.sqrt(sq)), bad = i > 2;
    press(tabs, i);
    $('out').innerHTML = `<dt>${tr`上一节的算法`}</dt><dd>${sup(neat(direct(NEAR, b)))}</dd><dt>a² + b² − 2ab</dt><dd class="${bad ? 'off' : ''}">${sup(neat(sq))}</dd><dt>${tr`开方以后`}</dt><dd class="${bad ? 'off' : ''}">${sup(root2)}</dd>`;
    $('note').textContent = [tr`两种算法一样。`, tr`还是一样。`, tr`看着差不多，后面的几位其实已经开始不准了。`, tr`应该是 0.000001，拆开算却大了三成多。`, tr`平方居然算成了负数，开不了方，得到 nan，意思是“不是一个数”。`][i];
  };
  const tabs = GAPS.map((g, i) => make('btn', plain(g), () => show(i)));
  $('tabs').append(...tabs);
  show(0);
}

export const mounts = { overlap, multiply, shapes, quiz, norms, assemble, race, precision };
