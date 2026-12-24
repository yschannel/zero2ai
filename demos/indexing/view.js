// 1.2 按位置取数的 demo。在页面里写 <Demo name="indexing/find" />。
import { formatShape } from '../axis/math.js';
import { COLS as C, FLAT, M, ROWS as R, X, briefSlice, cutCode, cutShape, ends, partCode, pickIndex, sameArea } from '../shelf/math.js';
import { book, make, setup, stepper, stepperHtml } from '../shelf/dom.js';
import { tr } from '../i18n/index.js';

const HOLDER = '<div class="find"><div class="cols" id="cols"></div><div class="rows" id="rows"></div><div class="cells" id="cells"></div></div>';

// ---------- 报地址，找一格 ----------
function find(root) {
  const $ = setup(root, `<p class="ask" id="code"></p><p class="note" id="note" aria-live="polite"></p>${HOLDER}
    <div class="top"><button class="act" id="quiz" type="button"></button><button class="btn" id="neg" type="button">${tr`从后往前数`}</button></div>`);
  let neg = false, pick = [1, 2], quiz = null, state = '', wrong = '';
  const name = (r, c, n = neg) => c === null ? `m[${n ? r - R : r}]` : `m[${n ? r - R : r}, ${n ? c - C : c}]`;

  const cells = FLAT.map((v, i) => make('', v, () => choose(Math.floor(i / C), i % C)));
  const rows = M.map((_, r) => make('ix', r, () => choose(r, null)));
  const cols = M[0].map(() => { const s = document.createElement('span'); s.className = 'ix'; return s; });
  $('cells').append(...cells);
  $('rows').append(...rows);
  $('cols').append(...cols);

  function choose(r, c) {
    if (quiz && state !== 'good') {
      if (c === null) return;
      if (r === quiz.r && c === quiz.c) { state = 'good'; pick = [r, c]; } else { state = 'bad'; wrong = name(r, c, quiz.neg); }
    } else { quiz = null; state = ''; pick = [r, c]; }
    render();
  }
  function ask() {
    const old = quiz ? [quiz.r, quiz.c] : pick;
    let r, c;
    do { r = Math.floor(Math.random() * R); c = Math.floor(Math.random() * C); } while (r === old[0] && c === old[1]);
    quiz = { r, c, neg: Math.random() < 0.4 };
    neg = quiz.neg; state = ''; pick = null;
    render();
  }
  function render() {
    const playing = Boolean(quiz) && state !== 'good', [r, c] = pick ?? [];
    // 出题时把编号藏起来，不然照着念就行了
    rows.forEach((b, i) => {
      b.textContent = playing ? '·' : neg ? i - R : i;
      b.disabled = playing;
      b.setAttribute('aria-label', tr`拿出整层 ${name(i, null)}`);
      b.classList.toggle('hot', Boolean(pick) && i === r);
    });
    cols.forEach((s, i) => { s.textContent = playing ? '·' : neg ? i - C : i; s.classList.toggle('hot', Boolean(pick) && i === c); });
    cells.forEach((b, i) => b.classList.toggle('hit', Boolean(pick) && Math.floor(i / C) === r && (c === null || i % C === c)));
    const value = !pick ? '?' : c === null ? `[${M[r].join(' ')}]` : M[r][c];
    $('code').innerHTML = `<i>${quiz ? name(quiz.r, quiz.c, quiz.neg) : name(r, c)}</i> → <b>${value}</b>`;
    $('note').className = `note ${state}`;
    $('note').textContent = state === 'good' ? tr`找对了！` : state === 'bad' ? tr`你点的是 ${wrong}，再找找。` : quiz ? tr`它住在哪一格？点出来。`
      : c === null ? tr`第 ${neg ? r - R : r} 层，整层都拿出来` : tr`第 ${neg ? r - R : r} 层，第 ${neg ? c - C : c} 格`;
    $('quiz').textContent = quiz ? tr`换一题` : tr`考考我`;
    $('neg').setAttribute('aria-pressed', String(neg));
    $('neg').disabled = playing;
  }
  $('quiz').addEventListener('click', ask);
  $('neg').addEventListener('click', () => { neg = !neg; quiz = null; state = ''; render(); });
  render();
}

// ---------- m[1][2] 是两步 ----------
function steps(root) {
  setup(root, [
    ['m', book(M, (r) => r === 1 ? 'hit' : ''), '(3, 4)'],
    ['m<b>[1]</b>', book([M[1]], (r, c) => c === 2 ? 'hit' : ''), '(4,)'],
    ['m[1]<b>[2]</b>', book([[M[1][2]]], () => 'hit'), tr`一个数`]
  ].map(([code, pic, shape]) => `<div><span class="src">${code}</span>${pic}<span class="src dim">${shape}</span></div>`).join('<span class="ar" aria-hidden="true">→</span>'), 'flow');
}

