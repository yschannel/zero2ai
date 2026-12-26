// 4.1 似然的 demo。在页面里写 <Demo name="likelihood/suspects" />。
import { make, setup } from '../shelf/dom.js';
import { axes, sum } from '../plot/math.js';
import { choose, plot, range } from '../plot/dom.js';
import { PS, TABLE, chance, heads } from './math.js';
import { tr } from '../i18n/index.js';

// ---------- 审问每一个 p ----------
function suspects(root) {
  const $ = setup(root, `<p class="dim">${tr`点硬币可以翻面`}</p><div class="coins" id="coins"></div><div class="acts"><button class="btn" id="more" type="button">${tr`多抛一次`}</button><button class="btn" id="less" type="button">${tr`少抛一次`}</button></div>
    ${range('p', [0, 1, 0.01], 0.5, tr`假设正面的概率 p`)}<p class="ask small" id="val" aria-live="polite"></p><div id="plot"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let coins = [1, 1, 0], seen = new Set(), last = 50;
  const draw = () => {
    const p = Number($('p').value), v = chance(coins, p), n = coins.length, k = heads(coins), best = k / n, top = chance(coins, best);
    const here = Math.round(p * 100);
    for (let q = Math.min(here, last); q <= Math.max(here, last); q++) seen.add(q);
    last = here;
    $('pV').textContent = p.toFixed(2);
    $('coins').replaceChildren(...coins.map((c, i) => make(`coin ${c ? 'h' : ''}`, `${c ? tr`正` : tr`反`}<small>${(c ? p : 1 - p).toFixed(2)}</small>`, () => { coins[i] = 1 - c; seen = new Set(); draw(); }, c ? tr`第 ${i + 1} 枚，正面` : tr`第 ${i + 1} 枚，反面`)));
    $('val').innerHTML = `${coins.map((c) => (c ? p : 1 - p).toFixed(2)).join('×')} = <b>${v < 0.001 && v ? v.toExponential(1).replace('-', '−') : v.toFixed(3)}</b>`;
    const a = axes({ x: [0, 1], y: [0, top * 1.12], h: 190, l: 44 });
    $('plot').innerHTML = plot(a, { xs: [0, 0.5, 1], ys: [[0, '0'], [top, top.toPrecision(2)]], x: 'p', y: tr`这批结果出现的概率`, label: tr`每个 p 解释这批结果的本事` }, [...seen].map((q) => `<circle class="spot" cx="${a.X(q / 100)}" cy="${a.Y(chance(coins, q / 100))}" r="2"/>`).join('') + `<circle class="ball" cx="${a.X(p)}" cy="${a.Y(v)}" r="6"/>`);
    $('more').disabled = n > 7;
    $('less').disabled = n < 2;
    $('note').textContent = Math.abs(p - best) < 0.006 ? tr`就是它。p = ${best.toFixed(2)} 时，这批结果最不奇怪。${n} 次里正好有 ${k} 次正面。` : seen.size < 60 ? tr`把 p 从头拖到尾，每个 p 都审一遍，把曲线画完整。` : tr`最高点在哪？拖过去看看。`;
  };
  $('p').addEventListener('input', draw);
  $('more').addEventListener('click', () => { coins.push(coins.length % 3 === 1 ? 0 : 1); seen = new Set(); draw(); });
  $('less').addEventListener('click', () => { coins.pop(); seen = new Set(); draw(); });
  draw();
}

// ---------- 一张表，两种读法 ----------
function table(root) {
  const $ = setup(root, `<div class="cross" id="grid"></div><p class="ask small" id="sum" aria-live="polite"></p><p class="note tall" id="note"></p>`, 'mid');
  let way = 'row', at = 4;
  const draw = () => {
    const col = way === 'col', line = col ? TABLE.map((r) => r[at]) : TABLE[at], top = Math.max(...line);
    $('grid').innerHTML = `<span class="corner">p ╲ ${tr`正面`}</span>${[0, 1, 2, 3].map((k) => `<button type="button" data-c="${k}" aria-pressed="${col && at === k}">${tr`${k} 次`}</button>`).join('')}` + TABLE.map((row, r) => `<button type="button" data-r="${r}" aria-pressed="${!col && at === r}">${PS[r]}</button>${row.map((v, k) => { const on = col ? k === at : r === at; return `<span class="${on ? (col && v === top ? 'best' : 'on') : ''}" style="--v:${v}">${v.toFixed(3)}</span>`; }).join('')}`).join('');
    $('sum').innerHTML = `${col ? tr`这一列加起来` : tr`这一层加起来`} <b>${sum(line).toFixed(3)}</b>`;
    $('note').textContent = col ? tr`结果定死了：${at} 次正面。竖着比的是哪个 p 最能解释它，这叫似然。加起来不用是 1，因为 p 不是随机的，它只是一个我们不知道的数。` : tr`p 定死了，是 ${PS[at]}。横着看的是还没抛的时候，每种结果的机会，这叫概率。总得发生一种，所以加起来是 1。`;
  };
  $('grid').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; way = b.dataset.c ? 'col' : 'row'; at = Number(b.dataset.c ?? b.dataset.r); draw(); $('grid').querySelector('[aria-pressed="true"]').focus({ preventScroll: true }); });
  draw();
}

const quiz = choose([
  { ask: '袋子里的硬币 p = 0.7。问：抛 3 次，全是正面的机会多大？这是在问什么？', options: ['概率', '似然'], right: 0, why: 'p 已经知道，问的是还没发生的结果。0.7 × 0.7 × 0.7 = 0.343。' },
  { ask: '抛了 3 次，全是正面。问：p = 0.7 和 p = 0.5，哪个更说得通？这是在问什么？', options: ['概率', '似然'], right: 1, why: '结果已经摆在那，比的是哪个 p 更能解释它。0.343 比 0.125 大，0.7 更说得通。' },
  { ask: '三轮，每轮抛 3 次：正正反、正正正、反正反。似然该怎么写？', options: ['只看出现最多的那一轮', 'p⁶(1 − p)³', '三轮各算一个 p，再平均'], right: 1, why: '所有数据一起用。互不影响，就全部乘起来：一共 6 次正面、3 次反面。' }
]);

export const mounts = { suspects, table, quiz };
