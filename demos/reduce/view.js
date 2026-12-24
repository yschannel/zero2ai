// 1.5 沿着一个方向算的 demo。在页面里写 <Demo name="reduce/press" />。
import { another, book, make, setup } from '../shelf/dom.js';
import { M } from '../shelf/math.js';
import { formatShape } from '../axis/math.js';
import { flyTo, smooth } from '../flatten/math.js';
import { BANANA, digitColor } from '../pixel/math.js';
import { COUNT, QUIZ, axisCode, layout, reduce, shapeAfter } from './math.js';
import { tr } from '../i18n/index.js';

const press = (buttons, on) => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === on)));
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const COLOR = ['ly', 'gd']; // 紫色是往下，蓝色是往右，和前几页一致

// ---------- 开头：拍扁香蕉 ----------
function squash(root) {
  const R = BANANA.length, C = BANANA[0].length, EXTRA = 5, SUMS = [reduce(BANANA, 0), reduce(BANANA, 1)];
  const SAY = [tr`往下压，每一列合成一个数，剩下 ${C} 个。格子越亮的列，柱子越长。`, tr`往右压，每一层合成一个数，剩下 ${R} 个。香蕉底下那几层最亮，柱子最长。`];
  const $ = setup(root, '<div class="tabs" id="tabs"></div><canvas class="squash" id="pic" role="img"></canvas><p class="note tall" id="note" aria-live="polite"></p>', 'pixel');
  const canvas = $('pic'), g = canvas.getContext('2d');
  let axis = 0, k = 0, raf = 0;
  const draw = () => {
    const width = canvas.clientWidth;
    if (!width) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), u = width / (C + EXTRA), css = getComputedStyle(root);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(u * (R + EXTRA) * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `700 ${u * 0.95}px ${css.getPropertyValue('--mono') || 'monospace'}`;
    BANANA.forEach((row, r) => row.forEach((n, c) => {
      const p = flyTo(r, c, [R, C], axis, k);
      g.fillStyle = digitColor(n);
      // 飞走以后原位留个淡影，看得出这些数是从哪来的
      if (k > 0) { g.globalAlpha = (n ? 0.35 : 0.12) * Math.min(1, k * 3); g.fillText(n, (c + 0.5) * u, (r + 0.5) * u); }
      if (p.done < 1) { g.globalAlpha = (1 - p.done) * (n ? 1 : 0.5); g.fillText(n, (p.c + 0.5) * u, (p.r + 0.5) * u); }
    }));
    const show = smooth(0.45, 1, k), max = Math.max(...SUMS[axis]);
    g.globalAlpha = show;
    g.fillStyle = '#F0C843';
    if (show) SUMS[axis].forEach((n, i) => {
      const len = n ? u * (0.35 + 4 * (n / max) * show) : 0;
      if (axis === 0) g.fillRect(i * u + 0.5, (R + 0.4) * u, u - 1, len);
      else g.fillRect((C + 0.4) * u, i * u + 0.5, len, u - 1);
    });
    g.globalAlpha = 1;
  };
  const show = () => {
    canvas.setAttribute('aria-label', k === 1 ? SAY[axis] : tr`${R} 层 ${C} 格的数字，拼成一根香蕉`);
    $('note').textContent = k === 1 ? SAY[axis] : k ? tr`压……` : tr`选一个方向，把它拍扁。`;
  };
  const go = (i) => {
    cancelAnimationFrame(raf);
    axis = i;
    press(tabs, i);
    k = still() ? 1 : 0.001;
    show();
    if (k === 1) { draw(); return; }
    let t0 = 0;
    const step = (now) => {
      t0 ||= now;
      k = Math.min(1, Math.max(0.001, (now - t0) / 1500));
      draw();
      if (k < 1) raf = requestAnimationFrame(step); else show();
    };
    raf = requestAnimationFrame(step);
  };
  const tabs = [tr`往下压`, tr`往右压`].map((t, i) => make('btn', t, () => go(i)));
  $('tabs').append(...tabs);
  press(tabs, -1);
  show();
  const resize = new ResizeObserver(draw);
  resize.observe(canvas);
  return () => { cancelAnimationFrame(raf); resize.disconnect(); };
}

