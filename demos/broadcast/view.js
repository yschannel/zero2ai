// 1.6 广播的 demo。在页面里写 <Demo name="broadcast/spread" />。
import { another, book, esc, make, setup } from '../shelf/dom.js';
import { M } from '../shelf/math.js';
import { formatShape } from '../axis/math.js';
import { reduce } from '../reduce/math.js';
import { BANANA, addAll, cellColor, crop, svg } from '../pixel/math.js';
import { CENTERED, LIGHT_COL, PAIRS, PAIR_QUIZ, RAW, SCALED, SQUARE, SQUARE_MEANS, broadcastShapes, combine, spreadAt } from './math.js';

const press = (buttons, on) => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === on)));
const tidy = (n) => String(Math.round(n * 100) / 100).replace('-', '−');

// ---------- 开头：调亮度。右边放大一角，看得见每一格都加了 ----------
function bright(root) {
  const CORNER = [[4, 7], [17, 20]], [[t, d], [l, r]] = CORNER, H = BANANA.length, W = BANANA[0].length;
  const pct = (n, of) => `${(n / of) * 100}%`;
  const $ = setup(root, `<label class="dial"><span>亮度</span><input type="range" id="dial" min="0" max="6" step="1" value="0"><b id="n"></b></label>
    <div class="cropper"><div class="still"><div id="pic"></div><i class="frame plainframe" style="top:${pct(t, H)};height:${pct(d - t, H)};left:${pct(l, W)};width:${pct(r - l, W)}"></i></div><div><div class="zoom" id="zoom"></div><p class="dim">白框里放大</p></div></div>
    <p class="ask" id="code"></p><p class="note tall" id="note" aria-live="polite"></p>`, 'pixel');
  const draw = () => {
    const k = Number($('dial').value), rows = addAll(BANANA, k);
    $('n').textContent = k;
    $('pic').innerHTML = svg(rows);
    $('zoom').innerHTML = crop(rows, CORNER).flat().map((n) => `<span style="background:${cellColor(n)};color:${n > 5 ? '#14120C' : '#FFF'}">${n}</span>`).join('');
    $('code').innerHTML = `banana + <i>${k}</i>`;
    $('note').textContent = k ? `528 个数，每一个都加了 ${k}。数变大，格子就变亮。` : '往右拖，把它调亮。';
  };
  $('dial').addEventListener('input', draw);
  draw();
}

/**
 * 小的铺开，再一格一格地算。views 里每一项：
 * name 按钮上的字，code 代码，grid 书柜，kind/add/op 小数组和运算，from 小数组的 shape，says 三步的说明
 */
const spread = (views) => (root) => {
  const $ = setup(root, `${views.length > 1 ? '<div class="codes" id="tabs"></div>' : ''}<p class="ask small" id="code"></p><button class="act" id="go" type="button"></button><div class="sp" id="grid"></div><p class="note tall" id="note" aria-live="polite"></p>`);
  let v = 0, step = 0;
  const draw = (fresh) => {
    const view = views[v], { grid, kind, add, op, code, says } = view, R = grid.length, C = grid[0].length, sum = combine(grid, view);
    if (fresh) {
      $('grid').className = `sp ${kind}`;
      $('grid').style.gridTemplateColumns = `auto repeat(${C}, minmax(0, 1fr))`;
      const chip = (n) => `<span class="chip">${op}${tidy(n)}</span>`;
      const top = kind === 'row' ? `<span class="corner"></span>${add.map(chip).join('')}` : kind === 'one' ? `${chip(add[0])}${'<span class="corner"></span>'.repeat(C)}` : '';
      $('grid').innerHTML = top + grid.map((row, r) => `${kind === 'col' ? chip(add[r]) : '<span class="corner"></span>'}${row.map((n, c) => `<span class="spc" style="--k:${kind === 'row' ? r : kind === 'col' ? c : r + c}"><b>${tidy(n)}</b><small>${op}${tidy(spreadAt(view, r, c))}</small><em>${tidy(sum[r][c])}</em></span>`).join('')}`).join('');
    }
    $('grid').dataset.step = step;
    $('code').innerHTML = `<i>${esc(code)}</i>`;
    $('note').textContent = says[step];
    $('go').textContent = ['铺开', '一格一格地算', '重来'][step];
    $('go').classList.toggle('again', step === 2);
    $('grid').setAttribute('aria-label', `${R} 层 ${C} 格`);
  };
  $('go').addEventListener('click', () => { step = (step + 1) % 3; draw(); });
  const tabs = views.map((view, i) => make('btn', view.name, () => { v = i; step = 0; press(tabs, i); draw(true); }));
  $('tabs')?.append(...tabs);
  press(tabs, 0);
  draw(true);
};

