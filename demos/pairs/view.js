// 2.2 距离矩阵的 demo。在页面里写 <Demo name="pairs/table" />。
import { another, make, setup } from '../shelf/dom.js';
import { num, px, svg } from '../pixel/math.js';
import { FRUITS, W, argmin } from '../nearest/math.js';
import { CELLS, COL, D, NEW6, Q, QUIZ, RAM, ROW, SELF, SIZES, TABLE, TIMING, X, bytes, diff, human, squared, sums } from './math.js';
import { formatShape } from '../axis/math.js';
import { tr } from '../i18n/index.js';

const press = (buttons, on) => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === on)));
const picture = (flat) => svg(Array.from({ length: flat.length / W }, (_, r) => flat.slice(r * W, (r + 1) * W)));

// ---------- 一张距离表。self：和自己比 ----------
const table = (self) => (root) => {
  const data = self ? SELF : TABLE, tops = FRUITS.map(([, rows]) => svg(rows)), lefts = self ? tops : NEW6.map(picture);
  const $ = setup(root, '<div class="dist" id="grid"></div><p class="note tall" id="note" aria-live="polite"></p>', 'tablebox');
  const grid = $('grid'), cells = [];
  const head = (pic, cls, i) => `<div class="hd ${cls}"><div class="still">${pic}</div><small>${i}</small></div>`;
  grid.innerHTML = `<span></span>${tops.map((p, j) => head(p, 'c', j)).join('')}`;
  data.forEach((row, i) => {
    grid.insertAdjacentHTML('beforeend', head(lefts[i], 'r', i));
    row.forEach((d, j) => {
      const b = make(`cel ${!self && j === argmin(row) ? 'hit' : ''}`, d.toFixed(1), () => pick(i, j), tr`第 ${i} 层第 ${j} 格，${d.toFixed(1)}`);
      cells.push(b);
      grid.append(b);
    });
  });
  const pick = (i, j) => {
    const C = tops.length, name = tr(FRUITS[j][0]), d = data[i][j].toFixed(1);
    cells.forEach((b, k) => {
      b.classList.toggle('at', k === i * C + j);
      b.classList.toggle('twin', self && i !== j && k === j * C + i);
    });
    grid.querySelectorAll('.hd.r').forEach((el, k) => el.classList.toggle('on', k === i));
    grid.querySelectorAll('.hd.c').forEach((el, k) => el.classList.toggle('on', k === j));
    $('note').textContent = self
      ? i === j ? tr`${name}和它自己，距离是 0。` : tr`${tr(FRUITS[i][0])}到${name}是 ${d}，反过来，${name}到${tr(FRUITS[i][0])}也是 ${d}。`
      : j === argmin(data[i]) ? tr`第 ${i} 张新图和${name}差 ${d}，是这一层里最小的，所以我猜它是${name}。` : tr`第 ${i} 张新图和${name}差 ${d}。这一层里还有更小的。`;
  };
  if (self) $('note').textContent = tr`点一格看看。`;
  else pick(0, 0);
};

// ---------- 一列减一排，铺成一张表 ----------
function spread(root) {
  const $ = setup(root, '<p class="ask small" id="code"></p><button class="act" id="go" type="button"></button><div class="cross" id="grid"></div><p class="note tall" id="note" aria-live="polite"></p>', 'crossbox');
  const SAY = [tr`q 立起来，是一列 3 个数，x 是一排 4 个数。`, tr`q 往右铺，x 往下铺，每一格都凑齐了一对。`, tr`各减各的，就是一张 (3, 4) 的表。点一格看看它是谁减谁。`];
  let step = 0, at = null;
  $('code').innerHTML = 'q<i>[:, None]</i> - x<i class="gd">[None, :]</i>';
  const draw = () => {
    $('go').textContent = [tr`铺开`, tr`减`, tr`重来`][step];
    $('go').classList.toggle('again', step === 2);
    $('grid').replaceChildren();
    $('grid').insertAdjacentHTML('beforeend', `<span class="lab"><i>(3, 1)</i><i class="gd">(1, 4)</i></span>${ROW.map((n, c) => `<b class="h gd ${at?.[1] === c ? 'on' : ''}">${n}</b>`).join('')}`);
    COL.forEach((a, r) => {
      $('grid').insertAdjacentHTML('beforeend', `<b class="h ly ${at?.[0] === r ? 'on' : ''}">${a}</b>`);
      ROW.forEach((b, c) => {
        const html = step === 0 ? '' : step === 1 ? `<span class="ly">${a}</span><span class="dim">−</span><span class="gd">${b}</span>` : String(a - b).replace('-', '−');
        const cell = make(`${step === 2 ? 'res' : ''} ${at?.[0] === r && at[1] === c ? 'hit' : ''}`, html, () => { at = [r, c]; draw(); $('grid').querySelectorAll('button')[r * 4 + c].focus(); }, tr`第 ${r} 层第 ${c} 格`);
        cell.disabled = step < 2;
        $('grid').append(cell);
      });
    });
    $('note').textContent = at ? tr`第 ${at[0]} 层第 ${at[1]} 格：q[${at[0]}] - x[${at[1]}] = ${COL[at[0]]} − ${ROW[at[1]]} = ${String(COL[at[0]] - ROW[at[1]]).replace('-', '−')}` : SAY[step];
  };
  $('go').addEventListener('click', () => { step = (step + 1) % 3; at = null; draw(); });
  draw();
}

