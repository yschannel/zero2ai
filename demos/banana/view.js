// 首页的凝胶香蕉：整根黄香蕉从尾巴化成方块，再化成数字往下滴。
// 数字是该处的亮度（0 最暗，9 最亮）。鼠标或手指碰到的数字会晃。
// 颜色都从 style.css 的变量里读，切换日间/终端模式时跟着换。
import { DURATION, FRONT_END, HEIGHT, bananaAt, dripAt, frontAt, phaseOf, toDigit } from './math.js';

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const parseHex = (s) => [1, 3, 5].map((i) => parseInt(s.trim().slice(i, i + 2), 16));
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const rgb = (c) => `rgb(${c.join(',')})`;

function layer(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function mount(root) {
  const canvas = layer(1, 1);
  root.append(canvas);
  const g = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0, dpr = 1, cell = 8;
  let cells = [], solid = null, glyphs = null, glyph = 0, colors = null;
  let time = still ? DURATION : 0;
  let started = still, raf = 0, last = 0, pointer = null;

  // ---------- 准备 ----------
  function build() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cell = clamp(width / 66, 7, 11);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(width * HEIGHT * dpr);

    cells = [];
    for (let row = 0; row * cell < width * HEIGHT; row++) {
      for (let col = 0; col * cell < width; col++) {
        const x = (col + 0.5) * cell, y = (row + 0.5) * cell;
        const b = bananaAt(x / width, y / width);
        const seed = Math.abs(Math.sin(col * 12.9 + row * 78.2) * 43758) % 1;
        cells.push({
          x, y, seed, t: b.t, light: b.light, inside: b.d <= 1,
          // 边缘的格子中心不在香蕉里，但也压着一点香蕉，化开时要一起擦掉
          touches: (b.d - 1) * b.r * width < cell,
          dx: 0, dy: 0, vx: 0, vy: 0, born: still
        });
      }
    }
    paint();
  }

  // 和颜色有关的部分：整根香蕉的底图、十个数字的小图
  function paint() {
    const css = getComputedStyle(document.documentElement);
    const v = (name) => parseHex(css.getPropertyValue(name));
    colors = { lo: v('--az-banana-lo'), hi: v('--az-banana-hi') };
    const gelLo = v('--az-gel-lo'), gelHi = v('--az-gel-hi');

    solid = layer(canvas.width, canvas.height);
    const sg = solid.getContext('2d');
    const img = sg.createImageData(solid.width, solid.height);
    const px = width * dpr;
    for (let j = 0, i = 0; j < solid.height; j++) {
      for (let k = 0; k < solid.width; k++, i += 4) {
        const b = bananaAt((k + 0.5) / px, (j + 0.5) / px);
        const cover = (1 - b.d) * b.r * px + 0.5;
        if (cover <= 0) continue;
        const c = mix(colors.lo, colors.hi, b.light);
        img.data[i] = c[0];
        img.data[i + 1] = c[1];
        img.data[i + 2] = c[2];
        img.data[i + 3] = 255 * Math.min(1, cover);
      }
    }
    sg.putImageData(img, 0, 0);

    // 十个数字画在同一张长条上。小画布分开画时，Chrome 偶尔会把字画残，所以也不用显卡画
    glyph = Math.ceil(cell * 1.6 * dpr);
    glyphs = layer(glyph * 10, glyph);
    const cg = glyphs.getContext('2d', { willReadFrequently: true });
    cg.font = `700 ${cell * 1.3 * dpr}px ${css.getPropertyValue('--vp-font-family-mono') || 'monospace'}`;
    cg.textAlign = 'center';
    cg.textBaseline = 'middle';
    for (let n = 0; n < 10; n++) {
      cg.fillStyle = rgb(mix(gelLo, gelHi, (n + 0.5) / 10));
      cg.fillText(String(n), (n + 0.5) * glyph, glyph / 2);
    }
    draw();
  }

  // ---------- 画一帧 ----------
  function digit(c, light) {
    const s = glyph / dpr;
    g.drawImage(glyphs, toDigit(light) * glyph, 0, glyph, glyph, c.x + c.dx - s / 2, c.y + c.dy - s / 2, s, s);
  }

  function draw() {
    const front = frontAt(time);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, width, width * HEIGHT);
    g.drawImage(solid, 0, 0, width, width * HEIGHT);
    for (const c of cells) {
      if (c.touches && c.t > front) g.clearRect(c.x - cell / 2, c.y - cell / 2, cell + 0.5, cell + 0.5);
    }
    for (const c of cells) {
      if (c.inside) {
        const phase = phaseOf(c.t, front, c.seed);
        if (phase === 'solid') continue;
        if (phase === 'pixel') {
          g.fillStyle = rgb(mix(colors.lo, colors.hi, c.light));
          g.fillRect(c.x + c.dx - cell / 2 + 0.5, c.y + c.dy - cell / 2 + 0.5, cell - 1, cell - 1);
        } else {
          if (!c.born) { c.born = true; c.vy = cell * 5; } // 刚化开时往下坠一下
          digit(c, c.light);
        }
      } else if (c.y > width * 0.6) {
        const light = dripAt(c.x / width, c.y / width, time);
        if (light != null) digit(c, light);
      }
    }
  }

  // ---------- 晃动：每个格子拴在原位的弹簧上 ----------
  function step(dt) {
    const reach = Math.max(44, width * 0.1);
    let moving = false;
    for (const c of cells) {
      let ax = -170 * c.dx - 9 * c.vx, ay = -170 * c.dy - 9 * c.vy;
      if (pointer && (!c.inside || c.t > FRONT_END)) {
        const x = c.x - pointer.x, y = c.y - pointer.y, d = Math.hypot(x, y);
        if (d < reach) {
          const push = 3600 * (1 - d / reach) / (d || 1);
          ax += x * push;
          ay += y * push;
        }
      }
      c.vx += ax * dt;
      c.vy += ay * dt;
      c.dx += c.vx * dt;
      c.dy += c.vy * dt;
      if (Math.abs(c.dx) + Math.abs(c.dy) + Math.abs(c.vx) + Math.abs(c.vy) > 0.5) moving = true;
      else c.dx = c.dy = c.vx = c.vy = 0;
    }
    return moving;
  }

  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    if (started) time = Math.min(DURATION, time + dt);
    const moving = step(dt);
    draw();
    // 化完、也不晃了就停下，不白白耗电
    raf = (started && time < DURATION) || moving || pointer ? requestAnimationFrame(frame) : 0;
  }
  function wake() {
    if (raf || still || !width) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  // ---------- 事件 ----------
  const onMove = (e) => {
    const box = canvas.getBoundingClientRect();
    pointer = { x: e.clientX - box.left, y: e.clientY - box.top };
    wake();
  };
  const onLeave = () => { pointer = null; };
  if (!still) {
    canvas.addEventListener('pointerdown', onMove);
    canvas.addEventListener('pointermove', onMove);
    for (const type of ['pointerleave', 'pointercancel']) canvas.addEventListener(type, onLeave);
  }

  const resize = new ResizeObserver(() => {
    const w = Math.round(root.clientWidth);
    if (!w || w === width) return;
    width = w;
    build();
    if (started) wake();
  });
  resize.observe(root);

  // 滚到看得见的地方才开始化
  const seen = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    seen.disconnect();
    started = true;
    wake();
  }, { threshold: 0.3 });
  if (!still) seen.observe(root);

  const theme = new MutationObserver(() => { if (width) paint(); });
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  return () => {
    cancelAnimationFrame(raf);
    resize.disconnect();
    seen.disconnect();
    theme.disconnect();
    canvas.remove();
  };
}
