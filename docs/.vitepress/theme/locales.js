// 三种语言：中文是原文，放在网址的根目录；英语、日语是机器翻译，放在 /en/ 和 /ja/。
// 界面上的字和学习地图的译文在 locales.json，钥匙是中文原句。互动图里的在 demos/i18n/。
import { translator } from '../../../demos/i18n/index.js'
import ui from './locales.json'

const trs = { root: translator(), en: translator(ui.en), ja: translator(ui.ja) }
export const inLang = (lang) => trs[lang] ?? trs.root

export const linkIn = (lang, link) => (lang === 'root' ? link : `/${lang}${link}`)
/** 'en/01-numpy.md' 或 '/en/01-numpy' → 中文的那一页 */
export const originalOf = (path) => path.replace(/^(\/?)(en|ja)\//, '$1')

/** 学习地图换成某种语言：字换掉，链接指向那种语言的页面 */
export function localRoadmap(roadmap, lang) {
  if (lang === 'root') return roadmap
  const tr = inLang(lang)
  const item = (it) => ({
    ...it,
    ...Object.fromEntries(['short', 'tag', 'title', 'sub'].filter((k) => it[k]).map((k) => [k, tr(it[k])])),
    ...(it.link && { link: linkIn(lang, it.link) }),
    ...(it.children && { children: it.children.map(item) }),
    ...(it.extra && { extra: item(it.extra) })
  })
  return roadmap.map((stage) => ({ ...item(stage), items: stage.items.map(item) }))
}