// ---------- 每一格换成一张图：大书柜里套小书柜 ----------
function steps(root) {
  const STEPS = [
    ['Q[:, None, :] <i>- X[None, :, :]</i>', '(2, 1, 4) - (1, 3, 4)', null, null, tr`Q 有 2 张新图，各占一个小书柜。每个小书柜里，都摆着 X 的全部 3 张。`, tr`减`],
    ['diff = Q[:, None, :] - X[None, :, :]', '(2, 3, 4)', diff, null, tr`每个小书柜，都是上一节做过的事：一张新图，减去每一张见过的图。`, tr`平方`],
    ['diff <i>** 2</i>', '(2, 3, 4)', squared, null, tr`每一格各算各的，shape 不变。`, tr`沿 axis=2 加起来`],
    ['(diff ** 2)<i>.sum(axis=2)</i>', '(2, 3)', squared, sums, tr`4 格压没了，每一对图只剩一个数。`, tr`开方`],
    ['D = <i>np.sqrt(</i>(diff ** 2).sum(axis=2)<i>)</i>', '(2, 3)', null, D, tr`第 i 层第 j 格，是 Q[i] 和 X[j] 的距离。黄色的是每一层里最近的。`, tr`重来`]
  ];
  const $ = setup(root, '<button class="act" id="go" type="button"></button><p class="ask small two" id="code"></p><p class="fade" id="shape"></p><div class="cases" id="out"></div><p class="note tall" id="note" aria-live="polite"></p>', 'calc', 'nested');
  let k = 0;
  const paint = () => {
    const [code, shape, inside, right, say, go] = STEPS[k];
    $('go').textContent = go;
    $('go').classList.toggle('again', k === 4);
    $('code').innerHTML = code;
    $('shape').textContent = shape;
    const line = (label, body, end = '') => `<div class="r"><code>${label}</code><div class="four ${end ? 'dimmed' : ''}">${body}</div>${end}</div>`;
    const box = (i) => {
      const rows = X.map((row, j) => line(`X[${j}]`, inside ? inside[i][j].map(num('')).join('') : row.map(px).join(''), right ? num('end hit')(right[i][j]) : '')).join('');
      return `<div class="small">${line(`Q[${i}]`, Q[i].map(px).join(''))}<hr>${rows}</div>`;
    };
    $('out').innerHTML = k < 4 ? `<div class="bigbox">${Q.map((_, i) => box(i)).join('')}</div>`
      : `<div class="final"><span></span>${X.map((_, j) => `<code class="gd">X[${j}]</code>`).join('')}${D.map((row, i) => `<code class="ly">Q[${i}]</code>${row.map((n, j) => num(j === argmin(row) ? 'hit' : '')(n)).join('')}`).join('')}</div>`;
    $('note').textContent = say;
  };
  $('go').addEventListener('click', () => { k = (k + 1) % 5; paint(); });
  paint();
}