// ---------- 一排数的切片 ----------
function slice(root) {
  const names = [tr`起点`, tr`终点`, tr`步长`], v = [1, 6, 1], lim = [[0, 7], [1, 8], [1, 4]];
  const $ = setup(root, `<p class="ask" id="code"></p><p class="note" id="short"></p><div class="strip" id="strip"></div>
    <div class="knobs">${names.map((n, i) => `<div class="step"><span>${n}</span>${stepperHtml(`k${i}`, n)}</div>`).join('')}</div>`);
  function draw() {
    const got = pickIndex(...v), full = v.join(':'), brief = briefSlice(...v, X.length);
    $('code').innerHTML = `<i>x[${full}]</i> → <b>[${got.map((i) => X[i]).join(' ')}]</b>`;
    $('short').textContent = brief === full ? '' : tr`可以省成 x[${brief}]`;
    $('strip').innerHTML = X.map((_, i) => `<span class="ix">${i}</span>`).join('')
      + X.map((n, i) => `<span class="c ${got.includes(i) ? 'hit' : i === v[1] ? 'stop' : ''}">${n}</span>`).join('');
  }
  names.forEach((_, i) => stepper($, `k${i}`, v[i], ...lim[i], (n) => { v[i] = n; draw(); }));
}

// ---------- 书柜要切两刀：一刀一刀看 m[1:2, 2:] ----------
function two(root) {
  const $ = setup(root, `<p class="ask" id="code"></p><p class="note tall" id="note" aria-live="polite"></p>${HOLDER}<div class="top"><button class="act" id="go" type="button"></button></div>`, 'two');
  const L = [1], G = [2, 3], say = [
    tr`先找逗号：<span class="ly">左边那段</span>切层，<span class="gd">右边那段</span>切格。`,
    tr`第一刀 <span class="ly">1:2</span>，从第 1 层开始，到第 2 层之前。所以只有第 1 层。`,
    tr`第二刀 <span class="gd">2:</span>，从第 2 格开始，后面没写终点，就一直到尾。所以是第 2、3 格。`,
    tr`两刀都切中的，就是要拿的：[[8 2]]，1 层 2 格，shape 是 (1, 2)。`
  ];
  let k = 0;
  function draw() {
    const l = k === 1 || k === 3, g = k >= 2, ix = (n, hot) => `<span class="ix ${hot ? 'hot' : ''}">${n}</span>`;
    $('code').innerHTML = `m[<i class="ly ${k === 2 ? 'off' : ''}">1:2</i>, <i class="gd ${k === 1 ? 'off' : ''}">2:</i>]`;
    $('note').innerHTML = say[k];
    $('rows').innerHTML = M.map((_, i) => ix(i, l && L.includes(i))).join('');
    $('cols').innerHTML = M[0].map((_, i) => ix(i, g && G.includes(i))).join('');
    $('cells').innerHTML = M.flatMap((row, r) => row.map((n, c) => {
      const a = l && L.includes(r), b = g && G.includes(c);
      return `<span class="${a && b ? 'hit' : a ? 'inl' : b ? 'ing' : ''}">${n}</span>`;
    })).join('');
    $('go').textContent = [tr`切第一刀`, tr`切第二刀`, tr`合起来看`, tr`重来`][k];
    $('go').classList.toggle('again', k === 3);
  }
  $('go').addEventListener('click', () => { k = (k + 1) % 4; draw(); });
  draw();
}

