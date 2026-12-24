// 1.4 数组变形的 demo。在页面里写 <Demo name="reshape/fix" />。
import { another, book, make, setup } from '../shelf/dom.js';
import { formatShape } from '../axis/math.js';
import { BANANA, svg } from '../pixel/math.js';
import { BYTES, HOLES, QUIZ, READS, WIDTHS, X, insertOne, noneCode, places, resolve, rowsOf } from './math.js';

const press = (buttons, on) => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === on)));
/** 一排 12 个数。cols 是每几个切一段，number 是要不要写编号 */
const row12 = (cols = 0, numbered = false) => `<div class="mem">${X.map((n, i) => `<span class="${cols && i && i % cols === 0 ? 'cut' : ''}" data-i="${i}">${numbered ? `<small>${i}</small>` : ''}<b>${n}</b></span>`).join('')}</div>`;
const WHY = { size: '装不下：12 个数，多一格少一格都不行。', uneven: '算不出来：12 除不尽。', many: '算不唯一：两个都让我猜，答案就不止一个了。' };

// ---------- 开头：把香蕉拼回来 ----------
function fix(root) {
  const flat = BANANA.flat(), RIGHT = BANANA[0].length;
  const $ = setup(root, `
    <div class="fixbox" id="pic"></div>
    <p class="ask" id="code" aria-live="polite"></p>
    <div class="step"><span class="dim">每层放几格&nbsp;</span><button type="button" id="less" aria-label="窄一点">−</button><b id="w"></b><button type="button" id="more" aria-label="宽一点">+</button></div>
    <p class="note tall" id="note" aria-live="polite"></p>`, 'pixel');
  let k = WIDTHS.indexOf(12);
  const draw = () => {
    const w = WIDTHS[k], h = flat.length / w;
    $('pic').innerHTML = svg(rowsOf(flat, w));
    $('code').innerHTML = `<i>banana.reshape(${h}, ${w})</i>`;
    $('w').textContent = w;
    $('less').disabled = k === 0;
    $('more').disabled = k === WIDTHS.length - 1;
    $('note').className = `note tall ${w === RIGHT ? 'good' : ''}`;
    $('note').textContent = w === RIGHT ? '拼回来了！从头到尾，一个数都没搬，只是换了每层放几格。'
      : w === 22 ? '有点像了，但每层都差了两格，越往下歪得越多。' : w === 48 ? '每层装了两层的数，香蕉变成了两根。' : `${flat.length} 个数，每层放 ${w} 格，一共 ${h} 层。`;
  };
  $('less').addEventListener('click', () => { k--; draw(); });
  $('more').addEventListener('click', () => { k++; draw(); });
  draw();
}

// ---------- reshape：每几个切一段，一段就是一层 ----------
function shape(root) {
  const SHAPES = [[3, 4], [4, 3], [2, 6], [6, 2]];
  const $ = setup(root, '<div class="codes" id="tabs"></div><p class="dim">x，一排 12 个数</p><div id="mem"></div><p class="dim" id="say"></p><div class="big" id="out"></div>');
  let at = -1, k = 0;
  const show = (i) => { k = i; at = -1; press(tabs, i); draw(); };
  const draw = () => {
    const [r, c] = SHAPES[k];
    $('mem').innerHTML = row12(c);
    $('say').textContent = `每 ${c} 个切一段，一段就是一层，一共 ${r} 层`;
    $('out').innerHTML = book(rowsOf(X, c));
    const cells = [...$('mem').children[0].children], out = [...$('out').children[0].children];
    out.forEach((el, i) => { el.dataset.i = i; });
    for (const el of [...cells, ...out]) el.classList.toggle('hit', Number(el.dataset.i) === at);
  };
  root.addEventListener('click', (e) => {
    const cell = e.target.closest('[data-i]');
    if (cell) { at = Number(cell.dataset.i); draw(); }
  });
  const tabs = SHAPES.map((s, i) => make('btn', formatShape(s), () => show(i)));
  $('tabs').append(...tabs);
  show(0);
}

// ---------- 写 -1，让 NumPy 自己算 ----------
function hole(root) {
  const $ = setup(root, '<div class="codes" id="tabs"></div><p class="ask" id="code"></p><p class="note" id="note" aria-live="polite"></p>');
  const show = (i) => {
    const r = resolve(X.length, HOLES[i]), args = HOLES[i];
    press(tabs, i);
    $('code').innerHTML = `<i>x.reshape(${args.join(', ')})</i> → ${r.ok ? `<b>${formatShape(r.shape)}</b>` : '<span class="err">报错</span>'}`;
    $('note').className = `note ${r.ok ? '' : 'bad'}`;
    $('note').textContent = !r.ok ? WHY[r.why] : args.length === 1 ? '只写一个 -1，就是摊成一长排。' : `12 ÷ ${args.find((n) => n !== -1)} = ${r.shape[args.indexOf(-1)]}`;
  };
  const tabs = HOLES.map((a, i) => make('btn', `(${a.join(', ')})`, () => show(i)));
  $('tabs').append(...tabs);
  show(0);
}

