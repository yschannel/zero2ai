// 学习地图上方的 loss 曲线。只做纯计算：把每节课放到曲线上。
// 这是示意图，不是真实的训练数据。坐标都是 0~100 的百分比，y 向下为正。

/** 走到 u（0~1）时的高度：整体按指数下降，抖动越来越小。 */
export function lossAt(u) {
  const wobble = Math.sin(u * 91) + 0.7 * Math.sin(u * 173 + 1) + 0.5 * Math.sin(u * 317);
  return 0.06 + 0.86 * Math.exp(-3.1 * u) + 0.04 * (1 - 0.8 * u) * wobble;
}

/** 曲线上 u 处的点。 */
export const pointAt = (u) => ({ x: u * 100, y: (1 - lossAt(u)) * 100 });

/** 从 0 画到 end 的折线路径。 */
export function curvePath(end = 1) {
  const n = Math.max(1, Math.round(500 * end));
  return Array.from({ length: n + 1 }, (_, i) => {
    const { x, y } = pointAt((i / n) * end);
    return `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
  }).join('');
}

/** 把路线图变成曲线上的点。每节课占一样宽，点放在自己那一格的正中间。 */
export function placeOnCurve(roadmap) {
  const total = roadmap.reduce((n, stage) => n + stage.items.length, 0);
  let i = 0;
  const stages = [], dots = [];
  for (const stage of roadmap) {
    stages.push({ short: stage.short, status: stage.status, x: (i / total) * 100 });
    for (const item of stage.items) {
      dots.push({ ...pointAt((i + 0.5) / total), tag: item.tag, title: item.title, status: item.status });
      i++;
    }
  }
  // 从第一页开始连续写完的部分画成绿色
  let done = 0;
  while (done < dots.length && dots[done].status === 'done') done++;
  return { stages, dots, doneTo: done ? (done - 0.5) / total : 0, current: dots.find((d) => d.status === 'doing') ?? null };
}
