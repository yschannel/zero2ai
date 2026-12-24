// 1.3 筛选和修改的 demo。在页面里写 <Demo name="masking/ask" />。
import { CHANGES, COLS as C, EXPERIMENTS, FILTERS, FLAT, M, nonzero, takeAt } from '../shelf/math.js';
import { another, book, esc, make, setup, stepper, stepperHtml } from '../shelf/dom.js';
import { tr } from '../i18n/index.js';

const sheet = (cell) => FLAT.map((n, i) => { const [cls, text = n] = cell(n, i); return `<span class="${cls}">${text}</span>`; }).join('');

// ---------- 第一步挨个问，第二步盖上去：两张图共用一个门槛 ----------
let bar = 6;
const watchers = new Set();
function watch(f) { watchers.add(f); f(); return () => watchers.delete(f); }

function ask(root) {
  const $ = setup(root, `<p class="ask" id="code"></p><p class="note" id="note" aria-live="polite"></p><div class="sheet" id="sheet"></div>
    <div class="top"><button class="act" id="go" type="button"></button><div class="step"><span class="dim">${tr`比谁大`}&nbsp;</span>${stepperHtml('bar', tr`门槛`)}</div></div>`);
  let k = 0;
  function draw() {
    $('code').innerHTML = ['m', `m &gt; ${bar}`, `mask = <i>m &gt; ${bar}</i>`][k];
    $('note').textContent = [tr`这是原来的书柜。`, tr`每一格都拿自己和 ${bar} 比一次。`, tr`12 个答案，还待在原来的位置上，shape 还是 (3, 4)。`][k];
    $('sheet').innerHTML = sheet((n) => k === 1 ? ['qa', `${n} &gt; ${bar}?`] : k === 2 ? [`tf ${n > bar ? 'hit' : 'no0'}`, n > bar ? 'True' : 'False'] : ['']);
    $('go').textContent = [tr`挨个问一遍`, tr`看答案`, tr`重来`][k];
    $('go').classList.toggle('again', k === 2);
  }
  $('go').addEventListener('click', () => { k = (k + 1) % 3; draw(); });
  const stop = watch(draw);
  stepper($, 'bar', bar, 0, 11, (v) => { bar = v; watchers.forEach((f) => f()); });
  return stop;
}

function cover(root) {
  setup(root, '', 'flow', 'mk');
  return watch(() => {
    const yes = FLAT.filter((n) => n > bar);
    root.innerHTML = `<div><span class="src">mask</span>${book(M, (r, c, n) => n > bar ? 'hit' : 'f', (n) => n > bar ? 'True' : 'False', 'tfs')}<span class="src dim">(3, 4)</span></div><span class="ar" aria-hidden="true">→</span>
      <div><span class="src">m[mask]</span>${book(M, (r, c, n) => n > bar ? 'hit' : 'f')}<span class="got">[${yes.join(' ')}]</span><span class="src dim">(${yes.length},)</span></div>`;
  });
}

// ---------- 两个条件：紫色满足第一个，蓝色满足第二个，黄色是最后留下的 ----------
function combine(root) {
  const OPS = [
    [tr`&amp; 都要`, '(m > 3)', '&', '(m < 9)', (n) => n > 3, (n) => n < 9, (a, b) => a && b, tr`<span class="ly">紫色</span>只满足左边，<span class="gd">蓝色</span>只满足右边，两个都满足的才留下。`],
    [tr`| 有一个就行`, '(m < 3)', '|', '(m > 9)', (n) => n < 3, (n) => n > 9, (a, b) => a || b, tr`满足左边或者满足右边，都留下。`],
    [tr`~ 反过来`, '(m > 6)', '~', '', (n) => n > 6, () => false, (a) => !a, tr`<span class="ly">紫色</span>是比 6 大的，反过来，留下剩下的那些。`]
  ];
  const $ = setup(root, '<div class="seg" id="seg"></div><p class="ask" id="code"></p><p class="note" id="note" aria-live="polite"></p><div class="sheet" id="sheet"></div>');
  const buttons = OPS.map(([name], j) => make('btn', name, () => show(j)));
  $('seg').append(...buttons);
  function show(j) {
    const [, left, sign, right, A, B, join, say] = OPS[j], a = `<i class="ly">${esc(left)}</i>`;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === j)));
    $('code').innerHTML = `m[${right ? `${a} ${esc(sign)} <i class="gd">${esc(right)}</i>` : sign + a}]`;
    $('note').innerHTML = say;
    $('sheet').innerHTML = sheet((n) => [join(A(n), B(n)) ? 'hit' : A(n) ? 'inl' : B(n) ? 'ing' : 'no0']);
  }
  show(0);
}

