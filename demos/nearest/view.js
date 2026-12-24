// 2.1 比一比，谁最像的 demo。在页面里写 <Demo name="nearest/draw" />。
import { another, make, setup } from '../shelf/dom.js';
import { cellColor, svg } from '../pixel/math.js';
import { FLAT_FRUITS, FRUITS, H, KNOWN4, NEW, OTHER, QUIZ, SAMPLES, W, argmin, blank, distances, drawing, minus, square, stroke, sum } from './math.js';
import { tr } from '../i18n/index.js';

const neg = (n) => String(n).replace('-', '−');
const tidy = (n) => String(Math.round(n * 100) / 100);
/** 四格小图：底色就是亮度，数字写在上面 */
const px = (n) => `<span class="px" style="background:${cellColor(n)};color:${n > 5 ? '#14120C' : '#FFF'}">${n}</span>`;
const num = (cls) => (n) => `<span class="${cls}">${neg(n)}</span>`;

// ---------- 开头：画一张，猜是哪个 ----------
function draw(root) {
  const $ = setup(root, `<canvas class="pad" id="pad" role="img" aria-label="${tr`画板，按住拖动就能画`}"></canvas>
    <div class="tabs"><button class="btn" id="clear" type="button">${tr`擦掉，自己画`}</button><button class="btn" id="sample" type="button">${tr`换一张现成的`}</button></div>
    <div class="known" id="known">${FRUITS.map(([name, rows]) => `<div><div class="still">${svg(rows)}</div><b>${tr(name)}</b><span></span></div>`).join('')}</div>
    <p class="note tall" id="note" aria-live="polite"></p>`, 'pixel', 'draw-near');
  const pad = $('pad'), g = pad.getContext('2d');
  let at = 0, pic = drawing(SAMPLES[0]), last = null;
  pad.width = W * 20;
  pad.height = H * 20;
  const paint = () => {
    g.fillStyle = cellColor(0);
    g.fillRect(0, 0, pad.width, pad.height);
    pic.forEach((n, i) => { if (n) { g.fillStyle = cellColor(n); g.fillRect((i % W) * 20, Math.floor(i / W) * 20, 20, 20); } });
    const empty = !pic.some(Boolean), d = distances(FLAT_FRUITS, pic), near = argmin(d);
    [...$('known').children].forEach((el, i) => {
      el.classList.toggle('near', !empty && i === near);
      el.querySelector('span').textContent = empty ? '' : tr`差 ${d[i].toFixed(1)}`;
    });
    $('note').textContent = empty ? tr`按住拖动，照着下面那根香蕉画一根试试。` : tr`和${tr(FRUITS[near][0])}差得最少，我猜是${tr(FRUITS[near][0])}。`;
  };
  const spot = (e) => {
    const box = pad.getBoundingClientRect();
    return [((e.clientY - box.top) / box.height) * H - 0.5, ((e.clientX - box.left) / box.width) * W - 0.5];
  };
  pad.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    pad.setPointerCapture(e.pointerId);
    last = spot(e);
    stroke(pic, last, last);
    paint();
  });
  pad.addEventListener('pointermove', (e) => {
    if (!last) return;
    const now = spot(e);
    stroke(pic, last, now);
    last = now;
    paint();
  });
  ['pointerup', 'pointercancel'].forEach((t) => pad.addEventListener(t, () => { last = null; }));
  $('clear').addEventListener('click', () => { pic = blank(); paint(); });
  $('sample').addEventListener('click', () => { at = (at + 1) % SAMPLES.length; pic = drawing(SAMPLES[at]); paint(); });
  paint();
}

/** 左边是代码，右边是一排格子。on 为假时先占住位置，下面的东西才不会跳 */
const line = (code, cells, on = true) => `<div class="ln ${on ? '' : 'wait'}"><code>${code}</code><div class="four">${cells}</div></div>`;

// ---------- 先猜：差直接加起来 ----------
function cancel(root) {
  const OPTIONS = ['0', '4', '8'], RIGHT = 0;
  setup(root, '', 'exp', 'calc');
  let picked = null;
  const paint = () => {
    const ran = picked !== null;
    root.innerHTML = `<div>${line('a', NEW.map(px).join(''))}${line('b', OTHER.map(px).join(''))}${line('a - b', minus(NEW, OTHER).map(num('')).join(''), ran)}</div><p class="ask">(a - b).sum() = ${ran ? '<b>0</b>' : '?'}</p><div class="guess"></div>`;
    const bar = root.querySelector('.guess');
    OPTIONS.forEach((t, i) => {
      const b = make(`btn code ${ran && i === RIGHT ? 'right' : ran && i === picked ? 'wrong' : ''}`, t, () => {
        picked = i;
        paint();
        root.querySelector('.redo').focus();
        root.dispatchEvent(new CustomEvent('az-guessed', { bubbles: true }));
      });
      b.disabled = ran;
      bar.append(b);
    });
    if (ran) bar.append(make('btn redo', tr`重来`, () => { picked = null; paint(); }));
  };
  paint();
}