// ---------- 考考我 ----------
function quiz(root) {
  const WHY = [
    tr`Q 的下标在前面，X 的在后面，最后一维是那 528 格的差。`,
    tr`这次 X 立起来，Q 躺着，所以 50 在前面。算出来的表，层和格正好对调。`,
    tr`axis=2 压掉第 2 维，也就是 528，剩下 (100, 50)，一对图一个数。`,
    tr`每一层挑一个最近的，把 50 压掉，100 张新图，一张一个答案。`,
    tr`靠右对齐，528 对上了，可是 100 和 50 不相等，又都不是 1。`
  ];
  const $ = setup(root, `<p class="dim" id="from"></p><p class="ask small" id="code"></p><div class="guess" id="opts"></div><p class="note tall" id="note" aria-live="polite"></p><button class="btn" id="next" type="button">${tr`换一题`}</button>`);
  let q = 0;
  const ask = () => {
    const { given, code, options, right } = QUIZ[q];
    $('from').textContent = given.replace('，', tr`，`);
    $('code').innerHTML = `<i>${code}</i>`;
    $('note').className = 'note tall';
    $('note').textContent = tr`结果的 shape 是？`;
    const buttons = options.map((t, i) => make('btn code', t === '报错' ? tr`报错` : t, () => {
      buttons.forEach((b, j) => { b.disabled = true; b.classList.toggle('right', j === right); b.classList.toggle('wrong', j === i && i !== right); });
      $('note').className = `note tall ${i === right ? 'good' : 'bad'}`;
      $('note').textContent = WHY[q];
    }));
    $('opts').replaceChildren(...buttons);
  };
  $('next').addEventListener('click', () => { q = another(QUIZ.length, q); ask(); });
  ask();
}

// ---------- 先猜快多少，再按真实的时间重放一遍 ----------
function race(root) {
  const OPTIONS = [3, 33, 1000], RIGHT = 1, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { loop, vector } = TIMING;
  const $ = setup(root, `<p class="ask small">${tr`不写循环，快多少倍？`}</p><div class="guess" id="opts"></div>
    <div class="race" id="race">${[[tr`三层循环`, loop], [tr`一行广播`, vector]].map(([name, t]) => `<span>${name}</span><div class="lane"><i style="--t:${t}s"></i></div><b>${tr`${t.toFixed(2)} 秒`}</b>`).join('')}</div>
    <p class="note tall" id="note" aria-live="polite">${tr`1000 张图两两比，每张 8 格。猜完，两边一起跑。`}</p>`);
  let timer = 0, picked = null;
  const run = () => {
    clearTimeout(timer);
    $('race').classList.remove('go', 'done');
    $('race').getBoundingClientRect();
    $('race').classList.add('go');
    $('note').textContent = tr`跑着呢……`;
    again.disabled = true;
    timer = setTimeout(() => {
      $('race').classList.add('done');
      buttons.forEach((b, i) => { b.classList.toggle('right', i === RIGHT); b.classList.toggle('wrong', i === picked && i !== RIGHT); });
      $('note').textContent = tr`按 Kagami 电脑上测的时间重放的，各跑 5 次，取最快的一次。`;
      again.disabled = false;
      root.dispatchEvent(new CustomEvent('az-guessed', { bubbles: true }));
    }, still ? 0 : loop * 1000 + 100);
  };
  const buttons = OPTIONS.map((n, i) => make('btn', tr`${n} 倍`, () => { picked = i; buttons.forEach((b) => { b.disabled = true; }); run(); $('opts').append(again); }));
  const again = make('btn redo', tr`再跑一次`, run);
  $('opts').append(...buttons);
  return () => clearTimeout(timer);
}

// ---------- 要占多少内存 ----------
function memory(root) {
  const $ = setup(root, `<p class="dim">${tr`有几张图？两两都比，每张 528 格`}</p><div class="codes" id="tabs"></div><div class="mems" id="out"></div><p class="note tall" id="note" aria-live="polite"></p>`);
  const show = (i) => {
    const n = SIZES[i], big = [n, n, CELLS], small = [n, n];
    press(tabs, i);
    $('out').innerHTML = [['diff', big], ['D', small]].map(([name, s]) => `<div class="mrow"><code>${name}</code><code class="ly">${formatShape(s)}</code><b>${human(bytes(s))}</b><small>${s.join(' × ')} × 8</small><div class="lane"><i class="${bytes(s) > RAM ? 'over' : ''}" style="width:${Math.max(0.4, Math.min(100, (bytes(s) / RAM) * 100))}%"></i></div></div>`).join('');
    $('note').textContent = [tr`横条占满，就是 16 GB，一台普通电脑的全部内存。100 张图，还很宽松。`, tr`1000 张，diff 就要 4 GB 多。`, tr`10000 张，16 GB 的电脑根本放不下，多半会报 MemoryError。`][i];
  };
  const tabs = SIZES.map((n, i) => make('btn', tr`${n} 张`, () => show(i)));
  $('tabs').append(...tabs);
  show(0);
}

export const mounts = { table: table(false), self: table(true), spread, steps, quiz, race, memory };
