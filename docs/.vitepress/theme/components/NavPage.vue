<script setup>
// 顶栏上的“这一页”，在目录左边，点开是这一页的小节。
// 窄于 960px 时顶栏会跟着页面滚走，改用 VitePress 自带的那一条（顶栏下面，一直停在屏幕顶上）。
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { getScrollOffset, useData } from 'vitepress'
import { useLocalNav } from 'vitepress/theme'
import { useDropdown } from '../dropdown.js'
import { useLang } from '../i18n.js'

const { theme } = useData()
const { tr } = useLang()
const { headers } = useLocalNav()
const { root, button, open, onBlur } = useDropdown()

// 正在读哪一节：标题已经到了屏幕顶上的最后一个。到了页底就算最后一节，它可能短得够不到顶
const here = ref('')
let raf = 0
const look = () => {
  raf = 0
  const line = getScrollOffset() + 4, all = headers.value
  const bottom = scrollY > 0 && Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight
  const now = bottom ? all.at(-1) : all.findLast((h) => h.element.getBoundingClientRect().top <= line)
  here.value = now?.link ?? ''
}
const later = () => { raf ||= requestAnimationFrame(look) }

watch(headers, () => nextTick(later))
onMounted(() => {
  addEventListener('scroll', later, { passive: true })
  addEventListener('resize', later)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  removeEventListener('scroll', later)
  removeEventListener('resize', later)
})
</script>

<template>
  <div v-if="headers.length > 1" ref="root" class="az-toc az-page" @focusout="onBlur">
    <button ref="button" type="button" class="az-toc-btn" :aria-expanded="open" aria-controls="az-page-panel" @click="open = !open">
      {{ theme.outline.label }} <span aria-hidden="true">{{ open ? '▴' : '▾' }}</span>
    </button>
    <div v-if="open" id="az-page-panel" class="az-toc-panel">
      <ul>
        <li v-for="h in headers" :key="h.link">
          <a class="az-toc-item" :class="{ 'is-here': h.link === here }" :href="h.link" :aria-current="h.link === here ? 'location' : undefined" @click="open = false">
            <span class="az-toc-title">{{ h.title }}</span>
            <small v-if="h.link === here">{{ tr`在读` }}</small>
          </a>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.az-page .az-toc-panel { width: 300px; }
.az-page ul { padding: 0; }
.az-page .az-toc-item { padding: 0 12px; border: 1px solid var(--az-line-strong); border-radius: 8px; font-weight: 500; }
.az-page .az-toc-item:hover, .az-page .is-here { border-color: var(--vp-c-brand-1); }
@media (max-width: 959px) { .az-page { display: none; } }
</style>
