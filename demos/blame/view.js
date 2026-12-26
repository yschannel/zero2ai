// 3.5 的 demo。在页面里写 <Demo name="blame/mixer" />。
import { make, setup } from '../shelf/dom.js';
import { cellColor } from '../pixel/math.js';
import { CELLS, KNOWN, clamp, fix } from '../plot/math.js';
import { canvasPic, choose, paint, press } from '../plot/dom.js';
import { NAMES } from '../gradient/math.js';
import { E, G, REAL, X, column } from './math.js';
import { tr } from '../i18n/index.js';

// ---------- 调音台：三张图，三个误差，混成一张梯度 ----------
function mixer(root) {
  const $ = setup(root, `<div class="tabs" id="tabs"></div><div class="mixer">${NAMES.map((n, i) => `<div>${canvasPic(`c${i}`)}<input class="seek" id="e${i}" type="range" min="-1" max="1" step="0.01" aria-label="${tr`${tr(n)}那张图的误差`}"><code id="v${i}"></code></div>`).join('')}
    <span class="eq">=</span><div class="sum">${canvasPic('sum')}<b>${tr`加起来`}</b></div></div><p class="note tall" id="note" aria-live="polite"></p>`, 'wide');
  let j = 0;
  const draw = () => {
    const e = NAMES.map((_, i) => Number($(`e${i}`).value)), real = e.every((v, i) => Math.abs(v - REAL[i][j]) < 0.006), all = new Float64Array(CELLS);
    KNOWN.forEach((x, i) => { paint($(`c${i}`), x.map((v) => v * e[i]), 8); $(`v${i}`).textContent = `× ${fix(e[i])}`; x.forEach((v, k) => { all[k] += v * e[i]; }); });
    paint($('sum'), all, 6);
    press(tabs, real ? j : -1);
    $('note').textContent = real ? tr`这是权重全为 0 时，“${tr(NAMES[j])}”这一层的真实误差。混出来的，就是 3.1 里一格一格拧出来的那张图。` : e.every((v) => Math.abs(v) < 0.01) ? tr`误差全是 0，谁也不说话，梯度也是 0，参数不用动了。` : tr`误差多大，这张图就混进去多少；误差是负的，就反着混。`;
  };
  const load = (n) => { j = n; REAL.forEach((row, i) => { $(`e${i}`).value = row[n]; }); draw(); };
  const tabs = NAMES.map((n, i) => make('btn', tr`${tr(n)}那一层`, () => load(i)));
  $('tabs').append(...tabs);
  NAMES.forEach((_, i) => $(`e${i}`).addEventListener('input', draw));
  load(0);
}

// ---------- 点梯度的一格，看它从哪来 ----------
function trace(root) {
  const $ = setup(root, `<div class="tracer"><div><p class="src">E  (3, 2)</p><div class="bk" id="E" style="grid-template-columns:repeat(2,auto)"></div></div><div><p class="src">X  (3, 4)</p><div class="bk" id="X" style="grid-template-columns:repeat(4,auto)"></div></div><div><p class="src">E.T @ X  (2, 4)</p><div class="bk" id="G" style="grid-template-columns:repeat(4,auto)"></div></div></div>
    <p class="ask small" id="sum" aria-live="polite"></p><p class="note tall" id="note"></p>`, 'wide');
  let j = 0, k = 1;
  const cells = G.flatMap((row, r) => row.map((_, c) => make('', '', () => { j = r; k = c; draw(); }, tr`梯度第 ${r} 层第 ${c} 格`)));
  $('G').append(...cells);
  const draw = () => {
    $('E').innerHTML = E.flatMap((row) => row.map((v, c) => `<span class="${c === j ? 'inl' : ''}">${fix(v, 1)}</span>`)).join('');
    $('X').innerHTML = X.flatMap((row) => row.map((v, c) => `<span class="${c === k ? 'ing' : 'soft'}" style="${c === k ? '' : `background:${cellColor(v)};color:${v > 5 ? '#14120C' : '#FFF'}`}">${v}</span>`)).join('');
    cells.forEach((b, i) => { const r = Math.floor(i / 4), c = i % 4; b.textContent = fix(G[r][c], 1); b.classList.toggle('hit', r === j && c === k); });
    const e = column(E, j), x = column(X, k);
    $('sum').innerHTML = e.map((v, i) => `<i>${fix(v, 1)}</i>×<i class="gd">${x[i]}</i>`).join(' + ') + ` = <b>${fix(G[j][k], 1)}</b>`;
    $('note').textContent = tr`第 ${j} 个答案的第 ${k} 格权重：三张图在这一格的数，各乘上自己的误差，再加起来。两边走的都是竖着的一列。`;
  };
  draw();
}

const quiz = choose([
  { ask: 'n 张图、3 个答案、528 格。P − Y 是 (n, 3)，X 是 (n, 528)。哪个能算出 (3, 528) 的梯度？', options: ['(P - Y) @ X', '(P - Y).T @ X', 'X.T @ (P - Y)'], right: 1, why: '(3, n) @ (n, 528) → (3, 528)。最后一个也能算，不过得到的是 (528, 3)，躺着的。' },
  { ask: '为什么要转置？最根本的原因是？', options: ['不转 shape 对不上', '要按图加起来，而一张图是一层', '习惯写法'], right: 1, why: '每一格梯度，都是把所有图的贡献加起来，走的是竖着的列；@ 是拿左边的一层去碰，所以先把列转成层。shape 对得上只是检查，不是原因。' },
  { ask: '某一格在所有图里都是 0，这一格权重的梯度是？', options: ['0', '等于误差', '不一定'], right: 0, why: '误差再大，乘上 0 还是 0。没亮过的格子，什么也学不到。' }
]);

export const mounts = { mixer, trace, quiz };