// ---------- 平方、加起来、开方 ----------
function pair(root) {
  const d = minus(NEW, OTHER), sq = square(d), total = sum(sq);
  const SAY = [tr`差有正有负。`, tr`平方以后，全是正数，抵消不掉了。`, tr`加起来，四格的差距都算进去了。`, tr`最后开方。a 和 b 差 ${Math.sqrt(total)}。`];
  const GO = [tr`平方`, tr`加起来`, tr`开方`, tr`重来`];
  const $ = setup(root, '<button class="act" id="go" type="button"></button><div id="out"></div><p class="note" id="note" aria-live="polite"></p>', 'calc');
  let k = 0;
  const paint = () => {
    $('go').textContent = GO[k];
    $('go').classList.toggle('again', k === 3);
    $('out').innerHTML = line('a', NEW.map(px).join('')) + line('b', OTHER.map(px).join('')) + line('d = a - b', d.map(num('')).join(''))
      + line('s = d ** 2', sq.map(num('')).join(''), k > 0) + line('t = s.sum()', num('')(total), k > 1) + line('np.sqrt(t)', num('hit')(Math.sqrt(total)), k > 2);
    $('note').textContent = SAY[k];
  };
  $('go').addEventListener('click', () => { k = (k + 1) % 4; paint(); });
  paint();
}

// ---------- 两格的图，就是平面上的一个点 ----------
function plane(root) {
  const A = [1, 1], U = 32, L = 30, SIZE = 9 * U + L + 14;
  const X = (n) => L + n * U, Y = (n) => 14 + (9 - n) * U;
  const grid = Array.from({ length: 10 }, (_, i) => `<path d="M${X(i)} ${Y(0)}V${Y(9)}M${X(0)} ${Y(i)}H${X(9)}"/><text x="${X(i)}" y="${Y(0) + 20}" text-anchor="middle">${i}</text>${i ? `<text x="${X(0) - 10}" y="${Y(i) + 5}" text-anchor="end">${i}</text>` : ''}`).join('');
  const $ = setup(root, `<div class="xy"><svg class="plane" id="svg" viewBox="0 0 ${SIZE} ${SIZE + 14}" tabindex="0" role="application" aria-label="${tr`拖动 b 点，也可以用方向键`}"><g class="grid">${grid}</g><g id="tri"></g></svg><div class="twos" id="twos"></div></div><p class="ask small" id="code" aria-live="polite"></p><p class="note tall" id="note"></p>`);
  let b = [4, 5], drag = false;
  const paint = () => {
    const [dx, dy] = [b[0] - A[0], b[1] - A[1]].map(Math.abs), d = Math.hypot(dx, dy);
    const dot = ([x, y], name, up) => `<circle cx="${X(x)}" cy="${Y(y)}" r="9" class="${name}"/><text class="nm" x="${X(x) + (x > 8 ? -20 : 14)}" y="${Y(y) + (up ? -12 : 24)}">${name}</text>`;
    $('tri').innerHTML = `<path class="hx" d="M${X(A[0])} ${Y(A[1])}H${X(b[0])}"/><path class="hy" d="M${X(b[0])} ${Y(A[1])}V${Y(b[1])}"/><path class="hd" d="M${X(A[0])} ${Y(A[1])}L${X(b[0])} ${Y(b[1])}"/>${dot(A, 'a', b[1] < A[1])}${dot(b, 'b', b[1] >= A[1])}`;
    $('twos').innerHTML = [['a', A], ['b', b]].map(([n, v]) => `<div><code>${n}</code><div class="four">${v.map(px).join('')}</div></div>`).join('');
    $('code').innerHTML = `√(<i class="gd">${dx}²</i> + <i>${dy}²</i>) ${Number.isInteger(d) ? '=' : '≈'} <b>${tidy(d)}</b>`;
    $('note').textContent = d ? tr`第 0 格差 ${dx}，第 1 格差 ${dy}，斜边就是两个点的距离。` : tr`两张图一模一样，两个点叠在一起，距离是 0。`;
  };
  const move = (e) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform($('svg').getScreenCTM().inverse()), fit = (n) => Math.min(9, Math.max(0, Math.round(n)));
    b = [fit((p.x - L) / U), fit(9 - (p.y - 14) / U)];
    paint();
  };
  $('svg').addEventListener('pointerdown', (e) => { drag = true; $('svg').setPointerCapture(e.pointerId); move(e); });
  $('svg').addEventListener('pointermove', (e) => { if (drag) move(e); });
  ['pointerup', 'pointercancel'].forEach((t) => $('svg').addEventListener(t, () => { drag = false; }));
  $('svg').addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!d) return;
    e.preventDefault();
    b = b.map((n, i) => Math.min(9, Math.max(0, n + d[i])));
    paint();
  });
  paint();
}