// ---------- 小书柜往哪边压 ----------
function press2(root) {
  const VIEWS = [
    { axis: 0, before: tr`往下压：每一列的 3 个数，合成一个。`, after: tr`3 层被压没了，shape 里的 3 也跟着没了。` },
    { axis: 1, before: tr`往右压：每一层的 4 个数，合成一个。`, after: tr`4 格被压没了，shape 里的 4 也跟着没了。` },
    { axis: null, before: tr`不写 axis：全部合成一个数。`, after: tr`两维都压没了，只剩一个数。` }
  ];
  const $ = setup(root, `<div class="codes" id="tabs"></div><p class="ask" id="code"></p><p class="fade" id="shape"></p>
    <button class="act" id="go" type="button"></button>
    <div class="stage" id="stage"></div><p class="note" id="note" aria-live="polite"></p>`);
  let v = 0, done = false, width = 0;
  const draw = () => {
    const { axis, before, after } = VIEWS[v], res = [reduce(M, axis)].flat(), gone = axis === null ? [0, 1] : [axis];
    $('code').innerHTML = `m.sum(${axis === null ? '' : `<i class="${COLOR[axis]}">axis=${axis}</i>`})`;
    $('shape').innerHTML = `(${[3, 4].map((n, i) => (done && gone.includes(i) ? `<s class="${COLOR[i]}">${n}</s>` : n)).join(', ')})${done ? ` → <b>${axis === null ? tr`一个数` : formatShape(shapeAfter([3, 4], gone))}</b>` : ''}`;
    $('note').textContent = done ? after : before;
    $('go').textContent = done ? tr`重来` : tr`压`;
    $('go').classList.toggle('again', done);
    if (!width) return;
    const { at, out, goal, frame, height } = layout(axis, width), flat = M.flat();
    const css = (r) => `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`;
    if (!done || !$('stage').querySelector('.fly')) {
      $('stage').style.height = `${height}px`;
      $('stage').innerHTML = `<i class="frame2" style="left:0px;top:0px;width:${frame.w}px;height:${frame.h}px"></i>${at.map((r, i) => `<b class="ghost" style="${css(r)}">${flat[i]}</b>`).join('')}${at.map((r, i) => `<b class="fly" style="${css(r)}">${flat[i]}</b>`).join('')}${out.map((r, i) => `<b class="sum" style="${css(r)}">${res[i]}</b>`).join('')}`;
    }
    $('stage').getBoundingClientRect(); // 先让浏览器记住起点，再移到终点
    $('stage').classList.toggle('done', done);
    [...$('stage').querySelectorAll('.fly')].forEach((el, i) => { const r = done ? goal(i) : at[i]; el.style.left = `${r.x}px`; el.style.top = `${r.y}px`; });
  };
  $('go').addEventListener('click', () => { done = !done; draw(); });
  const tabs = VIEWS.map(({ axis }, i) => make('btn', axis === null ? tr`不写 axis` : `axis=${axis}`, () => { v = i; done = false; press(tabs, i); draw(); }));
  $('tabs').append(...tabs);
  press(tabs, 0);
  draw();
  const resize = new ResizeObserver(() => { const w = $('stage').clientWidth; if (w && w !== width) { width = w; $('stage').innerHTML = ''; draw(); } });
  resize.observe($('stage'));
  return () => resize.disconnect();
}

// ---------- 三维：点掉哪个数，就是压掉哪一维 ----------
function strike(root) {
  const S = [2, 3, 4], $ = setup(root, '<div class="slots" id="slots"></div><p class="ask" id="code"></p><p class="note tall" id="note" aria-live="polite"></p>');
  const gone = new Set([1]);
  const draw = () => {
    const axes = [...gone].sort(), left = shapeAfter(S, axes);
    $('slots').replaceChildren('(', ...S.flatMap((n, i) => {
      const b = make(`slot ${gone.has(i) ? 'cut' : ''}`, n, () => { if (gone.has(i)) gone.delete(i); else gone.add(i); draw(); $('slots').querySelectorAll('button')[i].focus(); }, tr`第 ${i} 维，长度 ${n}`);
      b.setAttribute('aria-pressed', String(gone.has(i)));
      return i ? [',', b] : [b];
    }), ')');
    $('code').innerHTML = `<i>x.sum(${axes.length === 3 ? '' : axisCode(axes)})</i> → <b>${left.length ? formatShape(left) : tr`一个数`}</b>`;
    if (!axes.length) $('code').innerHTML = `<span class="dim">${tr`一个都没点，还是原来的 (2, 3, 4)`}</span>`;
    $('note').textContent = !axes.length ? tr`点一个数，把它压掉。`
      : axes.length === 3 ? tr`全压掉，就什么都不用写。`
        : axes.length === 2 ? tr`一次压掉两维，把两个编号写进括号里。`
          : axes[0] === 2 ? tr`压掉最后一维。也可以写成 axis=-1，和下标一样，从后往前数。` : tr`压掉第 ${axes[0]} 维，剩下的照抄。`;
  };
  draw();
}

