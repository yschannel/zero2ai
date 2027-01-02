<script setup>
// 顶部导航里的目录，点开是一个面板。
// 内容和首页学习地图一样，都来自 roadmap.js。
import { computed, ref, watch } from 'vue'
import { useRoute, withBase } from 'vitepress'
import { useDropdown } from '../dropdown.js'
import { useLang } from '../i18n.js'
import { canRead, statusLabel } from '../roadmap.js'

const route = useRoute()
const { roadmap, tr } = useLang()
const path = computed(() => route.path.replace(/\.html$/, ''))
const subs = (it) => [...(it.children ?? []), ...(it.extra ? [it.extra] : [])].filter(canRead)
// 还没开始写的条目没有 link
const isPage = (p) => !!p.link && withBase(p.link) === path.value
const isHere = (it) => canRead(it) && [it, ...subs(it)].some(isPage)

const { root, button, open, onBlur } = useDropdown()

// 每个阶段单独展开。打开目录时，只展开正在读的那个阶段，方便往回翻
const reading = () => roadmap.value.map((st) => st.items.some(isHere))
const expanded = ref(reading())
const toggle = (i) => { expanded.value[i] = !expanded.value[i] }
watch([open, path], () => { expanded.value = reading() })
</script>

<template>
  <div ref="root" class="az-toc" @focusout="onBlur">
    <button ref="button" type="button" class="az-toc-btn" :aria-expanded="open" aria-controls="az-toc-panel" @click="open = !open">
      {{ tr`目录` }} <span aria-hidden="true">{{ open ? '▴' : '▾' }}</span>
    </button>
    <div v-if="open" id="az-toc-panel" class="az-toc-panel">
      <section v-for="(st, i) in roadmap" :key="st.title" class="az-toc-stage">
        <button type="button" class="az-toc-head" :class="{ 'is-todo': st.status === 'todo' }" :aria-expanded="expanded[i]" @click="toggle(i)">
          <b>{{ i }}</b>
          <span>{{ st.title }}</span>
          <small v-if="st.items.some(isHere)" class="is-here">{{ tr`在读` }}</small>
          <small v-else-if="st.status === 'todo'">{{ tr(statusLabel.todo) }}</small>
          <small aria-hidden="true">{{ expanded[i] ? '▴' : '▾' }}</small>
        </button>
        <ul v-if="expanded[i]">
          <li v-for="it in st.items" :key="it.title" :class="{ 'is-here': isHere(it) }">
            <component
              :is="canRead(it) ? 'a' : 'span'"
              class="az-toc-item"
              :class="{ 'is-here': isPage(it) }"
              :href="canRead(it) ? withBase(it.link) : undefined"
              :aria-current="isPage(it) ? 'page' : undefined"
              @click="canRead(it) && (open = false)"
            >
              <i class="az-dot" :class="`is-${it.status}`" :title="tr(statusLabel[it.status])"></i>
              <span class="az-toc-tag">{{ it.tag }}</span>
              <span class="az-toc-title">{{ it.title }}</span>
              <small v-if="isPage(it)">{{ tr`在读` }}</small>
            </component>
            <ul v-if="isHere(it) && subs(it).length" class="az-toc-subs">
              <li v-for="p in subs(it)" :key="p.link">
                <a class="az-toc-item" :class="{ 'is-here': isPage(p) }" :href="withBase(p.link)" :aria-current="isPage(p) ? 'page' : undefined" @click="open = false">
                  <span class="az-toc-tag">{{ p.tag }}</span>
                  <span class="az-toc-title">{{ p.title }}</span>
                  <small v-if="isPage(p)">{{ tr`在读` }}</small>
                </a>
              </li>
            </ul>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
