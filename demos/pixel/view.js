// 第 1 章每节开头的香蕉图。在页面里写 <Demo name="pixel/eye" />。
import { make, setup } from '../shelf/dom.js';
import { BANANA, CROPS, brighten, cellColor, crop, cropCode, digitColor, mask, svg } from './math.js';
import { tr } from '../i18n/index.js';

const press = (buttons, on) => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === on)));

// ---------- 1.1 你看到的是香蕉，我看到的是数字 ----------
function eye(root) {
  const $ = setup(root, `
    <div class="tabs" id="tabs"></div>
    <div class="pic" id="pic" role="img" aria-label="${tr`一张 22 行 24 列的香蕉图，每一格都是 0 到 9 的一个数，数越大越亮`}"></div>
    <p class="note" id="note" aria-live="polite"></p>`, 'pixel');
  $('pic').innerHTML = BANANA.flatMap((row) => row.map((n, x) => `<span style="--x:${x};--c:${cellColor(n)};--t:${digitColor(n)}">${n}</span>`)).join('');
  let at = null;
  const look = (i) => {
    at?.classList.remove('at');
    at = null;
    $('pic').classList.toggle('digits', i === 1);
    press(tabs, i);
    $('note').textContent = i ? tr`全是数字。每一格一个数，数越大，那一格越亮。点一格看看。` : tr`一根香蕉。凑近看，它是由小格子拼成的。`;
  };
  const tabs = [tr`你看到的`, tr`我看到的`].map((t, i) => make('btn', t, () => look(i)));
  $('tabs').append(...tabs);
  $('pic').addEventListener('click', (e) => {
    const cell = e.target.closest('span');
    if (!cell) return;
    at?.classList.remove('at');
    at = cell;
    cell.classList.add('at');
    const n = Number(cell.textContent);
    $('note').textContent = tr`这一格是 ${n}，${n === 0 ? tr`最暗` : n < 4 ? tr`很暗` : n < 7 ? tr`不太亮` : tr`很亮`}。`;
  });
  look(0);
}

// ---------- 1.2 裁下一块 ----------
function cut(root) {
  const [H, W] = [BANANA.length, BANANA[0].length];
  const $ = setup(root, `
    <div class="tabs" id="tabs"></div>
    <div class="cropper"><div class="still">${svg(BANANA)}<i class="frame" id="frame"></i></div><div class="piece" id="piece"></div></div>
    <p class="ask" id="code" aria-live="polite"></p>
    <p class="note">${tr`裁图，就这一行代码。现在看不懂没关系，学完这一节就懂了。`}</p>`, 'pixel');
  const show = (i) => {
    const [[a, b], [c, d]] = CROPS[i].cut;
    press(tabs, i);
    Object.assign($('frame').style, { top: `${(a / H) * 100}%`, height: `${((b - a) / H) * 100}%`, left: `${(c / W) * 100}%`, width: `${((d - c) / W) * 100}%` });
    $('piece').innerHTML = svg(crop(BANANA, CROPS[i].cut));
    $('code').innerHTML = `<i>${cropCode(CROPS[i].cut)}</i>`;
  };
  const tabs = CROPS.map((c, i) => make('btn', tr(c.name), () => show(i)));
  $('tabs').append(...tabs);
  show(0);
}

// ---------- 1.3 抠出来 ----------
function pick(root) {
  const bright = brighten(BANANA), count = mask(BANANA).flat().filter(Boolean).length;
  const STEPS = [
    [tr`原图`, 'banana', svg(BANANA), tr`背景全是 0，香蕉的每一格都比 0 大。`],
    [tr`找出来`, 'banana &gt; 0', svg(mask(BANANA), () => '#ECEBE4'), tr`每一格都问一遍：你比 0 大吗？答“是”的涂成白色，正好是一根香蕉。`],
    [tr`改掉`, 'banana[banana &gt; 0] = 9', svg(bright), tr`找出来的 ${count} 格，一次全改成 9。从头到尾，没有报过一个位置。`]
  ];
  const $ = setup(root, '<div class="tabs" id="tabs"></div><div class="still" id="pic"></div><p class="ask" id="code"></p><p class="note tall" id="note" aria-live="polite"></p>', 'pixel');
  const show = (i) => {
    press(tabs, i);
    $('pic').innerHTML = STEPS[i][2];
    $('code').innerHTML = `<i>${STEPS[i][1]}</i>`;
    $('note').textContent = STEPS[i][3];
  };
  const tabs = STEPS.map(([t], i) => make('btn', t, () => show(i)));
  $('tabs').append(...tabs);
  show(0);
}

// ---------- 考考你：shape 是多少 ----------
const quiz = (picture, options) => (root) => {
  const $ = setup(root, `${picture()}<div class="guess" id="opts"></div><p class="note" id="note" aria-live="polite"></p>`);
  const buttons = options.map(([shape, say, right], i) => make('btn code', shape, () => {
    buttons.forEach((b, k) => { b.classList.toggle('right', k === i && !!right); b.classList.toggle('wrong', k === i && !right); });
    $('note').className = `note ${right ? 'good' : 'bad'}`;
    $('note').textContent = tr(say);
  }));
  $('opts').append(...buttons);
};
const eyeSize = quiz(() => `<div class="sized"><span class="dim up">${tr`每层 24 格`}</span><span class="dim">${tr`22 层`}</span><div class="still">${svg(BANANA)}</div></div>`, [
  ['(24, 22)', '顺序反了。从外到里写：先是有几层，再是每层几格。'],
  ['(22, 24)', '对！22 层，每层 24 格。一共两个数，所以是二维。', true],
  ['(528,)', '528 是数字的总个数。shape 要把每一维的长度分开写。']
]);
const cutSize = quiz(() => `<div class="sized"><div class="piece">${svg(crop(BANANA, CROPS[0].cut))}</div></div><p class="ask"><i>${cropCode(CROPS[0].cut)}</i></p>`, [
  ['(8, 23)', '23 是终点，不是格数。从 17 开始，到 23 之前，一共几格？'],
  ['(9, 7)', '每边都多数了一个。切片不要终点。'],
  ['(8, 6)', '对！0 到 8 之前是 8 层，17 到 23 之前是 6 格。', true]
]);

export const mounts = { eye, cut, pick, eyeSize, cutSize };
