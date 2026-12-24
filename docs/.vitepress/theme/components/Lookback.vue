<script setup>
// 往回翻以后，屏幕底下出现的“回到 1.7 刚才的位置”。规则在 lookback.js。
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter, withBase } from 'vitepress'
import { holdAnchor, holdSpot, loadMark, markText, nextMark, pagesOf, saveMark, spotNow } from '../lookback.js'
import { useLang } from '../i18n.js'

const { roadmap, tr } = useLang()
const pages = computed(() => pagesOf(roadmap.value)), order = computed(() => pages.value.map((p) => p.link))
const route = useRoute(), router = useRouter()
// 路由里的网址带 base，可能还带 .html；换成 roadmap 里的写法
const linkOf = (path) => pages.value.find((p) => withBase(p.link) === path.replace(/\.html$/, ''))?.link ?? path
const here = computed(() => linkOf(route.path))

const mark = ref(null)
const page = computed(() => (order.value.includes(here.value) && pages.value.find((p) => p.link === mark.value?.link)) || null)
const set = (m) => { mark.value = m; saveMark(m) }

// 一直记着每一页读到哪，换页时才来得及：那时旧的那一页已经不在了
const spots = {}
let returning = null, raf = 0
const note = () => { cancelAnimationFrame(raf); raf = 0; const spot = spotNow(); if (spot) spots[here.value] = spot }
const later = () => { raf ||= requestAnimationFrame(note) }

watch(() => route.path, (to, from) => {
  cancelAnimationFrame(raf)
  raf = 0
  const old = linkOf(from), now = linkOf(to), back = returning
  returning = null
  set(nextMark(mark.value, { link: old, block: 0, offset: 0, ...spots[old] }, now, order.value))
  if (back?.link === now) holdSpot(back)
  else anchor()
}, { flush: 'post' })

function goBack() {
  returning = mark.value
  router.go(withBase(mark.value.link))
}

const anchor = () => holdAnchor(decodeURIComponent((route.hash || location.hash).slice(1)))
onMounted(() => {
  anchor() // 从别处直接打开某一小节的链接
  const old = loadMark()
  if (old && order.value.indexOf(here.value) < order.value.indexOf(old.link)) mark.value = old
  addEventListener('scroll', later, { passive: true })
  addEventListener('click', note, { capture: true })
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  removeEventListener('scroll', later)
  removeEventListener('click', note, { capture: true })
})
</script>

<template>
  <div v-if="page" class="az-back">
    <button type="button" class="az-back-go" @click="goBack">← {{ markText(page, tr) }}</button>
    <button type="button" class="az-back-no" :aria-label="tr`不用回去了`" @click="set(null)">×</button>
  </div>
</template>
