// 首页的凝胶香蕉：形状、明暗和融化时间线。只做纯计算，不碰界面。
// 坐标以画布宽度为 1：x 从左到右 0~1，y 从上到下 0~HEIGHT。

export const HEIGHT = 1.15;

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };

// ---------- 形状 ----------
// 香蕉的中轴是一条三次贝塞尔曲线，t=0 是右上的柄，t=1 是左下的尾巴。
const CURVE = [[0.8, 0.03], [0.95, 0.42], [0.7, 0.95], [0.05, 0.66]];
const N = 200;
const SPINE = Array.from({ length: N + 1 }, (_, i) => {
  const t = i / N, m = 1 - t;
  const [p0, p1, p2, p3] = CURVE;
  const at = (k) => m ** 3 * p0[k] + 3 * m * m * t * p1[k] + 3 * m * t * t * p2[k] + t ** 3 * p3[k];
  const slope = (k) => 3 * m * m * (p1[k] - p0[k]) + 6 * m * t * (p2[k] - p1[k]) + 3 * t * t * (p3[k] - p2[k]);
  const dx = slope(0), dy = slope(1), len = Math.hypot(dx, dy);
  // 半径：柄细、身子粗、尾巴收尖
  const r = 0.108 * (0.27 + 0.73 * smooth(0.06, 0.27, t)) * (1 - 0.74 * smooth(0.76, 0.985, t));
  return { x: at(0), y: at(1), nx: dy / len, ny: -dx / len, r, t };
});

/**
 * 点 (x, y) 相对香蕉的位置。
 * d：离中轴的距离除以半径，<= 1 表示在香蕉里面；r：该处半径；t：沿香蕉的位置；light：亮度 0~1。
 */
export function bananaAt(x, y) {
  let best = 0, bd = Infinity;
  const test = (i) => {
    const s = SPINE[i], d = ((x - s.x) ** 2 + (y - s.y) ** 2) / (s.r * s.r);
    if (d < bd) { bd = d; best = i; }
  };
  // 先粗找，靠近了再细找，比逐点比较快得多
  for (let i = 0; i <= N; i += 8) test(i);
  if (bd < 9) for (let i = Math.max(0, best - 7), end = Math.min(N, best + 7); i <= end; i++) test(i);
  const s = SPINE[best];
  const u = ((x - s.x) * s.nx + (y - s.y) * s.ny) / s.r;
  let light = u < -0.38 ? 0.92 : u < 0.3 ? 0.76 : 0.52; // 香蕉的三个棱面
  light += 0.05 * Math.sin(s.t * 9) - 0.1 * Math.abs(u);
  if (s.t < 0.1) light *= 0.72;
  if (s.t > 0.965) light = 0.16;
  return { d: Math.sqrt(bd), r: s.r, t: s.t, light: clamp(light, 0.08, 0.97) };
}

/** 亮度 0~1 变成数字 0~9，0 最暗，9 最亮。 */
export const toDigit = (light) => clamp(Math.floor(light * 10), 0, 9);

// ---------- 时间线（秒） ----------
export const FRONT_START = 1.02;
export const FRONT_END = 0.4; // 化到这里就停，留下上半根
const DELAY = 0.7;
const MELT = 3.6;

/** 融化的边界走到哪里：t 大于它的部分已经化开。 */
export function frontAt(time) {
  const k = clamp((time - DELAY) / MELT, 0, 1);
  return FRONT_START + (FRONT_END - FRONT_START) * (0.5 - 0.5 * Math.cos(Math.PI * k));
}
function timeWhenFrontReaches(t) {
  const k = clamp((t - FRONT_START) / (FRONT_END - FRONT_START), 0, 1);
  return DELAY + MELT * Math.acos(1 - 2 * k) / Math.PI;
}

/** 一个格子现在是实物、像素方块还是数字。seed 是 0~1 的随机数，让边界参差不齐。 */
export function phaseOf(t, front, seed) {
  if (t <= front) return 'solid';
  return seed > (t - front) / 0.18 ? 'pixel' : 'digit';
}

// 往下滴的凝胶：x、起点 y、长度、半径
export const DRIPS = [[0.56, 0.68, 0.2, 0.026], [0.47, 0.72, 0.33, 0.034], [0.38, 0.72, 0.15, 0.022],
  [0.3, 0.7, 0.27, 0.03], [0.2, 0.7, 0.14, 0.022], [0.12, 0.7, 0.22, 0.02]]
  .map(([x, y, len, r]) => {
    const start = timeWhenFrontReaches(bananaAt(x, y).t) + 0.5;
    return { x, y, len, r, start, end: start + 0.7 + len * 4 };
  });
const PUDDLE = { x: 0.34, y: 1.09, rx: 0.36, ry: 0.045 };
const PUDDLE_START = DRIPS[1].end - 0.15; // 最长的那滴落地，才开始积
export const DURATION = PUDDLE_START + 1.6;

/** 滴落和积液：返回亮度，不在凝胶里返回 null。 */
export function dripAt(x, y, time) {
  for (const p of DRIPS) {
    const k = clamp((time - p.start) / (p.end - p.start), 0, 1);
    const len = p.len * k * k;
    if (!len || y < p.y) continue;
    const f = (y - p.y) / len;
    const r = f < 1 ? p.r * (1.25 - 0.75 * Math.sin(f * 2.6)) : p.r;
    const d = f < 1 ? Math.abs(x - p.x) : Math.hypot(x - p.x, y - p.y - len);
    if (d < r) return 0.72 + 0.3 * (x - p.x) / r;
  }
  const k = smooth(PUDDLE_START, DURATION, time);
  if (k > 0) {
    const d = Math.hypot((x - PUDDLE.x) / (PUDDLE.rx * k), (y - PUDDLE.y) / PUDDLE.ry) + 0.09 * Math.sin(x * 37);
    if (d < 1) return 0.5 + 0.3 * (1 - d);
  }
  return null;
}
