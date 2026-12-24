// 1.4 数组变形的 demo。在页面里写 <Demo name="reshape/fix" />。
import { another, book, make, setup } from '../shelf/dom.js';
import { formatShape } from '../axis/math.js';
import { BANANA, svg } from '../pixel/math.js';
import { HOLES, QUIZ, READS, WIDTHS, X, arc, insertOne, layout, noneCode, places, resolve, rowsOf } from './math.js';
import { tr } from '../i18n/index.js';

const press = (buttons, on) => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === on)));
/** 内存里的一排 12 个数，带编号 */
const row12 = () => `<div class="mem">${X.map((n, i) => `<span><small>${i}</small><b>${n}</b></span>`).join('')}</div>`;
/** 切不成的原因 */
const why = (args) => ({
  size: () => tr`切不成：这样一共要 ${args.reduce((p, n) => p * n)} 个数，可这里有 12 个。`,
  uneven: () => tr`切不匀：12 个数，没法平均切成 ${args.find((n) => n !== -1)} 段。`,
  many: () => tr`定不下来：段数和每段几个都让我猜，切法就不止一种了。`
})[resolve(X.length, args).why]();

// ---------- 开头：把香蕉拼回来 ----------
function fix(root) {
  const flat = BANANA.flat(), RIGHT = BANANA[0].length;
  const $ = setup(root, `
    <div class="fixbox" id="pic"></div>
    <p class="ask" id="code" aria-live="polite"></p>
    <div class="step"><span class="dim">${tr`每几个切一刀`}&nbsp;</span><button type="button" id="less" aria-label="${tr`窄一点`}">−</button><b id="w"></b><button type="button" id="more" aria-label="${tr`宽一点`}">+</button></div>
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
    $('note').textContent = w === RIGHT ? tr`拼回来了！从头到尾，一个数都没搬，只是换了下刀的地方。`
      : w === 22 ? tr`有点像了，但每刀都早切了两格，越往下歪得越多。` : w === 48 ? tr`两层才切一刀，香蕉变成了两根。` : tr`${flat.length} 个数排成一排，每 ${w} 个切一刀，一共 ${h} 层。`;
  };
  $('less').addEventListener('click', () => { k--; draw(); });
  $('more').addEventListener('click', () => { k++; draw(); });
  draw();
}

// ---------- reshape 的三步：排成一排，均匀切开，摞成书柜 ----------
function cut(root) {
  const TARGETS = [[2, 6], [4, 3], [6, 2], [2, 2, 3], [3, 4]];
  const $ = setup(root, `<div class="codes" id="tabs"></div><p class="ask" id="code"></p>
    <ol class="stages" id="stages"><li>${tr`排成一排`}</li><li>${tr`均匀切开`}</li><li>${tr`摞成书柜`}</li></ol>
    <button class="act" id="go" type="button"></button>
    <div class="stage" id="stage">${X.map((n) => `<b>${n}</b>`).join('')}</div>
    <p class="note tall" id="note" aria-live="polite"></p>`);
  const cells = [...$('stage').querySelectorAll('b')];
  let from = [3, 4], to = TARGETS[0], step = 0, width = 0;

  function draw() {
    const { at, height, cuts, frames } = layout(step === 0 ? from : to, ['shelf', 'line', 'cut', 'shelf'][step], width);
    cells.forEach((el, i) => Object.assign(el.style, { left: `${at[i].x}px`, top: `${at[i].y}px`, width: `${at[i].w}px`, height: `${at[i].h}px` }));
    $('stage').style.height = `${height}px`;
    $('stage').querySelectorAll('i').forEach((el) => el.remove());
    $('stage').insertAdjacentHTML('afterbegin', frames.map((f) => `<i class="frame2 ${f.small ? 'small' : ''}" style="left:${f.x}px;top:${f.y}px;width:${f.w}px;height:${f.h}px"></i>`).join(''));
    for (const c of cuts) $('stage').insertAdjacentHTML('beforeend', `<i class="knife ${c.first ? '' : 'thin'}" style="left:${c.x}px"></i>`);
    [...$('stages').children].forEach((li, i) => { li.className = i + 1 === step ? 'now' : i + 1 < step ? 'past' : ''; });
    tabs.forEach((b, i) => {
      b.setAttribute('aria-pressed', String(TARGETS[i] === to && step < 3));
      b.disabled = formatShape(TARGETS[i]) === formatShape(step === 3 ? to : from);
    });
    $('code').innerHTML = `<span class="dim">${formatShape(from)}</span> <i>.reshape(${to.join(', ')})</i>`;
    $('note').textContent = [
      tr`现在的 shape 是 ${formatShape(from)}。`,
      tr`从左到右、从上到下读一遍，读成一长排。不管原来是什么队形，第一步都一样。`,
      to.length === 3 ? tr`先切成 ${to[0]} 段，每段再切成 ${to[1]} 小段，每小段 ${to[2]} 个。先切的那一刀，写在 shape 最左边。` : tr`要 ${to[0]} 层，就均匀切成 ${to[0]} 段，每段 ${to[1]} 个。`,
      to.length === 3 ? tr`大书柜里有 ${to[0]} 层，每一层自己就是一个 (${to[1]}, ${to[2]}) 的小书柜。` : tr`一段就是一层，摞起来就是新书柜。上面再挑一个 shape，接着切。`
    ][step];
    $('go').textContent = [tr`排成一排`, tr`切开`, tr`摞起来`, tr`挑一个新 shape`][step];
    $('go').disabled = step === 3;
  }
  $('go').addEventListener('click', () => { step++; draw(); });
  const tabs = TARGETS.map((s) => make('btn', formatShape(s), () => { if (step === 3) from = to; to = s; step = 0; draw(); }));
  $('tabs').append(...tabs);
  const resize = new ResizeObserver(() => { const w = $('stage').clientWidth; if (w && w !== width) { width = w; draw(); } });
  resize.observe($('stage'));
  return () => resize.disconnect();
}

// ---------- 写 -1，让 NumPy 自己算 ----------
function hole(root) {
  const $ = setup(root, `<p class="dim">${tr`x 是一排 12 个数`}</p><div class="codes" id="tabs"></div><p class="ask" id="code"></p><p class="note" id="note" aria-live="polite"></p>`);
  const show = (i) => {
    const r = resolve(X.length, HOLES[i]), args = HOLES[i];
    press(tabs, i);
    $('code').innerHTML = `<i>x.reshape(${args.join(', ')})</i> → ${r.ok ? `<b>${formatShape(r.shape)}</b>` : `<span class="err">${tr`报错`}</span>`}`;
    $('note').className = `note ${r.ok ? '' : 'bad'}`;
    $('note').textContent = !r.ok ? why(args) : args.length === 1 ? tr`排成一排以后，一刀都不切。这就是摊平。` : args[0] === -1 ? tr`每段 ${args[1]} 个，能切成 12 ÷ ${args[1]} = ${r.shape[0]} 段。` : tr`切成 ${args[0]} 段，每段 12 ÷ ${args[0]} = ${r.shape[1]} 个。`;
  };
  const tabs = HOLES.map((a, i) => make('btn', `(${a.join(', ')})`, () => show(i)));
  $('tabs').append(...tabs);
  show(0);
}

// ---------- 考考我：能不能变，变成什么 ----------
function quiz(root) {
  const $ = setup(root, `<p class="dim">${tr`x 是一排 12 个数`}</p><p class="ask" id="code"></p><div class="guess" id="opts"></div><p class="note" id="note" aria-live="polite"></p><div class="top"><button class="btn" id="next" type="button">${tr`换一题`}</button></div>`);
  let q = 2;
  const ask = () => {
    const { code, args } = QUIZ[q], r = resolve(X.length, args);
    $('code').innerHTML = `<i>${code}</i>`;
    $('note').textContent = '';
    $('note').className = 'note';
    const buttons = [[tr`能变`, true], [tr`会报错`, false]].map(([t, yes]) => make('btn', t, () => {
      const right = yes === r.ok;
      buttons.forEach((b) => { b.disabled = true; });
      buttons[yes ? 0 : 1].classList.add(right ? 'right' : 'wrong');
      $('note').className = `note ${right ? 'good' : 'bad'}`;
      $('note').textContent = `${right ? tr`对！` : tr`再想想：`}${r.ok ? tr`shape 是 ${formatShape(r.shape)}，12 个数刚好切完。` : why(args)}`;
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
    ['v', '(4,)', `<div class="plain">${V.map((n) => `<span>${n}</span>`).join('')}</div>`, tr`只有一维，只知道一共 4 个。画成横的只是方便看，它自己不分横竖。`],
    ['v[None, :]', '(1, 4)', book([V]), tr`有两维了：1 层，每层 4 格。这才是横着的一行，叫行向量。`],
    ['v[:, None]', '(4, 1)', book(V.map((n) => [n])), tr`4 层，每层 1 格。这是竖着的一列，叫列向量。`]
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
  const S = [3, 4], SAY = [tr`整个书柜外面，再套一个大柜子。`, tr`每一层自己，再套一个柜子。`, tr`每一个数，单独装一个小盒子。`];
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
    const b = make(`slot ${i === k ? 'on' : ''}`, i === k ? '1' : '+', () => { show(i); $('slots').querySelectorAll('button')[i].focus(); }, tr`在第 ${i} 个空位插一个 1`);
    return b;
  };
  show(0);
}

// ---------- 先猜：改 b，x 会怎样。猜完发出 az-guessed ----------
function share(root) {
  const OPTIONS = [tr`x 不变`, tr`x 也变，还是一排`, tr`x 也变，还成了 3 层`], RIGHT = 1;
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
    if (ran) bar.append(make('btn redo', tr`重来`, () => { guess = null; draw(); }));
  };
  draw();
}

// ---------- 在内存那一长排里跳：紫色是往下一层，蓝色是往右一格，和 1.2 一致 ----------
// 一跳一跳按顺序画出来，落点有箭头，方向一眼就能看出来
const arcs = (hops, width) => `<div class="hops"><svg viewBox="0 0 ${width} 48" aria-hidden="true">${hops.map(([a, b, cls], i) => {
  const { d, tip } = arc(a, b, width);
  return `<g class="${cls}" style="--i:${i};--gap:${Math.min(0.28, 1.6 / hops.length)}s"><path d="${d}" pathLength="1"/><polygon points="${tip}"/></g>`;
}).join('')}</svg></div>`;
/** 宽度变了就重画，返回清理函数 */
function onWidth(el, draw) {
  let width = 0;
  const watch = new ResizeObserver(() => { if (el.clientWidth && el.clientWidth !== width) { width = el.clientWidth; draw(); } });
  watch.observe(el);
  return () => watch.disconnect();
}

function jump(root) {
  const VIEWS = READS.filter((r) => r.shape.length === 2);
  const $ = setup(root, `<div class="codes" id="tabs"></div>
    <p class="dim">${tr`你看到的：点一格试试`}</p>
    <div class="find two auto"><div class="cols" id="cols"></div><div class="rows" id="rows"></div><div class="cells" id="cells"></div></div>
    <p class="dim">${tr`内存里的：从头开始跳`}</p><div id="mem"></div>
    <p class="note tall" id="note" aria-live="polite"></p>`);
  let k = 0, at = [1, 2];
  const draw = () => {
    const { shape: [rows, cols], step } = VIEWS[k], map = places(VIEWS[k]), [r, c] = at, goal = map[r][c];
    press(tabs, k);
    $('cols').innerHTML = map[0].map((_, i) => `<span class="ix ${i === c ? 'hot' : ''}">${i}</span>`).join('');
    $('rows').innerHTML = map.map((_, i) => `<span class="ix ${i === r ? 'hot' : ''}">${i}</span>`).join('');
    for (const id of ['cols', 'cells']) $(id).style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    $('rows').style.gridTemplateRows = $('cells').style.gridTemplateRows = `repeat(${rows}, 44px)`;
    $('cells').replaceChildren(...map.flatMap((row, i) => row.map((p, j) => make(p === goal ? 'hit' : '', X[p], () => { at = [i, j]; draw(); $('cells').children[i * cols + j].focus(); }, tr`第 ${i} 层第 ${j} 格：${X[p]}`))));
    const hops = [];
    let pos = 0;
    for (let i = 0; i < r; i++) hops.push([pos, pos += step[0], 'ly']);
    for (let j = 0; j < c; j++) hops.push([pos, pos += step[1], 'gd']);
    $('mem').innerHTML = arcs(hops, $('mem').clientWidth || 300) + row12();
    [...$('mem').querySelectorAll('.mem > span')].forEach((el, i) => { el.className = i === goal ? 'hit' : ''; });
    const down = r && tr`<span class="ly">往下 ${r} 层，跳 ${r > 1 ? tr`${r} 次，每次 ` : ''}${step[0]} 个</span>`, right = c && tr`<span class="gd">往右 ${c} 格，跳 ${c} 个</span>`;
    $('note').innerHTML = down || right ? tr`${[down, right].filter(Boolean).join(tr`；`)}。落在第 ${goal} 个数，就是 ${X[goal]}。` : tr`第 0 层第 0 格就是开头的 ${X[goal]}，不用跳。`;
  };
  const tabs = VIEWS.map((v, i) => make('btn', formatShape(v.shape), () => { k = i; at = [1, 2]; draw(); }));
  $('tabs').append(...tabs);
  draw();
  return onWidth($('mem'), draw);
}

// ---------- 隔着取、倒着读，也只是跳法不同 ----------
function hop(root) {
  const VIEWS = READS.filter((r) => r.code.includes('[')), SAY = [['2', tr`从头开始，每次往后跳 2 个。`], ['-1', tr`从最后一个开始，每次往回跳 1 个。负号就是往回。`]];
  const $ = setup(root, '<div class="codes" id="tabs"></div><p class="ask" id="code"></p><div id="mem"></div><p class="got" id="got"></p><p class="note" id="note" aria-live="polite"></p>');
  let k = 0;
  const show = (i) => {
    k = i;
    const [seq] = places(VIEWS[i]);
    press(tabs, i);
    $('mem').innerHTML = arcs(seq.slice(1).map((p, j) => [seq[j], p, 'ly']), $('mem').clientWidth || 300) + row12();
    [...$('mem').querySelectorAll('.mem > span')].forEach((el, j) => { el.className = seq.includes(j) ? (j === seq[0] ? 'hit' : '') : 'skip'; });
    $('got').textContent = `[${seq.map((p) => X[p]).join(' ')}]`;
    $('code').innerHTML = `<span class="off">x[::</span><i>${SAY[i][0]}</i><span class="off">]</span> <i class="tagline">${tr`步长是 ${SAY[i][0]}`}</i>`;
    $('note').textContent = SAY[i][1];
  };
  const tabs = VIEWS.map((v, i) => make('btn', v.code, () => show(i)));
  $('tabs').append(...tabs);
  show(0);
  return onWidth($('mem'), () => show(k));
}

// ---------- 最后：把香蕉摊平 ----------
function flat(root) {
  const OPTIONS = [
    ['banana.reshape(24, 22)', tr`528 个数都在，可还是一张表，(24, 22)，只是又歪了。`],
    ['banana.reshape(-1, 1)', tr`这是 (528, 1)，528 层，每层 1 格。是竖着的一列，还是两维。`],
    ['banana.reshape(-1)', tr`对！只写一个 -1，得到 (528,)，一长排，只有一维。`, true]
  ];
  const $ = setup(root, `<p class="dim">${tr`banana 是 (22, 24)，一共 528 个数`}</p><div class="guess stack" id="opts"></div><p class="note" id="note" aria-live="polite"></p>`);
  const buttons = OPTIONS.map(([code, say, right], i) => make('btn code', code, () => {
    buttons.forEach((b, k) => { b.classList.toggle('right', k === i && !!right); b.classList.toggle('wrong', k === i && !right); });
    $('note').className = `note ${right ? 'good' : 'bad'}`;
    $('note').textContent = say;
  }));
  $('opts').append(...buttons);
}

export const mounts = { fix, cut, hole, quiz, direction, insert, share, jump, hop, flat };