// ---------- 不止能加 ----------
function kinds(root) {
  const VIEWS = [
    ['sum', 'm.sum(axis=1)', M, reduce(M, 1), tr`每一层加起来。`],
    ['mean', 'm.mean(axis=1)', M, reduce(M, 1, 'mean'), tr`每一层的平均值。`],
    ['max', 'm.max(axis=1)', M, reduce(M, 1, 'max'), tr`每一层最大的那个。`],
    [tr`数一数`, '(m &gt; 6).sum(axis=1)', COUNT, reduce(COUNT, 1), tr`先问每一格比不比 6 大。True 算 1，False 算 0，加起来就是有几个。`]
  ];
  const $ = setup(root, '<div class="codes" id="tabs"></div><p class="ask" id="code"></p><div class="side" id="out"></div><p class="note tall" id="note" aria-live="polite"></p>');
  const show = (i) => {
    const [, code, from, to, say] = VIEWS[i];
    press(tabs, i);
    $('code').innerHTML = `<i>${code}</i>`;
    $('out').innerHTML = `${book(from, (r, c, n) => (i === 3 ? (n ? 'inl' : 'f') : i === 2 && n === to[r] ? 'inl' : ''))}<div class="outcol">${to.map((n) => `<span>${n}</span>`).join('')}</div>`;
    $('note').textContent = say;
  };
  const tabs = VIEWS.map(([t], i) => make('btn', t, () => show(i)));
  $('tabs').append(...tabs);
  show(0);
}

// ---------- keepdims ----------
function keep(root) {
  const S = reduce(M, 1);
  const $ = setup(root, '<div class="codes" id="tabs"></div><p class="ask small" id="code"></p><p class="fade" id="shape"></p><div class="side" id="out"></div><p class="note tall" id="note" aria-live="polite"></p>');
  const show = (i) => {
    press(tabs, i);
    $('code').innerHTML = `m.sum(axis=1${i ? ', <i>keepdims=True</i>' : ''})`;
    $('shape').innerHTML = i ? '(3, <i>1</i>)' : '(3,)';
    $('out').innerHTML = i ? `${book(M)}${book(S.map((n) => [n]), () => 'hit')}` : `${book(M)}<div class="plain">${S.map((n) => `<span class="hit">${n}</span>`).join('')}</div>`;
    $('note').textContent = i ? tr`4 没有删掉，换成了 1。还是 3 层，每层的和正好挨着它自己那一层。` : tr`4 删掉了，剩下一排数。一排数没有方向，看不出哪个和对着哪一层。`;
  };
  const tabs = [tr`不加`, tr`加 keepdims`].map((t, i) => make('btn', t, () => show(i)));
  $('tabs').append(...tabs);
  show(0);
}

// ---------- 考考我：压完是什么 shape ----------
function quiz(root) {
  const $ = setup(root, `<p class="dim" id="from"></p><p class="ask small" id="code"></p><div class="guess" id="opts"></div><p class="note tall" id="note" aria-live="polite"></p><button class="btn" id="next" type="button">${tr`换一题`}</button>`);
  let q = 0;
  const ask = () => {
    const { shape, axes, keep: k, wrong } = QUIZ[q], right = shapeAfter(shape, axes, k), pos = axes.map((a) => (a < 0 ? a + shape.length : a));
    $('from').textContent = tr`x 的 shape 是 ${formatShape(shape)}`;
    $('code').innerHTML = `<i>x.sum(${axisCode(axes)}${k ? ', keepdims=True' : ''})</i>`;
    $('note').className = 'note tall';
    $('note').textContent = '';
    const list = [right, ...wrong].sort((a, b) => formatShape(a).localeCompare(formatShape(b)));
    $('opts').replaceChildren(...list.map((s) => make('btn code', formatShape(s), (e) => {
      const ok = s === right;
      [...$('opts').children].forEach((b) => b.classList.remove('right', 'wrong'));
      e.currentTarget.classList.add(ok ? 'right' : 'wrong');
      $('note').className = `note tall ${ok ? 'good' : 'bad'}`;
      $('note').textContent = tr`${ok ? tr`对！` : tr`再想想。`}从左边数，第 ${pos.join(tr`、`)} 个数${k ? tr`换成 1` : tr`没了`}，其他的照抄。`;
    })));
  };
  $('next').addEventListener('click', () => { q = another(QUIZ.length, q); ask(); });
  ask();
}

// ---------- 回到香蕉 ----------
function which(root) {
  const OPTIONS = [
    ['banana.sum(axis=0)', tr`压没的是 22 层，剩下 (24,)，那是每一列有多亮。`],
    ['banana.sum(axis=1)', tr`对！把 24 格压没，剩下 (22,)，每一层一个数。`, true],
    ['banana.sum()', tr`全压没了，只剩一个数，是整张图有多亮。`]
  ];
  const $ = setup(root, `<p class="dim">${tr`banana 是 (22, 24)，22 层，每层 24 格`}</p><div class="guess stack" id="opts"></div><p class="note" id="note" aria-live="polite"></p>`);
  const buttons = OPTIONS.map(([code, say, right], i) => make('btn code', code, () => {
    buttons.forEach((b, k) => { b.classList.toggle('right', k === i && !!right); b.classList.toggle('wrong', k === i && !right); });
    $('note').className = `note ${right ? 'good' : 'bad'}`;
    $('note').textContent = say;
  }));
  $('opts').append(...buttons);
}

export const mounts = { squash, press: press2, strike, kinds, keep, quiz, which };