// ---------- 考考我：能不能变，变成什么 ----------
function quiz(root) {
  const $ = setup(root, '<p class="ask" id="code"></p><div class="guess" id="opts"></div><p class="note" id="note" aria-live="polite"></p><div class="top"><button class="btn" id="next" type="button">换一题</button></div>');
  let q = 2;
  const ask = () => {
    const { code, args } = QUIZ[q], r = resolve(X.length, args);
    $('code').innerHTML = `<i>${code}</i>`;
    $('note').textContent = '';
    $('note').className = 'note';
    const buttons = [['能变', true], ['会报错', false]].map(([t, yes]) => make('btn', t, () => {
      const right = yes === r.ok;
      buttons.forEach((b) => { b.disabled = true; });
      buttons[yes ? 0 : 1].classList.add(right ? 'right' : 'wrong');
      $('note').className = `note ${right ? 'good' : 'bad'}`;
      $('note').textContent = `${right ? '对！' : '再想想：'}${r.ok ? `shape 是 ${formatShape(r.shape)}，乘起来正好 12。` : WHY[r.why]}`;
    }));
    $('opts').replaceChildren(...buttons);
  };
  $('next').addEventListener('click', () => { q = another(QUIZ.length, q); ask(); });
  ask();
}

// ---------- 一排数没有方向 ----------
function direction(root) {
  const V = X.slice(0, 4);
  const KINDS = [
    ['v', '(4,)', `<div class="plain">${V.map((n) => `<span>${n}</span>`).join('')}</div>`, '只有一维，只知道一共 4 个。画成横的只是方便看，它自己不分横竖。'],
    ['v[None, :]', '(1, 4)', book([V]), '有两维了：1 层，每层 4 格。这才是横着的一行，叫行向量。'],
    ['v[:, None]', '(4, 1)', book(V.map((n) => [n])), '4 层，每层 1 格。这是竖着的一列，叫列向量。']
  ];
  const $ = setup(root, '<div class="codes" id="tabs"></div><p class="ask" id="code"></p><div class="big tallbox" id="out"></div><p class="note tall" id="note" aria-live="polite"></p>');
  const show = (i) => {
    const [code, s, pic, say] = KINDS[i];
    press(tabs, i);
    $('code').innerHTML = `<i>${code}</i> → <b>${s}</b>`;
    $('out').innerHTML = pic;
    $('note').textContent = say;
  };
  const tabs = KINDS.map(([code], i) => make('btn', code, () => show(i)));
  $('tabs').append(...tabs);
  show(0);
}

// ---------- 在哪个空位插 1 ----------
function insert(root) {
  const S = [3, 4], SAY = ['整个书柜外面，再套一个大柜子。', '每一层自己，再套一个柜子。', '每一个数，单独装一个小盒子。'];
  const $ = setup(root, '<div class="slots" id="slots"></div><p class="ask small" id="code"></p><p class="src dim" id="same"></p><p class="note" id="note" aria-live="polite"></p><div class="wrapbox" id="out"></div>');
  const show = (k) => {
    const last = S.length;
    $('slots').replaceChildren('(', ...S.flatMap((n, i) => [slot(i, k), ...(i === k ? [','] : []), `${n}${i < last - 1 || k === last ? ',' : ''}`]), slot(last, k), ')');
    $('code').innerHTML = `<i>${noneCode(S.length, k)}</i> → <b>${formatShape(insertOne(S, k))}</b>`;
    $('same').textContent = `np.expand_dims(m, axis=${k})`;
    $('note').textContent = SAY[k];
    $('out').className = `wrapbox at${k}`;
    $('out').innerHTML = `<div class="w0">${rowsOf(X, 4).map((row) => `<div class="w1">${row.map((n) => `<span class="w2">${n}</span>`).join('')}</div>`).join('')}</div>`;
  };
  const slot = (i, k) => {
    const b = make(`slot ${i === k ? 'on' : ''}`, i === k ? '1' : '+', () => { show(i); $('slots').querySelectorAll('button')[i].focus(); }, `在第 ${i} 个空位插一个 1`);
    return b;
  };
  show(0);
}

