// 拍扁香蕉：先猜 shape，再看整张数字图沿一个方向塌成一排。
// 颜色都从 style.css 的变量里读，切换日间/终端模式时跟着换。
import { formatShape, shapeAfterReduce, sumAxis } from '../axis/math.js';
import img from './banana.json';
import { flyTo, smooth } from './math.js';

const ROWS = img.length, COLS = img[0].length, SHAPE = [ROWS, COLS];
const SUMS = [sumAxis(img, 0), sumAxis(img, 1)];
const OPTIONS = [[COLS], [ROWS], SHAPE].map(formatShape);
const EXTRA = 5; // 右边和下面留 5 格，画求和的结果
const DURATION = 1500;

const parseHex = (s) => [1, 3, 5].map((i) => parseInt(s.trim().slice(i, i + 2), 16));
const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;

function h(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}
function button(cls, text, onClick) {
  const b = h('button', cls, text);
  b.type = 'button';
  b.addEventListener('click', onClick);
  return b;
}

export function mount(root) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let axis = 0, guess = null, k = 0, running = false, hover = -1, raf = 0, colors = null;

  const top = h('div', 'az-demo-top');
  const code = h('code', 'az-demo-code');
  const seg = h('div', 'az-seg');
  top.append(code, seg);
  const body = h('div', 'az-demo-body');
  const canvas = h('canvas', 'az-flatten');
  canvas.setAttribute('role', 'img');
  const side = h('div', 'az-demo-side');
  const opts = h('div', 'az-opts');
  const run = button('az-run', '', () => (k === 1 ? reset(1 - axis) : start()));
  const verdict = h('p', 'az-verdict');
  verdict.setAttribute('aria-live', 'polite');
  const readout = h('p', 'az-demo-ask az-flatten-read');
  side.append(h('p', 'az-demo-ask', '你猜结果的 shape：'), opts, run, verdict, readout);
  body.append(canvas, side);
  root.append(top, body);
  const g = canvas.getContext('2d');

  const segButtons = [0, 1].map((a) => button('az-seg-btn', `axis=${a}`, () => reset(a)));
  seg.append(...segButtons);
  const optButtons = OPTIONS.map((label) => button('az-opt', label, () => { guess = label; render(); }));
  opts.append(...optButtons);

  const answer = () => formatShape(shapeAfterReduce(SHAPE, axis));

  function reset(a) {
    cancelAnimationFrame(raf);
    axis = a; guess = null; k = 0; running = false; hover = -1;
    render();
  }
  function start() {
    running = true;
    render();
    if (still) { k = 1; render(); return; }
    let t0 = 0;
    const step = (now) => {
      t0 ||= now;
      k = Math.min(1, (now - t0) / DURATION);
      if (k < 1) { draw(); raf = requestAnimationFrame(step); } else render();
    };
    raf = requestAnimationFrame(step);
  }

  function render() {
    const right = answer(), over = k === 1;
    code.textContent = `img.sum(axis=${axis}).shape   # img 的 shape 是 ${formatShape(SHAPE)}`;
    canvas.setAttribute('aria-label', over ? `香蕉沿 axis=${axis} 求和，得到 ${SUMS[axis].length} 个数` : `${ROWS} 行 ${COLS} 列的数字，拼成一根香蕉`);
    segButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(axis === i)));
    optButtons.forEach((b) => {
      const label = b.textContent;
      b.dataset.state = over ? (label === right ? 'ok' : label === guess ? 'bad' : '') : label === guess ? 'picked' : '';
      b.disabled = running;
    });
    run.disabled = !guess || (running && !over);
    run.textContent = over ? '换个 axis 再猜' : running ? '正在拍扁……' : guess ? '锁定预测，拍扁' : '先选一个答案';
    run.dataset.state = over ? 'again' : guess && !running ? 'ready' : '';
    verdict.dataset.state = over ? (guess === right ? 'ok' : 'bad') : '';
    verdict.textContent = over ? `${guess === right ? '猜对了' : '没猜中'}，结果是 ${right}。` : '';
    read();
    draw();
  }
  function read() {
    readout.textContent = k < 1 ? ''
      : hover < 0 ? '指着黄色的格子，看每个数是多少。'
      : `第 ${hover} ${axis === 0 ? '列' : '行'}加起来是 ${SUMS[axis][hover]}`;
  }

  function readColors() {
    const css = getComputedStyle(document.documentElement);
    const v = (name) => css.getPropertyValue(name).trim();
    colors = { lo: parseHex(v('--az-gel-lo')), hi: parseHex(v('--az-gel-hi')), zero: v('--vp-c-text-2'), answer: v('--az-answer-bg'), font: v('--vp-font-family-mono') || 'monospace' };
  }

  function draw() {
    const width = canvas.clientWidth;
    if (!width) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), u = width / (COLS + EXTRA);
    const w = Math.round(width * dpr), ht = Math.round(u * (ROWS + EXTRA) * dpr);
    if (canvas.width !== w || canvas.height !== ht) { canvas.width = w; canvas.height = ht; }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, width, u * (ROWS + EXTRA));
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `700 ${u * 0.95}px ${colors.font}`;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const v = img[r][c], p = flyTo(r, c, SHAPE, axis, k);
        const mine = hover === (axis === 0 ? c : r);
        g.fillStyle = v ? mix(colors.lo, colors.hi, 0.25 + v / 12) : colors.zero;
        // 飞走之后在原位留个淡影，看得出这些数是从哪来的
        if (k > 0) { g.globalAlpha = (mine && v ? 1 : v ? 0.3 : 0.1) * k; g.fillText(v, (c + 0.5) * u, (r + 0.5) * u); }
        if (p.done < 1) { g.globalAlpha = (1 - p.done) * (v ? 1 : 0.25); g.fillText(v, (p.c + 0.5) * u, (p.r + 0.5) * u); }
      }
    }
    const show = smooth(0.45, 1, k);
    if (show) {
      const max = Math.max(...SUMS[axis]);
      g.fillStyle = colors.answer;
      SUMS[axis].forEach((v, i) => {
        const len = u * (0.8 + 3.4 * (v / max) * show);
        g.globalAlpha = show * (hover < 0 || hover === i ? 1 : 0.45);
        if (axis === 0) g.fillRect(i * u + 0.5, (ROWS + 0.4) * u, u - 1, len);
        else g.fillRect((COLS + 0.4) * u, i * u + 0.5, len, u - 1);
      });
    }
    g.globalAlpha = 1;
  }

  const onPoint = (e) => {
    if (k < 1) return;
    const box = canvas.getBoundingClientRect(), u = box.width / (COLS + EXTRA);
    const i = Math.floor((axis === 0 ? e.clientX - box.left : e.clientY - box.top) / u);
    hover = i >= 0 && i < SUMS[axis].length ? i : -1;
    read();
    draw();
  };
  const onLeave = (e) => { if (e.pointerType === 'mouse' && k === 1) { hover = -1; read(); draw(); } };
  canvas.addEventListener('pointerdown', onPoint);
  canvas.addEventListener('pointermove', onPoint);
  canvas.addEventListener('pointerleave', onLeave);

  const resize = new ResizeObserver(draw);
  const theme = new MutationObserver(() => { readColors(); draw(); });
  readColors();
  render();
  resize.observe(canvas);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  return () => {
    cancelAnimationFrame(raf);
    resize.disconnect();
    theme.disconnect();
    root.replaceChildren();
  };
}
