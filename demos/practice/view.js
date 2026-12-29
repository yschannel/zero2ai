// 1.7 和 2.8 动手练习：自己写代码，在浏览器里用真的 NumPy 跑测试。在页面里写 <Demo name="practice/workshop" />、<Demo name="practice/losses" />。
import { book, esc, make, setup } from '../shelf/dom.js';
import { formatShape } from '../axis/math.js';
import { TASKS, TASKS2, TASKS3, TASKS4, TASKS5, bundle, passed, restore, solution, starter, why } from './math.js';
import { localLink, tr } from '../i18n/index.js';

let digits = 1; // 小数留几位，每套题自己定
const num = (v) => (typeof v === 'number' ? String(+v.toFixed(digits)).replace('-', '−') : v === true ? 'True' : v === false ? 'False' : esc(v));
const shapeText = (r) => (r.shape.length ? formatShape(r.shape) : tr`一个数`);
/** 一个结果画成什么样：一个数、一排数、一张表 */
const picture = (v, cls) => (v?.py ? `<pre class="fn">${esc(v.py)}</pre>` : !Array.isArray(v) ? `<div class="plain"><span class="${cls}">${num(v)}</span></div>`
  : !Array.isArray(v[0]) ? `<div class="plain">${v.map((n) => `<span class="${cls}">${num(n)}</span>`).join('')}</div>`
    : Array.isArray(v[0][0]) ? v.map((t) => picture(t, cls)).join('') : book(v, () => cls, num));
const shapeOf = (v) => (v?.py ? tr`一个函数` : !Array.isArray(v) ? tr`一个数` : formatShape(Array.isArray(v[0]) ? [v.length, v[0].length] : [v.length]));
const code = (v) => esc(v?.py ?? JSON.stringify(v).replaceAll(',', ', '));
/** 两套题。句子写成函数，等显示时才翻译 */
const SETS = {
  basic: { tasks: TASKS, key: 'zero2ai:practice', digits: 1, keys: ['(', ')', '[', ']', ':', ',', '.', '=', '>', '%', '-', 'axis='], copy: () => tr`复制我写的六个函数`, all: () => tr`六个都是你自己写出来的！` },
  loss: { tasks: TASKS2, key: 'zero2ai:practice2', digits: 3, keys: ['(', ')', '=', ',', '.', ':', '-', '*', '/', '_', 'np.', 'axis='], copy: () => tr`复制我写的四个函数`, all: () => tr`四个都是你自己写出来的！` },
  gradient: { tasks: TASKS3, key: 'zero2ai:practice3', digits: 3, keys: ['(', ')', '[', ']', '=', '.', '-', '+', '*', '/', '@', '.T', 'np.'], copy: () => tr`复制我写的五个函数`, all: () => tr`五个都是你自己写出来的！` },
  likelihood: { tasks: TASKS4, key: 'zero2ai:practice4', digits: 3, keys: ['(', ')', '[', ']', '=', ',', '.', '-', '+', '*', '/', 'np.'], copy: () => tr`复制我写的四个函数`, all: () => tr`四个都是你自己写出来的！` },
  training: { tasks: TASKS5, key: 'zero2ai:practice5', digits: 3, keys: ['(', ')', '=', ',', '.', '-', '*', '/', '@', '.T', 'np.', 'axis='], copy: () => tr`复制我写的四个函数`, all: () => tr`四个都是你自己写出来的！` }
};
const LIMIT = 8000; // 一次最多跑 8 秒

// ---------- 后台的 Python：第一次用到才下载。读者翻去别的页再回来，还是同一个，不用重新等 ----------
function python() {
  let worker = null, state = 'off', wait = null, onState = () => {}, far = 0;
  const set = (s, k = 0) => { state = s; far = k; onState(s, k); };
  const stop = (s) => { worker?.terminate(); worker = null; clearTimeout(wait?.timer); wait = null; set(s); };
  const clock = () => { if (wait && state === 'ready') wait.timer = setTimeout(() => { const { done } = wait; stop('off'); done({ slow: true }); }, LIMIT); };
  function start() {
    if (worker) return;
    try { worker = new Worker(new URL(`${import.meta.env.BASE_URL}py/worker.mjs`, document.baseURI), { type: 'module' }); } catch { set('failed'); return; }
    set('loading', 0);
    worker.onerror = () => stop('failed');
    worker.onmessage = ({ data }) => {
      if (data.failed) stop('failed');
      else if (data.ready) { set('ready'); clock(); } else if (data.result) {
        clearTimeout(wait?.timer);
        const done = wait?.done;
        wait = null;
        done?.(data.result);
      } else if (state === 'loading') set('loading', data.progress);
    };
  }
  return {
    start,
    get state() { return state; },
    run(task, code, other, done) {
      start();
      if (!worker) return;
      wait = { done };
      worker.postMessage({ code, name: task.name, tests: task.tests, loop: task.loop, against: task.against, other });
      clock();
    },
    /** 换一个界面来听消息；没有界面时传空，正在跑的结果就不要了 */
    listen(f) { onState = f ?? (() => {}); if (wait) wait.done = () => {}; onState(state, far); }
  };
}
let shared = null;

