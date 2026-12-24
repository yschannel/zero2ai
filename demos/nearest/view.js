// 2.1 欧氏距离的 demo。在页面里写 <Demo name="nearest/draw" />。
import { another, make, setup } from '../shelf/dom.js';
import { cellColor, svg } from '../pixel/math.js';
import { FLAT_FRUITS, FRUITS, H, KNOWN4, NEW, QUIZ, SAMPLES, W, argmin, blank, distances, drawing, minus, square, stroke, sum } from './math.js';
import { tr } from '../i18n/index.js';

const neg = (n) => String(n).replace('-', '−');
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

export const mounts = { draw, all, quiz };