// ---------- 考考我：哪些格子会留下 ----------
function quiz(root) {
  const $ = setup(root, `<p class="ask" id="code"></p><p class="note" id="note" aria-live="polite"></p><div class="sheet" id="sheet"></div>
    <div class="top"><button class="act" id="go" type="button">${tr`选好了`}</button><button class="btn" id="next" type="button">${tr`换一题`}</button></div>`);
  let q = 4, picked = new Set(), done = false, bad = '';
  const cells = FLAT.map((n, i) => make('', n, () => {
    if (done) return;
    if (!picked.delete(i)) picked.add(i);
    bad = '';
    draw();
  }));
  $('sheet').append(...cells);
  function draw() {
    const { code, test } = FILTERS[q];
    $('code').innerHTML = `m[<i>${esc(code)}</i>]`;
    $('note').className = `note ${done ? 'good' : bad ? 'bad' : ''}`;
    $('note').textContent = done ? tr`全对！拿到的是 [${FLAT.filter(test).join(' ')}]` : bad || tr`哪些格子会留下？`;
    cells.forEach((b, i) => { b.className = picked.has(i) ? 'hit' : ''; b.setAttribute('aria-pressed', String(picked.has(i))); });
    $('go').disabled = done || !picked.size;
  }
  $('go').addEventListener('click', () => {
    const { test } = FILTERS[q];
    const extra = FLAT.filter((n, i) => picked.has(i) && !test(n)).length, less = FLAT.filter((n, i) => !picked.has(i) && test(n)).length;
    done = !extra && !less;
    bad = done ? '' : tr`${[extra && tr`多选了 ${extra} 个`, less && tr`还漏了 ${less} 个`].filter(Boolean).join(tr`，`)}，再看看。`;
    draw();
  });
  $('next').addEventListener('click', () => { q = another(FILTERS.length, q); picked = new Set(); done = false; bad = ''; draw(); });
  draw();
}

// ---------- nonzero：抄地址，再归到一起 ----------
function where(root) {
  const $ = setup(root, `<p class="ask" id="code"></p><p class="note" id="note" aria-live="polite"></p>
    <div class="find two"><div class="cols">${M[0].map((_, i) => `<span class="ix">${i}</span>`).join('')}</div><div class="rows">${M.map((_, i) => `<span class="ix">${i}</span>`).join('')}</div><div class="cells small" id="cells"></div></div>
    <div class="top"><button class="act" id="go" type="button"></button></div><div class="where" id="out"></div>`);
  const [rows, cols] = nonzero((n) => n > 8), line = (cls, name, list) => `<div class="${cls}"><span>${name}</span>${list.map((n) => `<span>${n}</span>`).join('')}</div>`;
  $('out').innerHTML = line('ly', tr`层号`, rows) + line('gd', tr`格号`, cols) + line('dim', tr`住着`, rows.map((r, i) => M[r][cols[i]]));
  let k = 0;
  function draw() {
    $('code').innerHTML = k < 2 ? 'm &gt; 8' : 'np.nonzero(<i>m &gt; 8</i>)';
    $('note').textContent = [tr`先照旧，得到一张 True 和 False 的表。`, tr`把每个 True 的地址抄下来：先层号，再格号。`, tr`再把层号归到一起，格号归到一起。`][k];
    $('cells').innerHTML = sheet((n, i) => n > 8 ? ['hit', k ? `(${Math.floor(i / C)}, ${i % C})` : 'True'] : ['no0', k ? '' : 'False']);
    $('out').hidden = k < 2;
    $('go').textContent = [tr`抄下地址`, tr`归到一起`, tr`重来`][k];
    $('go').classList.toggle('again', k === 2);
  }
  $('go').addEventListener('click', () => { k = (k + 1) % 3; draw(); });
  draw();
}

// ---------- 自己列单子：按顺序点，点一格，单子上多一个编号 ----------
function list(root) {
  const x = M[0], MOST = 6;
  const $ = setup(root, `<p class="src dim">${tr`x 的 shape 是 (${x.length},)`}</p><div class="menu" id="cells">${x.map((_, i) => `<span class="ix">${i}</span>`).join('')}</div>
    <p class="ask" id="code" aria-live="polite"></p><div class="plain" id="out"></div><p class="note" id="note"></p><button class="btn" id="redo" type="button">${tr`重新点`}</button>`);
  let at = [2, 0];
  const cells = x.map((n, i) => make('', n, () => { if (at.length < MOST) { at.push(i); draw(); } }, tr`${i} 号格子，装着 ${n}`));
  $('cells').append(...cells);
  function draw() {
    cells.forEach((b, i) => { b.className = at.includes(i) ? 'inl' : ''; });
    $('code').innerHTML = `x[<i>[${at.join(', ')}]</i>]`;
    $('out').innerHTML = takeAt(x, at).map((n) => `<span class="hit">${n}</span>`).join('') || '<span class="blank1"></span>';
    $('note').textContent = !at.length ? tr`点上面的格子，先点谁，谁就排在前面。` : at.length === MOST ? tr`先点这么多，按“重新点”再来。` : tr`接着点，单子会变长。点过的还能再点。`;
    $('redo').disabled = !at.length;
  }
  $('redo').addEventListener('click', () => { at = []; draw(); cells[0].focus(); });
  draw();
}