const S1 = reduce(M, 1, 'mean');
const basics = spread([
  { name: '加一个数', code: 'm + 10', grid: M, kind: 'one', add: [10], op: '+', says: ['10 只有一个，书柜有 12 格。', '它自己铺满了每一格。', '每一格都加上了 10。'] },
  { name: '加一排数', code: 'm + np.array([10, 20, 30, 40])', grid: M, kind: 'row', add: [10, 20, 30, 40], op: '+', says: ['一排 4 个数，正好对上每层的 4 格。', '它往下铺，每一层都拿到同样的一排。', '每一格各加各的。'] },
  { name: '加一列数', code: 'm + np.array([[100], [200], [300]])', grid: M, kind: 'col', add: [100, 200, 300], op: '+', says: ['一列 3 个数，正好对上 3 层。', '它往右铺，同一层的每一格都拿到同一个数。', '第 0 层都加 100，第 1 层都加 200，第 2 层都加 300。'] }
]);
const center = spread([
  { name: '', code: 'm - m.mean(axis=1, keepdims=True)', grid: M, kind: 'col', add: S1, op: '−', says: ['平均值是一列 3 个数，每一层对着自己的那个。', '往右铺，同一层的每一格都减同一个平均值。', '比平均大的变成正数，比平均小的变成负数。每一层加起来正好是 0。'] }
]);
const trap = spread([
  { name: '忘了 keepdims', code: 'x - x.mean(axis=1)', grid: SQUARE, kind: 'row', add: SQUARE_MEANS, op: '−', says: ['第 0 层的平均值是 1.5，第 1 层是 15。可它俩现在是一排。', '一排数往下铺。看右上角：第 0 层的 2，拿到的是第 1 层的平均值 15。', '全错了，可是没有报错。'] },
  { name: '加上 keepdims', code: 'x - x.mean(axis=1, keepdims=True)', grid: SQUARE, kind: 'col', add: SQUARE_MEANS, op: '−', says: ['同样是 1.5 和 15，这次是一列，各自对着自己的层。', '一列数往右铺，每一层拿到的都是自己的平均值。', '这才是对的。'] }
]);

/** 两个 shape 上下对齐的样子。step：0 还没对齐，1 靠右对齐，2 补 1，3 一位一位比 */
function lines(a, b, step, names = ['第一个', '第二个']) {
  const { ok, columns } = broadcastShapes(a, b), n = columns.length;
  // 每一行都写成 shape 的样子：括号、数、逗号各占一列，上下才对得齐。没对齐之前，短的那个先靠左放着
  const line = (name, s, key) => {
    const first = step >= 2 ? 0 : n - s.length, one = step < 2 && s.length === 1;
    const cells = columns.map((c, i) => {
      const v = c[key] ?? (step >= 2 ? 1 : null), st = step === 3 ? c.status : '';
      const cls = [c[key] == null && step >= 2 ? 'pad' : '', st === 'clash' ? 'clash' : st === 'stretch' && (v ?? 1) === 1 ? 'grow' : ''].join(' ');
      return `<i>${i < first ? '' : i === first ? '(' : ','}</i><b class="${cls}">${v ?? ''}</b>`;
    });
    return `<em>${name}</em><div class="tuple" style="--back:${step ? 0 : first}">${cells.join('')}<i>${one ? ',)' : ')'}</i></div>`;
  };
  const verdict = columns.map((c) => `<i></i><small class="${c.status === 'clash' ? 'clash' : ''}">${{ same: '相等', stretch: '铺开', clash: '不行' }[c.status]}</small>`).join('');
  const answer = ok ? columns.map((c, i) => `<i>${i ? ',' : '('}</i><b class="res">${c.out}</b>`).join('') + '<i>)</i>' : '<span class="clash">报错</span>';
  return `${line(names[0], a, 'a')}${line(names[1], b, 'b')}<em></em><div class="tuple">${step === 3 ? verdict : ''}</div><em>结果</em><div class="tuple">${step === 3 ? answer : ''}</div>`;
}

