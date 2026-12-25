// 能播放、能一步一步走、也能拖着来回看的小动画。每个格子在每一步的位置由 math.js 的 scene 给出。
import { setup } from '../shelf/dom.js';
import { cellColor } from '../pixel/math.js';
import { place, stateAt } from './math.js';
import { tr } from '../i18n/index.js';

/**
 * scene(宽度) 给出 { pitch, height, items }。
 * steps 每一步：go 是走到这一步的按钮名，say 是说明，heads 是图上方的标签（一个居中，两个分左右），每个是 [代码, shape]
 */
export function film(root, scene, steps) {
  const LAST = steps.length - 1, MOVE = 1200, READ = 1500;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = setup(root, `<div class="acts"><button class="act" id="go" type="button"></button><button class="btn" id="play" type="button"></button></div>
    <div class="heads" id="heads"></div><div class="reel" id="stage" aria-hidden="true"></div>
    <input class="seek" id="seek" type="range" min="0" max="${LAST}" step="0.01" value="0" aria-label="${tr`进度，拖动可以来回看`}">
    <p class="note tall" id="note" aria-live="polite"></p>`, 'film');
  const stage = $('stage');
  let t = 0, shown = -1, raf = 0, timer = 0, playing = false, width = 0, now = null, els = [];

  const draw = () => {
    if (!now) return;
    now.items.forEach((it, n) => {
      const s = stateAt(it, t), [x, y] = place(s, now.pitch), el = els[n];
      el.style.opacity = s.o;
      el.style.visibility = s.o < 0.01 ? 'hidden' : '';
      el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${it.flat ? 0 : s.a.toFixed(2)}deg)`;
      if (it.grow) el.style.width = `${(it.w * s.g).toFixed(2)}px`;
      if (!it.flat) el.firstChild.style.transform = `rotate(${(-s.a).toFixed(2)}deg)`; // 盒子在转，数字一直是正的
    });
    $('seek').value = t;
    const k = Math.min(LAST, Math.max(0, Math.ceil(t - 0.05)));
    if (k !== shown) {
      shown = k;
      const { say, heads } = steps[k];
      $('note').textContent = say;
      $('heads').classList.toggle('one', heads.length === 1);
      $('heads').innerHTML = heads.map(([code, shape]) => `<div><code>${code}</code><b>${shape}</b></div>`).join('');
    }
    const next = Math.floor(t + 0.001) + 1;
    $('go').textContent = next > LAST ? tr`重来` : steps[next].go;
    $('go').classList.toggle('again', next > LAST);
    $('play').textContent = playing ? tr`停一下` : tr`连起来看`;
  };
  const stop = () => { cancelAnimationFrame(raf); clearTimeout(timer); playing = false; };
  const moveTo = (to, then) => {
    cancelAnimationFrame(raf);
    const from = t;
    if (still || to < from) { t = to; draw(); then?.(); return; }
    let t0 = 0;
    const tick = (ms) => {
      t0 ||= ms;
      const k = Math.min(1, (ms - t0) / (MOVE * (to - from)));
      t = k < 1 ? from + (to - from) * k : to;
      draw();
      if (k < 1) raf = requestAnimationFrame(tick); else then?.();
    };
    raf = requestAnimationFrame(tick);
  };
  const nextStop = () => { const n = Math.floor(t + 0.001) + 1; return n > LAST ? 0 : n; };
  const roll = () => {
    if (!playing) return;
    moveTo(nextStop(), () => {
      if (t >= LAST) { playing = false; draw(); return; }
      timer = setTimeout(roll, READ);
    });
  };
  $('go').addEventListener('click', () => { stop(); moveTo(nextStop()); });
  $('play').addEventListener('click', () => {
    if (playing) { stop(); draw(); return; }
    playing = true;
    if (t >= LAST) { t = 0; draw(); timer = setTimeout(roll, READ / 2); } else roll();
  });
  $('seek').addEventListener('input', () => { stop(); t = Number($('seek').value); draw(); });

  const build = () => {
    now = scene(width);
    stage.style.height = `${Math.ceil(now.height)}px`;
    stage.innerHTML = now.items.map((it) => {
      const look = it.kind === 'pic' ? `;background:${cellColor(it.v)};color:${it.v > 5 ? '#14120C' : '#FFF'}` : '';
      const tag = it.tag ? `<small><i>Q[${it.tag[0]}]</i> <i class="gd">X[${it.tag[1]}]</i></small>` : '';
      if (it.text) return `<span class="is-name" style="width:${it.w}px;height:${it.h}px"><b>${it.text}</b></span>`;
      if (it.kind === 'frame' || it.kind === 'slot' || it.kind === 'bar') return `<span class="is-${it.kind} ${it.cls ?? ''}" style="width:${it.w}px;height:${it.h}px;z-index:${it.kind === 'frame' ? 4 : 0}"><b></b></span>`;
      if (it.name) return `<span class="is-name" style="width:${it.w}px;height:${it.h}px"><b>${tr`第 ${it.v} 张：${`${it.name}[${it.v}]`}`}</b></span>`;
      return `<span class="is-${it.kind} ${it.cls ?? ''}" style="width:${it.w}px;height:${it.h}px;z-index:${it.tag ? 3 : it.top ? 2 : 1}${look}"><b>${String(it.v).replace('-', '−')}${tag}</b></span>`;
    }).join('');
    els = [...stage.children];
    draw();
  };
  draw();
  const resize = new ResizeObserver(() => { const w = stage.clientWidth; if (w && w !== width) { width = w; build(); } });
  resize.observe(stage);
  return () => { stop(); resize.disconnect(); };
}
