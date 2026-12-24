// 组件里用的语言工具：const { lang, tr, localLink, roadmap } = useLang()
import { computed } from 'vue'
import { useData } from 'vitepress'
import { inLang, linkIn, localRoadmap } from './locales.js'
import { roadmap as original } from './roadmap.js'

export function useLang() {
  const { localeIndex } = useData()
  const maps = {}
  return {
    /** root（中文）、en 或 ja */
    lang: localeIndex,
    /** tr`中文` 或 tr('中文')，给出当前语言的说法 */
    tr: (text, ...values) => inLang(localeIndex.value)(text, ...values),
    /** '/01-numpy' → 当前语言的那一页 */
    localLink: (link) => linkIn(localeIndex.value, link),
    roadmap: computed(() => (maps[localeIndex.value] ??= localRoadmap(original, localeIndex.value)))
  }
}
