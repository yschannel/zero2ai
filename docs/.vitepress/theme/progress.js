// 读者的进度：每页末尾的清单勾了哪几条。只存在读者自己的浏览器里。
// 前半部分是纯计算，后半部分读写 localStorage（可能被禁用，所以都包了 try）。
// 存的样子：{ '/01-numpy-shape': { ticked: ['学会的那一条'], total: 3 } }

/** 勾上或取消一条，返回新的进度。 */
export function toggleGoal(progress, link, goals, goal) {
  const old = tickedOn(progress, link, goals)
  const ticked = old.includes(goal) ? old.filter((g) => g !== goal) : [...old, goal]
  return { ...progress, [link]: { ticked, total: goals.length } }
}

/** 这一页勾了哪几条。目标改过文字以后，旧的勾不再算数。 */
export const tickedOn = (progress, link, goals) => (progress[link]?.ticked ?? []).filter((g) => goals.includes(g))

/** 只留下现在还算数的勾，条数也按现在的目标算。goalsOf 是 { 链接: 目标列表 }。 */
export const currentProgress = (progress, goalsOf) => Object.fromEntries(
  Object.entries(goalsOf).map(([link, goals]) => [link, { ticked: tickedOn(progress, link, goals), total: goals.length }])
)

/** 一页学会了多少，0~1。 */
function fraction(progress, link) {
  const p = progress[link]
  return p?.total ? Math.min(1, p.ticked.length / p.total) : 0
}

/** 读者在 loss 曲线上的位置（0~1）。起点是第一页的点，每学完一页走一格。 */
export function readerAt(roadmap, progress) {
  const items = roadmap.flatMap((s) => s.items)
  const learned = items.reduce((sum, it) => sum + (it.link ? fraction(progress, it.link) : 0), 0)
  return Math.min(1, (0.5 + learned) / items.length)
}

/** 一共勾了多少条。 */
export const tickCount = (progress) => Object.values(progress).reduce((n, p) => n + p.ticked.length, 0)

const KEY = 'zero2ai:progress'
const SEEN = 'zero2ai:seen'
const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
const write = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* 存不了就算了，页面照常用 */ }
}
export const loadProgress = () => read(KEY, {})
export const saveProgress = (progress) => write(KEY, progress)
/** 上次在首页看到的位置，棋子从那里开始滚。 */
export const loadSeen = () => read(SEEN, null)
export const saveSeen = (u) => write(SEEN, u)