// ---------- 改数 ----------
function edit(root) {
  const EDITS = [
    ['m[1, 2] = 0', (n, r, c) => r === 1 && c === 2, 0, tr`报一个地址，就改一格。`],
    ['m[:, 3] = 5', (n, r, c) => c === 3, 5, tr`切一片，就改一片。右边只写一个数，选中的格子全都变成它。`],
    ['m[m > 6] = 0', (n) => n > 6, 0, tr`给一个条件，就把符合条件的全改掉。`]
  ];
  const $ = setup(root, '<div class="codes" id="codes"></div><div class="sheet old" id="sheet"></div><p class="note" id="note" aria-live="polite"></p>');
  const buttons = EDITS.map(([code], j) => make('btn', esc(code), () => show(j)));
  $('codes').append(...buttons);
  function show(j) {
    const [, hit, v, say] = EDITS[j];
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === j)));
    $('sheet').innerHTML = sheet((n, i) => hit(n, Math.floor(i / C), i % C) ? ['hit', `<s>${n}</s>${v}`] : ['']);
    $('note').textContent = say;
  }
  show(0);
}

// ---------- 先猜，再运行：m 会变吗。猜完发出 az-guessed，<Guess> 收到才显示解释 ----------
const experiment = ({ name, code, where: at, shared }) => (root) => {
  setup(root, '', 'exp');
  let guess = null;
  function draw() {
    const ran = guess !== null, value = (i) => ran && i === at[0] ? 0 : FLAT[i];
    const main = book(M, (r, c) => { const i = r * C + c; return ran && shared && i === at[0] ? 'hit' : at.includes(i) ? (shared ? 'win' : 'inl') : ''; }, (n) => ran && shared && n === FLAT[at[0]] ? 0 : n);
    const got = book([at.map(value)], (r, k) => ran && k === 0 ? 'hit' : shared ? 'win' : '');
    root.innerHTML = `<div class="code2">${esc(code[0])}<br><span class="${ran ? '' : 'wait'}">${esc(code[1])}</span></div><div class="guess"></div>
      <div class="books"><div><span class="src">m</span>${main}</div><div><span class="src">${name}</span>${got}</div></div>`;
    const bar2 = root.querySelector('.guess');
    for (const [text, yes] of [[tr`m 会变`, true], [tr`m 不会变`, false]]) {
      const b = make(`btn ${ran && yes === shared ? 'right' : ran && guess === yes ? 'wrong' : ''}`, text, () => {
        guess = yes;
        draw();
        root.querySelector('.redo').focus();
        root.dispatchEvent(new CustomEvent('az-guessed', { bubbles: true }));
      });
      b.disabled = ran;
      bar2.append(b);
    }
    if (ran) {
      const said = document.createElement('span');
      said.className = 'dim';
      said.textContent = guess === shared ? tr`猜对了` : tr`没猜中`;
      bar2.append(said, make('btn redo', tr`重来`, () => { guess = null; draw(); }));
    }
  }
  draw();
};

// ---------- 开窗还是抄写 ----------
function rules(root) {
  setup(root, [['m[1]', tr`一个数，拿一整层`, true], ['m[:2, 1:3]', tr`切片`, true], ['m[m > 6]', tr`条件`, false], ['x[[2, 0]]', tr`一张单子`, false]]
    .map(([code, what, view]) => `<div><span class="src">${esc(code)}</span><span class="dim">${what}</span><b class="${view ? 'ly' : 'gn'}">${view ? tr`开窗` : tr`抄写`}</b></div>`).join(''), 'which');
}

// ---------- 考考我：m 会变吗 ----------
function change(root) {
  const $ = setup(root, `<div class="code2" id="code"></div><div class="guess" id="guess"></div><p class="note" id="note" aria-live="polite"></p><div class="top"><button class="btn" id="next" type="button">${tr`换一题`}</button></div>`, 'exp');
  let q = 0, ans = null;
  function draw() {
    const { code, changes, why } = CHANGES[q];
    $('code').innerHTML = esc(code).replace('\n', '<br>');
    $('guess').replaceChildren(...[[tr`会变`, true], [tr`不会变`, false]].map(([text, v]) => {
      const b = make(`btn ${ans !== null && v === changes ? 'right' : ans === v ? 'wrong' : ''}`, text, () => { ans = v; draw(); $('next').focus(); });
      b.disabled = ans !== null;
      return b;
    }));
    $('note').className = `note ${ans === null ? '' : ans === changes ? 'good' : 'bad'}`;
    $('note').textContent = ans === null ? '' : (ans === changes ? tr`对！` : tr`再想想：`) + tr(why);
  }
  $('next').addEventListener('click', () => { q = another(CHANGES.length, q); ans = null; draw(); });
  draw();
}

export const mounts = {
  ask, cover, combine, quiz, where, list, edit, rules, change,
  'view-guess': experiment(EXPERIMENTS[0]), 'copy-guess': experiment(EXPERIMENTS[1])
};
