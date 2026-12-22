<script setup>
import { ref } from 'vue'
import { withBase } from 'vitepress'
import { curvePath, placeOnCurve } from '../lossCurve.js'
import { canRead, roadmap, statusLabel } from '../roadmap.js'

// 正在更新的阶段默认展开，其余收起
const open = ref(roadmap.map((s) => s.status === 'doing'))
const toggle = (i) => { open.value[i] = !open.value[i] }

const { stages, dots, doneTo, current } = placeOnCurve(roadmap)
const at = (d) => ({ left: `${d.x}%`, top: `${d.y}%` })
</script>

<template>
  <section id="map" class="az-map">
    <h2 class="az-map-title">学习地图</h2>
    <div class="az-legend">
      <span><i class="az-dot is-done"></i>{{ statusLabel.done }}</span>
      <span><i class="az-dot is-doing"></i>{{ statusLabel.doing }}</span>
      <span><i class="az-dot is-todo"></i>{{ statusLabel.todo }}</span>
    </div>

    <!-- 曲线里的信息下面的清单都有，读屏软件跳过它 -->
    <div class="az-curve" aria-hidden="true">
      <div class="az-curve-plot">
        <span v-for="s in stages.slice(1)" :key="s.short" class="az-curve-split" :style="{ left: `${s.x}%` }"></span>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path :d="curvePath()" />
          <path v-if="doneTo" class="is-done" :d="curvePath(doneTo)" />
        </svg>
        <i v-for="(d, i) in dots" :key="i" class="az-curve-dot" :class="`is-${d.status}`" :style="at(d)"></i>
        <span v-if="current" class="az-curve-now" :style="at(current)">正在写：{{ current.tag }}</span>
        <span class="az-curve-axis">loss ↓</span>
      </div>
      <div class="az-curve-stages">
        <span v-for="(s, i) in stages" :key="s.short" :class="`is-${s.status}`" :style="{ left: `${s.x}%` }"><b>{{ i }}</b><em>{{ s.short }}</em></span>
      </div>
    </div>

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