// ---------- 看 shape 判断：靠右对齐，缺的补 1，一位一位比 ----------
function align(root) {
  const $ = setup(root, '<div class="codes pairs" id="tabs"></div><ol class="stages" id="stages"><li>靠右对齐</li><li>缺的补 1</li><li>一位一位比</li></ol><button class="act" id="go" type="button"></button><div class="ali" id="out"></div><p class="note tall" id="note" aria-live="polite"></p>');
  let q = 0, step = 0;
  const draw = () => {
    const [a, b] = PAIRS[q], { ok, result, columns } = broadcastShapes(a, b), n = columns.length;
    [...$('stages').children].forEach((li, i) => { li.className = i + 1 === step ? 'now' : i + 1 < step ? 'past' : ''; });
    $('out').innerHTML = lines(a, b, step);
    // 第一步要看得见它滑过去：先放回靠左的位置，再松手
    if (step === 1) [...$('out').querySelectorAll('.tuple[style]')].forEach((el, i) => {
      el.style.setProperty('--back', n - [a, b][i].length);
      el.getBoundingClientRect();
      el.style.setProperty('--back', 0);
    });
    const bad = columns.filter((c) => c.status === 'clash').map((c) => `${c.a} 和 ${c.b}`).join('，');
    $('note').className = `note tall ${step === 3 ? (ok ? 'good' : 'bad') : ''}`;
    $('note').textContent = [`${formatShape(a)} 和 ${formatShape(b)}，能放在一起算吗？`, '从最右边一位开始，上下对齐。', a.length === b.length ? '位数一样多，不用补。' : '短的那个，左边空出来的地方补上 1。',
      ok ? `每一位要么相等，要么有一个是 1。是 1 的那个铺开，结果是 ${formatShape(result)}。` : `${bad} 不相等，又都不是 1，铺不开，报错。`][step];
    $('go').textContent = ['靠右对齐', '补 1', '比一比', '重来'][step];
    $('go').classList.toggle('again', step === 3);
  };
  $('go').addEventListener('click', () => { step = (step + 1) % 4; draw(); });
  const tabs = PAIRS.map(([a, b], i) => make('btn', `${formatShape(a)} 和 ${formatShape(b)}`, () => { q = i; step = 0; press(tabs, i); draw(); }));
  $('tabs').append(...tabs);
  press(tabs, 0);
  draw();
}

function quiz(root) {
  const $ = setup(root, '<p class="ask" id="code"></p><div class="guess" id="opts"></div><p class="note tall" id="note" aria-live="polite"></p><button class="btn" id="next" type="button">换一题</button>');
  let q = 1;
  const ask = () => {
    const [a, b] = PAIR_QUIZ[q], r = broadcastShapes(a, b), bad = r.columns.filter((c) => c.status === 'clash').map((c) => `${c.a ?? 1} 和 ${c.b ?? 1}`).join('，');
    $('code').innerHTML = `<i>${formatShape(a)}</i> <span class="dim">和</span> <i>${formatShape(b)}</i>`;
    $('note').className = 'note tall';
    $('note').textContent = '';
    const buttons = [['能一起算', true], ['会报错', false]].map(([t, yes], i) => make('btn', t, () => {
      const right = yes === r.ok;
      buttons.forEach((el) => { el.disabled = true; });
      buttons[i].classList.add(right ? 'right' : 'wrong');
      $('note').className = `note tall ${right ? 'good' : 'bad'}`;
      $('note').textContent = `${right ? '对！' : '再想想。'}靠右对齐以后，${r.ok ? `每一位都对得上，结果是 ${formatShape(r.result)}。` : `${bad} 对不上。`}`;
    }));
    $('opts').replaceChildren(...buttons);
  };
  $('next').addEventListener('click', () => { q = another(PAIR_QUIZ.length, q); ask(); });
  ask();
}

