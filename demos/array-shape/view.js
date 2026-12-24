// 1.1 数组和 shape 的 demo。在页面里写 <Demo name="array-shape/split" />。
import { NUMS, SHAPE, holder, layout } from './math.js';
import { linspace01, pickIndex } from '../shelf/math.js';
import { make, setup, stepper, stepperHtml } from '../shelf/dom.js';
import { tr } from '../i18n/index.js';

// ---------- 能点的书柜：从没分过的整个柜子开始，分一次，多一维 ----------
const SAY = ['现在整个书柜只装一个数。', '切成 2 层，每层装一个数。', '每层再切成 3 格，每格装一个数。', '每格再切成 4 小格，拉成一排。这样一来，每一层自己就成了一个 (3, 4) 的小书柜。'];
function split(root) {
  const $ = setup(root, `
    <div class="top"><div class="shape" id="shape"></div><span class="dim" id="dims" aria-live="polite"></span></div>
    <div class="top"><button class="act" id="split" type="button"></button><span class="dim">${tr`点 shape 里的数，看它说的是哪一部分`}</span></div>
    <div class="stage" id="stage">${[...NUMS].map((n) => `<b>${n}</b>`).join('')}</div>
    <p class="note tall" id="note" aria-live="polite"></p>`);
  const cells = [...$('stage').querySelectorAll('b')];
  const rect = (r) => ({ left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` });
  let d = 0, on = -1, width = 0;

  function place() {
    const { at, height, size, frames, groups } = layout(d, width);
    cells.forEach((el, i) => Object.assign(el.style, rect(at[i]), { fontSize: `${size}px`, opacity: holder(i, d) === i ? 1 : 0 }));
    $('stage').style.height = `${height}px`;
    $('stage').querySelectorAll('i').forEach((el) => el.remove());
    const add = (cls, r, where) => { const el = document.createElement('i'); el.className = cls; Object.assign(el.style, rect(r)); $('stage').insertAdjacentElement(where, el); };
    frames.slice().reverse().forEach((f) => add(`frame2 ${f.small ? 'small' : ''}`, f, 'afterbegin'));
    (groups[on] ?? []).forEach((r) => add('pick', r, 'beforeend'));
  }
  function render() {
    if (width) place();
    $('dims').textContent = d ? tr`分了 ${d} 次，${d} 维` : tr`还没分，0 维`;
    $('note').textContent = tr(SAY[d]);
    $('split').textContent = [tr`分一次`, tr`再分一次`, tr`再分一次`, tr`重来`][d];
    $('split').classList.toggle('again', d === 3);
    $('shape').replaceChildren('(', ...SHAPE.slice(0, d).flatMap((n, i) => {
      const b = make('', n, () => {
        on = on === i ? -1 : i;
        render();
        $('shape').querySelectorAll('button')[i].focus();
      }, tr`${[tr`有几层`, tr`每层几格`, tr`每格几小格`][i]}：${n}`);
      b.setAttribute('aria-pressed', String(on === i));
      return i ? [',', b] : [b];
    }), d === 1 ? ',)' : ')');
  }
  $('split').addEventListener('click', () => { d = (d + 1) % (SHAPE.length + 1); on = -1; render(); });
  render();
  const resize = new ResizeObserver(() => { const w = $('stage').clientWidth; if (w && w !== width) { width = w; place(); } });
  resize.observe($('stage'));
  return () => resize.disconnect();
}

// ---------- shape 里每个数管哪一次分 ----------
function dims(root) {
  setup(root, [[tr`第一次分`, tr`切成 2 层`], [tr`第二次分`, tr`每层切成 3 格`], [tr`第三次分`, tr`每格切成 4 小格，拉成一排`]]
    .map(([when, what], i) => `<div><span class="src">(${SHAPE.map((n, k) => k === i ? `<b>${n}</b>` : n).join(', ')})</span><span><small>${when}</small>${what}</span><b>${tr`长度 ${SHAPE[i]}`}</b></div>`).join(''), 'dims');
}

// ---------- np.array：一对里层方括号就是一层 ----------
function array(root) {
  const row = (cls, code, nums) => `<button type="button" aria-pressed="false"><span class="src">${code}</span><span class="level ${cls}">${nums.map((n) => `<span class="cell">${n}</span>`).join('')}</span></button>`;
  setup(root, `
    <p class="src dim">import numpy as np</p>
    <div class="pair">
      <span class="src end">np.array([</span><span></span>
      ${row('first', '[7, 3, 4],', [7, 3, 4])}${row('last', '[3, 9, 8]', [3, 9, 8])}
      <span class="src end">])</span><span class="src end dim">${tr`shape 是`} <i>(2, 3)</i></span>
    </div>`);
  const rows = [...root.querySelectorAll('.pair button')];
  rows.forEach((b) => b.addEventListener('click', () => {
    const v = b.getAttribute('aria-pressed') !== 'true';
    rows.forEach((x) => x.setAttribute('aria-pressed', String(v && x === b)));
  }));
}

// ---------- zeros、ones、empty ----------
function fill(root) {
  setup(root, [['zeros', '0.', tr`全是 0`], ['ones', '1.', tr`全是 1`], ['empty', '?', tr`只占位置，里面是没清理的旧数，填了再用`]]
    .map(([f, v, say]) => `<div class="${v === '?' ? 'none' : ''}"><div class="mini">${`<span class="cell">${v}</span>`.repeat(6)}</div><div class="cap"><span class="src">np.${f}(<i>(2, 3)</i>)</span><span class="dim">${say}</span></div></div>`).join(''), 'trio');
}

// ---------- arange 和 linspace：两条对齐的数轴 ----------
function line(root) {
  const $ = setup(root, `
    <div class="line"><div class="step src">np.arange(2, 10, ${stepperHtml('ar', tr`步长`)})</div><div class="rule" id="arR"></div><p class="got" id="arG" aria-live="polite"></p></div>
    <div class="line"><div class="step src">np.linspace(0, 1, ${stepperHtml('li', tr`个数`)})</div><div class="rule flat" id="liR"></div><p class="got" id="liG" aria-live="polite"></p></div>`);
  // 两条数轴的两端都画在 10% 和 90% 的位置，上下能直接对比
  const rule = (el, dots, hops) => {
    el.innerHTML = `<svg viewBox="0 0 100 58" preserveAspectRatio="none" aria-hidden="true">${hops.map(([a, b, miss]) => `<path class="${miss ? 'miss' : ''}" d="M${a} 48Q${(a + b) / 2} ${48 - Math.min(80, 20 + (b - a) * 1.6)} ${b} 48"/>`).join('')}</svg>`
      + dots.map(([x, text, out]) => `<i class="dot ${out ? 'out' : ''}" style="left:${x}%"></i><span class="tag ${out ? 'out' : ''}" style="left:${x}%">${text}</span>`).join('');
  };
  stepper($, 'ar', 2, 1, 5, (step) => {
    const at = (v) => v * 10 - 10, got = pickIndex(2, 10, step);
    const hops = got.slice(1).map((v) => [at(v - step), at(v)]);
    if (got.at(-1) + step === 10) hops.push([at(10 - step), 90, true]);
    rule($('arR'), [...got.map((v) => [at(v), v]), [90, tr`10 不要`, true]], hops);
    $('arG').textContent = `[${got.join(' ')}]`;
  });
  stepper($, 'li', 5, 2, 6, (n) => {
    rule($('liR'), linspace01(n).map((v) => [10 + v * 80, +v.toFixed(2)]), []);
    $('liG').textContent = tr`${n} 个数，间隔一样`;
  });
}

export const mounts = { split, dims, array, fill, line };