// ---------- 先猜：改 b，x 会怎样。猜完发出 az-guessed ----------
function share(root) {
  const OPTIONS = ['x 不变', 'x 也变，还是一排', 'x 也变，还成了 3 层'], RIGHT = 1;
  setup(root, '', 'exp');
  let guess = null;
  const draw = () => {
    const ran = guess !== null, now = X.map((n, i) => (ran && i === 0 ? 99 : n)), cls = (i) => (ran && i === 0 ? 'hit' : '');
    root.innerHTML = `<div class="code2">b = x.reshape(3, 4)<br><span class="${ran ? '' : 'wait'}">b[0, 0] = 99</span></div><div class="guess"></div>
      <div class="books"><div class="wide"><span class="src">x</span><div class="mem">${now.map((n, i) => `<span class="${cls(i)}"><b>${n}</b></span>`).join('')}</div></div><div><span class="src">b</span>${book(rowsOf(now, 4), (r, c) => cls(r * 4 + c))}</div></div>`;
    const bar = root.querySelector('.guess');
    OPTIONS.forEach((t, i) => {
      const b = make(`btn ${ran && i === RIGHT ? 'right' : ran && i === guess ? 'wrong' : ''}`, t, () => {
        guess = i;
        draw();
        root.querySelector('.redo').focus();
        root.dispatchEvent(new CustomEvent('az-guessed', { bubbles: true }));
      });
      b.disabled = ran;
      bar.append(b);
    });
    if (ran) bar.append(make('btn redo', '重来', () => { guess = null; draw(); }));
  };
  draw();
}

// ---------- 同一排内存，不同的读法 ----------
function reads(root) {
  const $ = setup(root, `<div class="codes" id="tabs"></div>
    <p class="dim">内存里，从来只有这一排</p><div id="mem"></div>
    <dl class="card" id="card"></dl>
    <p class="dim">照着说明读出来，点一格看看它从哪来</p><div class="big" id="out"></div>
    <p class="note tall" id="note" aria-live="polite"></p>`);
  let k = 1, at = [1, 2];
  const show = (i) => { k = i; at = READS[i].shape.length === 2 ? [1, 2] : [0, 2]; press(tabs, i); draw(); };
  const draw = () => {
    const read = READS[k], map = places(read), two = read.shape.length === 2, i = map[at[0]][at[1]];
    $('mem').innerHTML = row12(0, true);
    const used = new Set(map.flat());
    [...$('mem').children[0].children].forEach((el, j) => { el.classList.toggle('hit', j === i); el.classList.toggle('skip', !used.has(j)); });
    $('card').innerHTML = `<dt>shape</dt><dd>${formatShape(read.shape)}</dd><dt>strides</dt><dd>${formatShape(read.step.map((n) => n * BYTES))}</dd><dt>意思是</dt><dd class="say">${two ? `往下一层跳 ${read.step[0]} 个数，往右一格跳 ${read.step[1]} 个数` : `从第 ${read.start} 个数开始，每走一格${read.step[0] < 0 ? '往回' : ''}跳 ${Math.abs(read.step[0])} 个数`}</dd>`;
    $('out').innerHTML = book(map.map((row) => row.map((p) => X[p])), (r, c) => (r === at[0] && c === at[1] ? 'hit' : ''));
    [...$('out').children[0].children].forEach((el, j) => { el.dataset.p = j; });
    $('out').classList.toggle('long', map[0].length > 6);
    $('out').classList.toggle('oned', !two);
    $('note').textContent = two
      ? `第 ${at[0]} 层第 ${at[1]} 格：${at[0]} × ${read.step[0]} + ${at[1]} × ${read.step[1]} = ${i}，所以是内存里的第 ${i} 个数，${X[i]}。`
      : `第 ${at[1]} 格：${read.start} ${read.step[0] < 0 ? '−' : '+'} ${at[1]} × ${Math.abs(read.step[0])} = ${i}，所以是内存里的第 ${i} 个数，${X[i]}。`;
  };
  $('out').addEventListener('click', (e) => {
    const cell = e.target.closest('[data-p]');
    if (!cell) return;
    const n = READS[k].shape.at(-1), p = Number(cell.dataset.p);
    at = [Math.floor(p / n), p % n];
    draw();
  });
  const tabs = READS.map((r, i) => make('btn', r.code, () => show(i)));
  $('tabs').append(...tabs);
  show(1);
}

// ---------- 最后：把香蕉摊平 ----------
function flat(root) {
  const OPTIONS = [
    ['banana.reshape(24, 22)', '528 个数都在，可还是一张表，(24, 22)，只是又歪了。'],
    ['banana.reshape(-1, 1)', '这是 (528, 1)，528 层，每层 1 格。是竖着的一列，还是两维。'],
    ['banana.reshape(-1)', '对！只写一个 -1，得到 (528,)，一长排，只有一维。', true]
  ];
  const $ = setup(root, '<div class="guess stack" id="opts"></div><p class="note" id="note" aria-live="polite"></p>');
  const buttons = OPTIONS.map(([code, say, right], i) => make('btn code', code, () => {
    buttons.forEach((b, k) => { b.classList.toggle('right', k === i && !!right); b.classList.toggle('wrong', k === i && !right); });
    $('note').className = `note ${right ? 'good' : 'bad'}`;
    $('note').textContent = say;
  }));
  $('opts').append(...buttons);
}

export const mounts = { fix, shape, hole, quiz, direction, insert, share, reads, flat };