// ---------- 一张和三张一起比 ----------
function all(root) {
  const diff = KNOWN4.map((row) => minus(row, NEW)), sq = diff.map(square), sums = sq.map(sum), d = distances(KNOWN4, NEW), best = argmin(d);
  // 每一步：代码（i 是这一步新加的）、结果的 shape、书柜里装什么、右边那一排
  const STEPS = [
    ['X', 'X (3, 4)', KNOWN4, null, tr`X 有 3 层，一层是一张认识的图。x 是新来的那张。`, tr`减`],
    ['X <i>- x</i>', '(3, 4)', diff, null, tr`x 只有一排，自己往下铺，每一层都减它。`, tr`平方`],
    ['(X - x) <i>** 2</i>', '(3, 4)', sq, null, tr`每一格各算各的，负号没了。`, tr`每层加起来`],
    ['((X - x) ** 2)<i>.sum(axis=1)</i>', '(3,)', sq, sums, tr`4 格压没了，每张图只剩一个数。`, tr`开方`],
    ['<i>np.sqrt(</i>((X - x) ** 2).sum(axis=1)<i>)</i>', '(3,)', sq, d, tr`三个距离，一次全算出来了。`, tr`谁最小`],
    ['d<i>.argmin()</i>', '0', sq, d, tr`把那三个距离叫 d。argmin 说的是最小的在第几个，不是最小的那个数。第 0 张最近。`, tr`重来`]
  ];
  const $ = setup(root, '<button class="act" id="go" type="button"></button><p class="ask small two" id="code"></p><p class="fade" id="shape"></p><div class="many" id="out"></div><p class="note tall" id="note" aria-live="polite"></p>', 'calc');
  let k = 0;
  const paint = () => {
    const [code, shape, rows, col, say, go] = STEPS[k];
    $('go').textContent = go;
    $('go').classList.toggle('again', k === 5);
    $('code').innerHTML = code;
    $('shape').textContent = k ? tr`得到 ${shape}` : tr`${shape}，${'x (4,)'}`;
    $('out').innerHTML = `<div class="r"><code>x</code><div class="four ${k > 1 ? 'dimmed' : ''}">${NEW.map(px).join('')}</div></div><hr>${rows.map((row, r) => `<div class="r ${k === 5 && r === best ? 'near' : ''}"><code>${r}</code><div class="four ${col ? 'dimmed' : ''}">${row.map(k ? num('') : px).join('')}</div>${col ? num(`end ${k < 5 || r === best ? 'hit' : ''}`)(col[r]) : ''}</div>`).join('')}`;
    $('note').textContent = say;
  };
  $('go').addEventListener('click', () => { k = (k + 1) % 6; paint(); });
  paint();
}

// ---------- 考考我：哪一张离它最近 ----------
function quiz(root) {
  const $ = setup(root, `<div class="many" id="out"></div><p class="note tall" id="note" aria-live="polite"></p><button class="btn" id="next" type="button">${tr`换一题`}</button>`, 'calc');
  let q = 0;
  const ask = () => {
    const { x, X } = QUIZ[q], sums = X.map((row) => sum(square(minus(row, x)))), best = argmin(sums);
    $('out').innerHTML = `<div class="r"><code>x</code><div class="four">${x.map(px).join('')}</div></div><hr>`;
    const rows = X.map((row, r) => make('r pickme', `<code>${r}</code><div class="four">${row.map(px).join('')}</div><span class="end"></span>`, () => {
      const right = r === best;
      rows.forEach((el, i) => {
        el.classList.toggle('right', i === best);
        el.classList.toggle('wrong', i === r && !right);
        el.querySelector('.end').innerHTML = `√${sums[i]}`;
        el.disabled = true;
      });
      const parts = square(minus(X[best], x)).join(' + ');
      $('note').className = `note tall ${right ? 'good' : 'bad'}`;
      $('note').textContent = tr`${right ? tr`对！` : tr`不是它。`}第 ${best} 张差得最少：${parts} = ${sums[best]}。` + (q ? '' : ` ${tr`每格都差一点，反而比只有一格差很多要近，因为平方会把大的差放得特别大。`}`);
    }, tr`第 ${r} 张：${row.join(tr`，`)}`));
    $('out').append(...rows);
    $('note').className = 'note tall';
    $('note').textContent = tr`哪一张离 x 最近？点它。`;
  };
  $('next').addEventListener('click', () => { q = another(QUIZ.length, q); ask(); });
  ask();
}

export const mounts = { draw, cancel, pair, plane, all, quiz };