// 写过的代码记在读者自己的浏览器里，刷新不会丢
const load = (key) => { try { return JSON.parse(localStorage.getItem(key)) ?? {}; } catch { return {}; } };
const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了就算了 */ } };

function workshop(root, set) {
  const { tasks: TASKS, key: KEY, keys: KEYS } = set;
  digits = set.digits;
  const $ = setup(root, `<div class="pips" id="pips"></div>
    <p class="todo" id="ask"></p>
    <div class="io" id="io"></div>
    <textarea class="editor" id="code" rows="3" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea>
    <div class="keys" id="keys"></div>
    <div class="acts"><button class="act" id="go" type="button">${tr`运行`}</button><button class="btn" id="hint" type="button"></button><button class="btn" id="reset" type="button"></button></div>
    <div class="tip" id="tip" aria-live="polite"></div>
    <p class="note" id="state" aria-live="polite"></p>
    <div class="tests" id="tests" aria-live="polite"></div>
    <p class="note" id="note" aria-live="polite"></p>
    <div class="acts"><button class="act" id="next" type="button">${tr`下一个`}</button><button class="btn" id="copy" type="button">${set.copy()}</button></div>`, 'workshop', `digits${set.digits}`);
  const old = load(KEY), box = $('code');
  const codes = TASKS.map((t) => restore(t, old[t.name]?.code)), won = TASKS.map((t) => Boolean(old[t.name]?.won));
  const tips = TASKS.map(() => 0), results = TASKS.map(() => null), before = TASKS.map(() => ''); // before：重置前写的，能拿回来
  let q = Math.max(0, TASKS.findIndex((t) => t.name === old.at)), busy = false;
  if (!old.at) q = Math.max(0, won.indexOf(false));
  const keep = () => save(KEY, { ...Object.fromEntries(TASKS.map((t, i) => [t.name, { code: codes[i], won: won[i] }])), at: TASKS[q].name });

  const py = (shared ??= python());
  const heard = (s, k) => {
    if (s === 'failed') busy = false;
    $('state').textContent = s === 'loading' ? (k < 1 ? tr`正在请 Python 过来…… ${Math.round(k * 100)}%` : tr`Python 到了，正在热身……`) : s === 'failed' ? tr`Python 没请过来，可能是网络断了。再点一次“运行”试试。` : '';
    $('state').className = `note ${s === 'failed' ? 'bad' : ''}`;
    buttons();
  };

  const pips = TASKS.map((t, i) => make('pip', '', () => { q = i; keep(); draw(); }));
  $('pips').append(...pips);
  const type = (text) => {
    box.focus();
    if (document.execCommand?.('insertText', false, text)) return; // 像手打的一样插进去，Ctrl+Z 才退得回来
    box.setRangeText(text, box.selectionStart, box.selectionEnd, 'end');
    box.dispatchEvent(new Event('input'));
  };
  $('keys').append(...KEYS.map((k) => {
    const b = make('key', esc(k), () => type(k));
    b.addEventListener('pointerdown', (e) => e.preventDefault()); // 别让输入框失去焦点，手机键盘才不会收起来
    return b;
  }));

  const fit = () => { box.style.height = 'auto'; box.style.height = `${box.scrollHeight + 2}px`; }; // 写多少行就多高
  function buttons() {
    $('go').disabled = busy;
    $('go').textContent = busy ? tr`在跑了……` : tr`运行`;
    $('hint').hidden = tips[q] > 1;
    $('hint').textContent = tips[q] ? tr`看答案` : tr`给点提示`;
    const clean = codes[q] === starter(TASKS[q]);
    $('reset').hidden = clean && !before[q];
    $('reset').textContent = clean ? tr`撤销重置` : tr`重置代码`;
  }
  const url = (link) => new URL(import.meta.env.BASE_URL + localLink(link).slice(1), document.baseURI).href;
  function show() {
    const t = TASKS[q], r = results[q], ok = r && passed(r);
    const said = (e) => `<span class="errline">${esc(e.error)}${e.line ? tr`（第 ${e.line} 行）` : ''}</span>`;
    const got = (x) => (x.error ? said(x) : x.none ? '<span class="errline">None</span>' : x.method || x.text ? `<span class="errline">${esc(x.method || x.text)}</span>` : `${x.value == null ? '' : picture(x.value, 'mine')}<small>${shapeText(x)}</small>`);
    $('tests').innerHTML = !r || r.slow ? '' : r.error ? `<p>${said(r)}</p>` : (r.tests ?? []).map((x, i) => {
      const { say, inputs, want = x.want } = t.tests[i], given = x.input ? `<code>o = ${code(x.input)}</code>` : i && inputs ? inputs.map((v, k) => `<code>${inputs.length > 1 ? `${t.args[k]} = ` : ''}${code(v)}</code>`).join(' ') : '';
      return `<div class="test ${x.ok ? 'ok' : 'no'}"><p><b>${x.ok ? '✓' : '✗'}</b> ${tr(say)}${given ? `&emsp;${given}` : ''}</p>${x.ok ? '' : !want ? `<p>${got(x)}</p>` : `<dl><dt>${tr`你的`}</dt><dd>${got(x)}</dd><dt>${tr`应该是`}</dt><dd>${picture(want.value, 'hit')}<small>${shapeText(want)}</small></dd></dl>`}</div>`;
    }).join('') + (r.printed ? `<div class="test"><p>${tr`你 print 的`}</p><pre class="fn">${esc(r.printed)}</pre></div>` : '');
    $('note').className = `note ${ok ? 'good' : 'bad'}`;
    $('note').textContent = !r ? '' : r.slow ? tr`跑了 8 秒还没完，我把它停了。是不是写了个停不下来的循环？` : !ok ? why(t, r) : won.every(Boolean) ? set.all() : tr`测试都过了！`;
    $('next').hidden = !ok || won.every(Boolean);
    $('copy').hidden = !won.every(Boolean);
    $('copy').textContent = set.copy();
  }
  function tip() {
    $('tip').innerHTML = tips[q] ? `<p>${esc(tr(TASKS[q].hint))} <a href="${url(TASKS[q].see.link)}">${tr`回 ${TASKS[q].see.tag} 看看`}</a></p>${tips[q] > 1 ? `<pre class="fn">${esc(solution(TASKS[q]))}</pre><p>${tr`看懂以后，自己敲一遍。写法不止这一种，能过就行。`}</p>` : ''}` : '';
  }
  function marks() {
    pips.forEach((b, i) => {
      b.textContent = won[i] ? '✓' : i + 1;
      b.className = `pip ${won[i] ? 'won' : ''}`;
      b.setAttribute('aria-pressed', String(i === q));
      b.setAttribute('aria-label', tr`第 ${i + 1} 个：${tr(TASKS[i].ask)}${won[i] ? tr`，已通过` : ''}`);
    });
  }
  function draw() {
    const t = TASKS[q], { inputs, want } = t.tests[0];
    marks();
    $('ask').textContent = tr(t.ask);
    $('io').innerHTML = `${inputs.map((v, k) => `<figure><figcaption>${tr`给你 ${t.args[k]}`} <b>${shapeOf(v)}</b></figcaption>${picture(v, '')}</figure>`).join('')}<figure><figcaption>${tr`要得到`} <b>${shapeText(want)}</b></figcaption>${picture(want.value, 'hit')}</figure>`;
    if (!codes[q].trim()) codes[q] = starter(t);
    box.value = codes[q];
    box.setAttribute('aria-label', tr`写 ${t.name} 的代码`);
    box.setSelectionRange(box.value.length, box.value.length);
    fit();
    tip();
    show();
    buttons();
  }

  box.addEventListener('focus', () => { if (py.state === 'off') py.start(); });
  box.addEventListener('input', () => { codes[q] = box.value; fit(); keep(); buttons(); });
  box.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.isComposing) return;
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) { $('go').click(); return; }
    const line = box.value.slice(0, box.selectionStart).split('\n').at(-1); // 换行时跟着上一行缩进
    type(`\n${line.match(/^ */)[0]}${line.trimEnd().endsWith(':') ? '    ' : ''}`);
  });
  $('go').addEventListener('click', () => {
    const at = q;
    busy = true;
    results[at] = null;
    show();
    buttons();
    // 要对照的那一题，自己写的过了就用自己的，没过先用答案的
    const rival = TASKS.findIndex((t) => t.name === TASKS[at].against);
    py.run(TASKS[at], codes[at], rival < 0 ? '' : won[rival] ? codes[rival] : solution(TASKS[rival]), (r) => {
      busy = false;
      results[at] = r;
      if (passed(r)) won[at] = true;
      keep();
      marks();
      if (at === q) show();
      buttons();
    });
  });
  $('hint').addEventListener('click', () => { tips[q]++; tip(); buttons(); });
  $('reset').addEventListener('click', () => {
    const first = starter(TASKS[q]), back = codes[q] === first ? before[q] : first;
    before[q] = back === first && codes[q].trim() ? codes[q] : '';
    box.focus();
    box.select();
    type(back);
  });
  $('next').addEventListener('click', () => {
    const after = won.findIndex((w, i) => !w && i > q);
    q = after < 0 ? won.indexOf(false) : after;
    keep();
    draw();
  });
  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(bundle(codes)); $('copy').textContent = tr`复制好了`; } catch { $('copy').textContent = tr`这个浏览器不让复制`; }
  });
  draw();
  py.listen(heard);
  return () => py.listen(null);
}

export const mounts = { workshop: (root) => workshop(root, SETS.basic), losses: (root) => workshop(root, SETS.loss), gradient: (root) => workshop(root, SETS.gradient), likelihood: (root) => workshop(root, SETS.likelihood), training: (root) => workshop(root, SETS.training) };