// ---------- 自己拖一片 ----------
function drag(root) {
  const $ = setup(root, `<p class="ask" id="code"></p><p class="note tall" id="note" aria-live="polite"></p>${HOLDER}
    <div class="top"><button class="act" id="quiz" type="button"></button><span class="dim">${tr`点上面的格号，能拿出一整列`}</span></div>`, 'drag');
  const ly = (s) => `<span class="ly">${partCode(s[0], R)}</span>`, gd = (s) => `<span class="gd">${partCode(s[1], C)}</span>`;
  // 把一刀翻译成人话：第 1、2 层
  const words = (p, n, all, some) => { const [a, b] = ends(p); return b - a === n ? all(n) : some(pickIndex(a, b).join(tr`、`)); };
  const layers = (s) => words(s[0], R, (n) => tr`全部 ${n} 层`, (list) => tr`第 ${list} 层`), slots = (s) => words(s[1], C, (n) => tr`全部 ${n} 格`, (list) => tr`第 ${list} 格`);
  const talk = (s) => tr`${ly(s)} 是${layers(s)}，${gd(s)} 是${slots(s)}`;
  let sel = [[0, 2], [1, 3]], anchor = null, quiz = null, state = '', last = [0, 0];

  const cells = FLAT.map((n, i) => make('', n, null, tr`第 ${Math.floor(i / C)} 层第 ${i % C} 格：${n}`));
  const rows = M.map((_, r) => make('ix', r, () => take([r, [0, C]]), tr`拿出第 ${r} 层`));
  const cols = M[0].map((_, c) => make('ix', c, () => take([[0, R], c]), tr`拿出第 ${c} 列`));
  $('cells').append(...cells);
  $('rows').append(...rows);
  $('cols').append(...cols);

  const span = (a, b) => [0, 1].map((k) => [Math.min(a[k], b[k]), Math.max(a[k], b[k]) + 1]);
  function begin() { if (state === 'good') quiz = null; state = ''; }
  function check() { if (quiz && state !== 'good') { state = sameArea(sel, quiz) ? 'good' : 'bad'; render(); } }
  function take(s) { begin(); sel = s; render(); check(); }

  function render() {
    const [r, c] = (sel ?? [[0, 0], [0, 0]]).map(ends), shown = quiz ?? sel;
    cells.forEach((b, i) => {
      const y = Math.floor(i / C), x = i % C, l = y >= r[0] && y < r[1], g = x >= c[0] && x < c[1];
      b.className = l && g ? 'hit' : l ? 'inl' : g ? 'ing' : '';
    });
    rows.forEach((b, i) => b.classList.toggle('hot', i >= r[0] && i < r[1]));
    cols.forEach((b, i) => b.classList.toggle('hot', i >= c[0] && i < c[1]));
    $('code').innerHTML = `m[${ly(shown)}, ${gd(shown)}]`;
    $('note').className = `note tall ${state}`;
    $('note').innerHTML = state === 'bad' ? tr`你圈的是 ${cutCode(sel)}。提示：${talk(quiz)}。`
      : quiz && state !== 'good' ? tr`两刀切中的是哪一片？拖出来。`
        : tr`${state === 'good' ? tr`圈对了！` : ''}${talk(shown)}，shape 是 ${formatShape(cutShape(shown))}`;
    $('quiz').textContent = quiz ? tr`换一题` : tr`考考我`;
  }

  const cellAt = (e) => { const i = cells.indexOf(document.elementFromPoint(e.clientX, e.clientY)); return i < 0 ? null : [Math.floor(i / C), i % C]; };
  $('cells').addEventListener('pointerdown', (e) => {
    const p = cellAt(e);
    if (!p) return;
    begin();
    anchor = p;
    if (e.target.hasPointerCapture?.(e.pointerId)) e.target.releasePointerCapture(e.pointerId);
    sel = span(p, p);
    render();
  });
  const move = (e) => { const p = anchor && cellAt(e); if (p) { sel = span(anchor, p); render(); } };
  const up = () => { if (anchor) { anchor = null; check(); } };
  const cancel = () => { anchor = null; };
  addEventListener('pointermove', move);
  addEventListener('pointerup', up);
  addEventListener('pointercancel', cancel);
  // 键盘：回车选一格，Shift + 回车拉到这一格
  cells.forEach((b, i) => b.addEventListener('click', (e) => {
    if (e.detail) return;
    const p = [Math.floor(i / C), i % C];
    if (!e.shiftKey) last = p;
    take(span(last, p));
  }));

  $('quiz').addEventListener('click', () => {
    const some = (n) => { const a = Math.floor(Math.random() * n); return [a, a + 1 + Math.floor(Math.random() * (n - a))]; };
    const old = quiz, all = [[0, R], [0, C]];
    do {
      const k = Math.random();
      quiz = k < 0.2 ? [[0, R], Math.floor(Math.random() * C)] : k < 0.3 ? [Math.floor(Math.random() * R), [0, C]] : [some(R), some(C)];
    } while ((old && sameArea(quiz, old)) || sameArea(quiz, all));
    sel = null; state = '';
    render();
  });
  render();
  return () => {
    removeEventListener('pointermove', move);
    removeEventListener('pointerup', up);
    removeEventListener('pointercancel', cancel);
  };
}

// ---------- 差一个逗号 ----------
function comma(root) {
  setup(root, `<div><span class="src">m[:2<i>,</i> 1]</span>${book(M, (r, c) => r < 2 && c === 1 ? 'hit' : '')}<span class="got">[${M[0][1]} ${M[1][1]}]</span></div>
    <div><span class="src">m[:2]<i>[1]</i></span>${book(M.slice(0, 2), (r) => r === 1 ? 'hit' : '')}<span class="got">[${M[1].join(' ')}]</span></div>`, 'vs');
}

export const mounts = { find, steps, slice, two, drag, comma };
