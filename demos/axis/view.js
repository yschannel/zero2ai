// axis demo 的界面：先猜结果的 shape，锁定之后才显示求和结果。
// 只依赖 math.js 和浏览器 DOM，不依赖任何框架。
import { formatShape, shapeAfterReduce, sumAxis } from './math.js';

const MATRIX = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]];
const SHAPE = [3, 4];
const OPTIONS = [[3], [4], [3, 4]];

function h(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}

export function mount(root) {
  const state = { axis: 0, guess: null, revealed: false };
  root.classList.add('az-demo');

  const top = h('div', 'az-demo-top');
  const code = h('code', 'az-demo-code');
  const toggles = h('div', 'az-seg');
  top.append(code, toggles);

  const body = h('div', 'az-demo-body');
  const gridWrap = h('div', 'az-axis-gridwrap');
  const side = h('div', 'az-demo-side');
  body.append(gridWrap, side);

  const ask = h('p', 'az-demo-ask', '你猜结果的 shape：');
  const opts = h('div', 'az-opts');
  const run = h('button', 'az-run');
  run.type = 'button';
  const verdict = h('p', 'az-verdict');
  verdict.setAttribute('aria-live', 'polite');
  side.append(ask, opts, run, verdict);

  root.append(top, body);

  const axisButtons = [0, 1].map((ax) => {
    const b = h('button', 'az-seg-btn', `axis=${ax}`);
    b.type = 'button';
    b.addEventListener('click', () => { Object.assign(state, { axis: ax, guess: null, revealed: false }); render(); });
    toggles.append(b);
    return b;
  });

  const optionButtons = OPTIONS.map((shape) => {
    const label = formatShape(shape);
    const b = h('button', 'az-opt', label);
    b.type = 'button';
    b.addEventListener('click', () => { if (!state.revealed) { state.guess = label; render(); } });
    opts.append(b);
    return b;
  });

  run.addEventListener('click', () => {
    if (state.revealed) {
      Object.assign(state, { axis: state.axis === 0 ? 1 : 0, guess: null, revealed: false });
    } else if (state.guess) {
      state.revealed = true;
    }
    render();
  });

  function cell(v, extra = '') {
    return h('div', `az-cell ${extra}`.trim(), String(v));
  }

  function render() {
    const correct = formatShape(shapeAfterReduce(SHAPE, state.axis));
    code.textContent = `a.sum(axis=${state.axis}).shape   # a 的 shape 是 (3, 4)`;
    axisButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(state.axis === i)));

    optionButtons.forEach((b) => {
      const label = b.textContent;
      b.dataset.state = !state.revealed
        ? (state.guess === label ? 'picked' : '')
        : (label === correct ? 'ok' : (state.guess === label ? 'bad' : ''));
      b.disabled = state.revealed;
    });

    run.disabled = !state.guess && !state.revealed;
    run.textContent = state.revealed ? '换个 axis 再猜' : (state.guess ? '锁定预测，运行' : '先选一个答案');
    run.dataset.state = state.revealed ? 'again' : (state.guess ? 'ready' : '');

    gridWrap.replaceChildren();
    const grid = h('div', 'az-axis-grid');
    MATRIX.forEach((row) => row.forEach((v) => grid.append(cell(v))));
    const main = h('div', 'az-axis-main');
    main.append(grid);
    if (state.revealed && state.axis === 0) {
      const sums = h('div', 'az-axis-row');
      sumAxis(MATRIX, 0).forEach((v) => sums.append(cell(v, 'is-answer')));
      main.append(sums);
    }
    gridWrap.append(main);
    if (state.revealed && state.axis === 1) {
      const col = h('div', 'az-axis-col');
      sumAxis(MATRIX, 1).forEach((v) => col.append(cell(v, 'is-answer')));
      gridWrap.append(col);
    }

    if (!state.revealed) {
      verdict.textContent = '';
      verdict.dataset.state = '';
    } else {
      const right = state.guess === correct;
      const why = state.axis === 0
        ? '沿第 0 维（往下）把每一列加起来，第 0 维消失，剩下 (4,)。'
        : '沿第 1 维（往右）把每一行加起来，第 1 维消失，剩下 (3,)。';
      verdict.textContent = (right ? '猜对了。' : '没猜中，看看黄色的格子。') + why;
      verdict.dataset.state = right ? 'ok' : 'bad';
    }
  }

  render();
  return () => root.replaceChildren();
}