// ---------- 先猜：不加 keepdims 会怎样。猜完发出 az-guessed ----------
function guess(root) {
  const OPTIONS = ['能算，结果是 (3, 4)', '会报错'], RIGHT = 1;
  setup(root, '', 'exp');
  let picked = null;
  const draw = () => {
    const ran = picked !== null;
    root.innerHTML = `<div class="code2">m - m.mean(axis=1)</div>
      <div class="pairup"><figure><figcaption>m <b>(3, 4)</b></figcaption>${book(M)}</figure><span class="minus">−</span><figure><figcaption>m.mean(axis=1) <b>(3,)</b></figcaption><div class="plain">${S1.map((n) => `<span>${n}</span>`).join('')}</div></figure></div>
      <div class="guess"></div>${ran ? `<p class="errline">ValueError: operands could not be broadcast together with shapes (3,4) (3,)</p><div class="ali">${lines([3, 4], [3], 3, ['m', '平均值'])}</div>` : ''}`;
    const bar = root.querySelector('.guess');
    OPTIONS.forEach((t, i) => {
      const b = make(`btn ${ran && i === RIGHT ? 'right' : ran && i === picked ? 'wrong' : ''}`, t, () => {
        picked = i;
        draw();
        root.querySelector('.redo').focus();
        root.dispatchEvent(new CustomEvent('az-guessed', { bubbles: true }));
      });
      b.disabled = ran;
      bar.append(b);
    });
    if (ran) bar.append(make('btn redo', '重来', () => { picked = null; draw(); }));
  };
  draw();
}

// ---------- 标准化 ----------
function standard(root) {
  const STEPS = [
    ['x', RAW, '两层差了一百倍，放在一起，下面那层会把上面那层完全盖住。'],
    ['y = x - x.mean(axis=1, keepdims=True)', CENTERED, '先减去自己的平均值，两层都以 0 为中心了。可一层只差 1，一层差 100。'],
    ['y / y.std(axis=1, keepdims=True)', SCALED, '再除以自己的标准差。现在两层用的是同一把尺子，能放在一起比了。']
  ];
  const $ = setup(root, '<p class="ask small" id="code"></p><button class="act" id="go" type="button"></button><div class="two-rows" id="out"></div><p class="note tall" id="note" aria-live="polite"></p>');
  let k = 0;
  const draw = () => {
    const [code, rows, say] = STEPS[k], top = Math.max(...rows.flat().map(Math.abs));
    $('code').innerHTML = `<i>${code}</i>`;
    $('out').innerHTML = rows.map((row) => `<div>${row.map((n) => `<span><i class="bar ${n < 0 ? 'neg' : ''}" style="--h:${Math.abs(n) / top}"></i><b>${tidy(n)}</b></span>`).join('')}</div>`).join('');
    $('note').textContent = say;
    $('go').textContent = ['减去平均值', '除以标准差', '重来'][k];
    $('go').classList.toggle('again', k === 2);
  };
  $('go').addEventListener('click', () => { k = (k + 1) % 3; draw(); });
  draw();
}

// ---------- 最后：越往下越亮。答对了，图才会变 ----------
function which(root) {
  const OPTIONS = [
    ['banana + light', '(22, 24) 和 (22,)，靠右对齐，24 对 22，报错。一排数对的是格，不是层。'],
    ['banana + light[None, :]', '(1, 22) 还是横着的一行，24 对 22，照样报错。'],
    ['banana + light[:, None]', '对！变成 (22, 1)，一层一个数，往右铺满。看，越往下越亮。', true]
  ];
  const $ = setup(root, '<p class="dim">banana 是 (22, 24)，light 是 (22,)</p><div class="lit col" id="out"></div><div class="guess stack" id="opts"></div><p class="note tall" id="note" aria-live="polite"></p>', 'pixel');
  const paint = (on) => {
    $('out').innerHTML = `<div class="lamp">${LIGHT_COL.map((n) => `<span>${n}</span>`).join('')}</div><div class="still">${svg(on ? combine(BANANA, { kind: 'col', add: LIGHT_COL }) : BANANA)}</div>`;
  };
  const buttons = OPTIONS.map(([code, say, right], i) => make('btn code', code, () => {
    buttons.forEach((b, k) => { b.classList.toggle('right', k === i && !!right); b.classList.toggle('wrong', k === i && !right); });
    $('note').className = `note tall ${right ? 'good' : 'bad'}`;
    $('note').textContent = say;
    paint(right);
  }));
  $('opts').append(...buttons);
  paint(false);
}

export const mounts = { bright, spread: basics, align, quiz, guess, center, trap, standard, which };
