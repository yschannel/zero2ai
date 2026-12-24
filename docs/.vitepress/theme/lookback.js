// 读者往回翻的时候，记住他是从哪一页、哪一段离开的，好一键送回来。
// 前半是纯计算，后半碰页面。记录存在 sessionStorage 里，关掉标签页就没了。
import { translator } from '../../../demos/i18n/index.js'
import { canRead } from './roadmap.js'

/** 所有写好的章节页，按阅读顺序排好：章的入口、小节、附录。还在写的页能点进去，但没什么可回去看的，所以不算。 */
export const pagesOf = (roadmap) => roadmap.flatMap((s) => s.items)
  .flatMap((it) => [it, ...(it.children ?? []), ...(it.extra ? [it.extra] : [])]).filter((p) => canRead(p) && p.status === 'done')

/**
 * 从 from 去 to，记号该变成什么。
 * 往回翻，就把离开的那一页记下来；接着往更前面翻，记的还是最开始那一页；
 * 自己走回那一页，或者读到它后面去了，就不用记了。
 */
export function nextMark(mark, from, to, order) {
  const at = order.indexOf(to), left = order.indexOf(from.link)
  let kept = mark && order.includes(mark.link) ? mark : null
  if (kept && at >= order.indexOf(kept.link)) kept = null
  const back = left >= 0 && at < left // to 不在列表里（比如首页）时 at 是 -1，也算离开
  return back && (!kept || left > order.indexOf(kept.link)) ? from : kept
}

export const markText = (page, tr = translator()) => page.tag === tr`附` ? tr`回到附录刚才的位置` : tr`回到 ${page.tag} 刚才的位置`

const KEY = 'zero2ai:lookback'
export const loadMark = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) } catch { return null } }
export const saveMark = (mark) => { try { mark ? sessionStorage.setItem(KEY, JSON.stringify(mark)) : sessionStorage.removeItem(KEY) } catch { /* 存不了就只在这一页有效 */ } }

/** 正文里最外层的一段一段。位置按“第几段”记，不按像素，因为图是后来才长出来的。 */
function blocks() {
  const doc = document.querySelector('.vp-doc')
  if (!doc) return []
  return [...(doc.children.length === 1 ? doc.children[0] : doc).children]
}
/** 屏幕顶上被导航条挡住多高：电脑上是顶部导航，手机上是“回到顶部”那一条。 */
const navHeight = () => ['.VPNav', '.VPLocalNav'].reduce((h, name) => {
  const el = document.querySelector(name), css = el && getComputedStyle(el)
  return el?.offsetHeight && ['fixed', 'sticky'].includes(css.position) ? Math.max(h, (parseFloat(css.top) || 0) + el.offsetHeight) : h
}, 0)

/** 现在读到哪了：屏幕最上面那一段是第几段，离屏幕顶多远。 */
export function spotNow() {
  const top = navHeight(), list = blocks(), i = list.findIndex((el) => el.getBoundingClientRect().bottom > top + 8)
  return i < 0 ? null : { block: i, offset: Math.round(list[i].getBoundingClientRect().top) }
}

/** 把 el 按在离屏幕顶 offset 的地方。上面的图陆续加载会把它顶下去，所以多按一会儿；读者一动就松手。 */
function hold(el, offset, ms = 2000) {
  const until = performance.now() + ms, moves = ['wheel', 'touchstart', 'pointerdown', 'keydown']
  let on = true
  const stop = () => { on = false; moves.forEach((m) => removeEventListener(m, stop)) }
  moves.forEach((m) => addEventListener(m, stop, { passive: true }))
  const step = () => {
    if (!on || !el.isConnected) return stop()
    const off = el.getBoundingClientRect().top - offset
    if (Math.abs(off) > 1) scrollBy({ top: off, behavior: 'instant' })
    if (performance.now() < until) requestAnimationFrame(step); else stop()
  }
  requestAnimationFrame(step)
}
export function holdSpot(spot) {
  const el = blocks()[spot?.block]
  if (el) hold(el, spot.offset)
}
export function holdAnchor(id) {
  const el = id && document.getElementById(id)
  if (el) hold(el, navHeight() + 20)
}
