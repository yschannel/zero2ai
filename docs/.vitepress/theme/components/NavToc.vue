<script setup>
// 顶部导航里的目录。电脑上是下拉框，手机上（screenMenu）直接铺在菜单里。
// 内容和首页学习地图一样，都来自 roadmap.js。
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, withBase } from 'vitepress'
import { canRead, roadmap, statusLabel } from '../roadmap.js'

defineProps({ screenMenu: { type: Boolean, default: false } })

const route = useRoute()
const path = computed(() => route.path.replace(/\.html$/, ''))
const isHere = (it) => canRead(it) && [it, ...[...(it.children ?? []), it.extra ?? {}].filter(canRead)].some((p) => withBase(p.link) === path.value)

const root = ref(null)
const button = ref(null)
const open = ref(false)

// 每个阶段单独展开，默认全部收起；目录关掉再打开，也回到全部收起
const expanded = ref(roadmap.map(() => false))
const toggle = (i) => { expanded.value[i] = !expanded.value[i] }
watch(open, (v) => { if (!v) expanded.value = roadmap.map(() => false) })

const closeScreen = inject('close-screen', () => {})
const close = () => { open.value = false; closeScreen() }
watch(() => route.path, () => { open.value = false })

// 点到外面、按 Esc、焦点离开时收起
const onPointer = (e) => { if (!root.value?.contains(e.target)) open.value = false }
const onKey = (e) => {
  if (e.key !== 'Escape' || !open.value) return
  open.value = false
  button.value?.focus()
}
const onBlur = (e) => { if (e.relatedTarget && !root.value.contains(e.relatedTarget)) open.value = false }
onMounted(() => {
  document.addEventListener('pointerdown', onPointer)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onPointer)
  document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <div ref="root" class="az-toc" :class="{ 'is-screen': screenMenu }" @focusout="onBlur">
    <button v-if="!screenMenu" ref="button" type="button" class="az-toc-btn" :aria-expanded="open" aria-controls="az-toc-panel" @click="open = !open">
      目录 <span aria-hidden="true">{{ open ? '▴' : '▾' }}</span>
    </button>
    <div v-if="screenMenu || open" :id="screenMenu ? undefined : 'az-toc-panel'" class="az-toc-panel">
      <section v-for="(st, i) in roadmap" :key="st.title" class="az-toc-stage">
        <button type="button" class="az-toc-head" :class="{ 'is-todo': st.status === 'todo' }" :aria-expanded="expanded[i]" @click="toggle(i)">
          <b>{{ i }}</b>
          <span>{{ st.title }}</span>
          <small v-if="st.items.some(isHere)" class="is-here">在读</small>
          <small v-else-if="st.status === 'todo'">{{ statusLabel.todo }}</small>
          <small aria-hidden="true">{{ expanded[i] ? '▴' : '▾' }}</small>
        </button>
        <ul v-if="expanded[i]">
          <li v-for="it in st.items" :key="it.title">
            <component
              :is="canRead(it) ? 'a' : 'span'"
              class="az-toc-item"
              :class="{ 'is-here': isHere(it) }"
              :href="canRead(it) ? withBase(it.link) : undefined"
              :aria-current="isHere(it) ? 'page' : undefined"
              @click="canRead(it) && close()"
            >
              <i class="az-dot" :class="`is-${it.status}`" :title="statusLabel[it.status]"></i>
              <span class="az-toc-tag">{{ it.tag }}</span>
              <span class="az-toc-title">{{ it.title }}</span>
              <small v-if="isHere(it)">在读</small>
            </component>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
