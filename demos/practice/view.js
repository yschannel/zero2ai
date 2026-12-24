// 1.7 动手练习：拼代码，跑测试。在页面里写 <Demo name="practice/workshop" />。
import { book, esc, make, setup } from '../shelf/dom.js';
import { formatShape } from '../axis/math.js';
import { TASKS, fill, hint, inputOf, passed, run, source, wanted } from './math.js';

const num = (v) => (typeof v === 'number' ? String(+v.toFixed(1)).replace('-', '−') : v ? 'True' : 'False');
const shapeText = (r) => (r.shape.length ? formatShape(r.shape) : '一个数');
/** 一个结果画成什么样：一个数、一排数、一张表 */
const picture = (value, cls) => (!Array.isArray(value) ? `<div class="plain"><span class="${cls}">${num(value)}</span></div>`
  : !Array.isArray(value[0]) ? `<div class="plain">${value.map((v) => `<span class="${cls}">${num(v)}</span>`).join('')}</div>`
    : Array.isArray(value[0][0]) ? picture(value[0], cls) : book(value, () => cls, num));
const shapeOf = (v) => (Array.isArray(v[0]) ? [v.length, v[0].length] : [v.length]);

function workshop(root) {
  const $ = setup(root, `<div class="pips" id="pips"></div>
    <p class="todo" id="ask"></p>
    <div class="io" id="io"></div>
    <pre class="fn" id="code" aria-live="polite"></pre>
    <div id="blanks"></div>
    <button class="act" id="go" type="button"></button>
    <div class="tests" id="tests" aria-live="polite"></div>
    <p class="note" id="note" aria-live="polite"></p>
    <button class="act" id="next" type="button" hidden></button>`);
  const picks = TASKS.map((t) => t.blanks.map(() => null)), tested = TASKS.map(() => false);
  const won = TASKS.map(() => false);
  let q = 0;

  const pips = TASKS.map((t, i) => make('pip', '', () => { q = i; draw(); }));
  $('pips').append(...pips);

  function result() {
    const t = TASKS[q], got = run(t, picks[q]), want = wanted(t);
    $('tests').innerHTML = got.map((r, i) => {
      const input = inputOf(t.tests[i]);
      return `<div class="test ${r.ok ? 'ok' : 'no'}"><p><b>${r.ok ? '✓' : '✗'}</b> ${t.tests[i].say}${i ? `　<code>${esc(JSON.stringify(input).replaceAll(',', ', '))}</code>` : ''}</p>${r.ok ? ''
        : `<dl><dt>你的</dt><dd>${r.error ? `<span class="errline">${esc(r.error)}</span>` : r.method ? '<span class="errline">&lt;built-in method sum …&gt;</span>' : `${picture(r.value, 'mine')}<small>${shapeText(r)}</small>`}</dd><dt>应该是</dt><dd>${picture(want[i].value, 'hit')}<small>${shapeText(want[i])}</small></dd></dl>`}</div>`;
    }).join('');
    const ok = passed(t, picks[q]);
    $('note').className = `note ${ok ? 'good' : 'bad'}`;
    $('note').textContent = ok ? (won.every(Boolean) ? '六个都通过了！' : '两道测试都过了！') : hint(t, picks[q]);
    const left = won.findIndex((w) => !w);
    $('next').hidden = !ok || left < 0;
    const after = won.findIndex((w, i) => !w && i > q);
    $('next').textContent = '下一个';
    $('next').onclick = () => { q = after < 0 ? left : after; draw(); };
  }
  function draw() {
    const t = TASKS[q], mine = picks[q], input = inputOf(t.tests[0]), want = wanted(t)[0], ready = mine.every((p) => p != null);
    pips.forEach((b, i) => {
      b.textContent = won[i] ? '✓' : i + 1;
      b.className = `pip ${won[i] ? 'won' : ''}`;
      b.setAttribute('aria-pressed', String(i === q));
      b.setAttribute('aria-label', `第 ${i + 1} 个：${TASKS[i].ask}${won[i] ? '，已通过' : ''}`);
    });
    $('ask').textContent = t.ask;
    $('io').innerHTML = `<figure><figcaption>给你 ${t.arg} <b>${formatShape(shapeOf(input))}</b></figcaption>${picture(input, '')}</figure><figure><figcaption>要得到 <b>${shapeText(want)}</b></figcaption>${picture(want.value, 'hit')}</figure>`;
    $('code').innerHTML = `def ${t.name}(${t.arg}):\n    return <i>${esc(fill(t, mine))}</i>`;
    $('blanks').replaceChildren(...t.blanks.map((b, k) => {
      const row = document.createElement('div');
      row.className = 'blank';
      row.innerHTML = `<span class="dim">${b.ask}</span>`;
      row.append(...b.options.map((o, i) => {
        const el = make('btn code', esc(o.replace(/^, /, '')) || '不写', () => {
          mine[k] = i;
          tested[q] = false;
          draw();
          $('blanks').children[k].querySelectorAll('button')[i].focus();
        });
        el.setAttribute('aria-pressed', String(mine[k] === i));
        return el;
      }));
      return row;
    }));
    $('go').textContent = ready ? '跑测试' : '先把空填满';
    $('go').disabled = !ready;
    $('go').hidden = tested[q];
    $('tests').innerHTML = '';
    $('note').textContent = '';
    $('next').hidden = true;
    if (tested[q]) result();
  }
  $('go').addEventListener('click', () => {
    tested[q] = true;
    if (passed(TASKS[q], picks[q])) won[q] = true;
    draw();
  });
  draw();
}

// ---------- 六个函数的完整代码 ----------
function takeaway(root) {
  const $ = setup(root, `<details><summary>展开看六个函数的完整代码</summary><pre class="fn all">${esc(source())}</pre><button class="btn" id="copy" type="button">复制</button></details>`);
  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(source()); $('copy').textContent = '复制好了'; } catch {
      getSelection().selectAllChildren(root.querySelector('pre'));
      $('copy').textContent = '已选中，请手动复制';
    }
  });
}

export const mounts = { workshop, takeaway };
