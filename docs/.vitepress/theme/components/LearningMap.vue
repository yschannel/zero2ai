<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { curvePath, placeOnCurve, pointAt } from '../lossCurve.js'
import { data as goalsOf } from '../goals.data.js'
import { currentProgress, loadProgress, loadSeen, readerAt, saveProgress, saveSeen, tickCount } from '../progress.js'
import { canRead, roadmap, statusLabel } from '../roadmap.js'

// 正在更新的阶段默认展开，其余收起
const open = ref(roadmap.map((s) => s.status === 'doing'))
const toggle = (i) => { open.value[i] = !open.value[i] }

const { stages, dots, doneTo, current } = placeOnCurve(roadmap)
const at = (d) => ({ left: `${d.x}%`, top: `${d.y}%` })

// 代表读者进度的小香蕉：从上次看到的位置滑到现在的位置。
// 一条没学时是懵的（loss 还很高），学了就笑，滑动时和到终点时最开心
const start = readerAt(roadmap, {})
const me = ref(start)
const ticks = ref(0)
const moving = ref(false)
const mood = computed(() => moving.value || me.value > 0.96 ? 'happy' : ticks.value ? 'smile' : 'dizzy')
const plot = ref(null)
let raf = 0, seen = null

// 站在曲线上；和“正在写”的紫点挨得近时再抬高一点，免得盖住它
const lift = (u) => {
  const near = current ? Math.max(0, 1 - Math.abs(pointAt(u).x - current.x) / 3) : 0
  return { ...at(pointAt(u)), marginTop: `${-6 * near}px` }
}

function rollTo(to) {
  cancelAnimationFrame(raf)
  moving.value = false
  saveSeen(to)
  const from = me.value
  if (from === to) return
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { me.value = to; return }
  const ms = 700 + 6000 * Math.min(0.2, Math.abs(to - from))
  let t0 = 0
  moving.value = true
  const step = (now) => {
    t0 ||= now
    const k = Math.min(1, (now - t0) / ms)
    me.value = k < 1 ? from + (to - from) * k * k * (3 - 2 * k) : to
    if (k < 1) raf = requestAnimationFrame(step)
    else moving.value = false
  }
  raf = requestAnimationFrame(step)
}

function reset() {
  saveProgress({})
  ticks.value = 0
  rollTo(start)
}

onMounted(() => {
  const progress = currentProgress(loadProgress(), goalsOf)
  ticks.value = tickCount(progress)
  const to = readerAt(roadmap, progress)
  me.value = loadSeen() ?? start
  // 滚到看得见曲线时才开始动
  seen = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return
    seen.disconnect()
    rollTo(to)
  }, { threshold: 0.6 })
  seen.observe(plot.value)
})
onBeforeUnmount(() => { cancelAnimationFrame(raf); seen?.disconnect() })
</script>

<template>
  <section id="map" class="az-map">
    <h2 class="az-map-title">学习地图</h2>
    <div class="az-legend">
      <span><i class="az-dot is-done"></i>{{ statusLabel.done }}</span>
      <span><i class="az-dot is-doing"></i>{{ statusLabel.doing }}</span>
      <span><i class="az-dot is-todo"></i>{{ statusLabel.todo }}</span>
      <span><i class="az-nana is-smile"></i>你的进度</span>
    </div>

    <!-- 曲线里的信息下面的清单都有，读屏软件跳过它 -->
    <div class="az-curve" aria-hidden="true">
      <div ref="plot" class="az-curve-plot">
        <span v-for="s in stages.slice(1)" :key="s.short" class="az-curve-split" :style="{ left: `${s.x}%` }"></span>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path :d="curvePath()" />
          <path class="is-me" :d="curvePath(me)" />
          <path v-if="doneTo" class="is-done" :d="curvePath(doneTo)" />
        </svg>
        <i v-for="(d, i) in dots" :key="i" class="az-curve-dot" :class="`is-${d.status}`" :style="at(d)"></i>
        <span v-if="current" class="az-curve-now" :style="at(current)">正在写：{{ current.tag }}</span>
        <i class="az-nana az-curve-me" :class="[`is-${mood}`, { 'is-moving': moving }]" :style="lift(me)"></i>
        <span class="az-curve-axis">loss ↓</span>
      </div>
      <div class="az-curve-stages">
        <span v-for="(s, i) in stages" :key="s.short" :class="`is-${s.status}`" :style="{ left: `${s.x}%` }"><b>{{ i }}</b><em>{{ s.short }}</em></span>
      </div>
    </div>

    <p class="az-me">
      <template v-if="ticks">你已经学会了 {{ ticks }} 条。进度只存在这个浏览器里。<button type="button" @click="reset">清空进度</button></template>
      <template v-else>每页末尾有一份清单，学会一条就打个勾，banana 会跟着往下滑。</template>
    </p>

    <div class="az-stages">
      <div v-for="(st, i) in roadmap" :key="st.title" class="az-stage" :class="`is-${st.status}`">
        <button type="button" class="az-stage-head" :aria-expanded="open[i]" @click="toggle(i)">
          <span class="az-stage-num">{{ i }}</span>
          <span class="az-stage-text">
            <span class="az-stage-title">{{ st.title }}</span>
            <span class="az-stage-sub">{{ st.sub }}</span>
          </span>
          <span class="az-stage-side">
            <span class="az-stage-status">{{ statusLabel[st.status] }}</span>
            <span aria-hidden="true">{{ open[i] ? '收起 ▴' : '展开 ▾' }}</span>
          </span>
        </button>
        <div v-if="open[i]" class="az-items">
          <component
            :is="canRead(it) ? 'a' : 'div'"
            v-for="it in st.items"
            :key="it.title"
            class="az-item"
            :class="{ 'is-link': canRead(it) }"
            :href="canRead(it) ? withBase(it.link) : undefined"
          >
            <i class="az-dot" :class="`is-${it.status}`" :title="statusLabel[it.status]"></i>
            <span class="az-item-tag">{{ it.tag }}</span>
            <span class="az-item-title">{{ it.title }}</span>
            <span v-if="canRead(it)" class="az-item-go">去读 →</span>
          </component>
        </div>
      </div>
    </div>
  </section>
</template>
