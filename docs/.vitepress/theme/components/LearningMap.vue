<script setup>
import { ref } from 'vue'
import { withBase } from 'vitepress'
import { roadmap, statusLabel } from '../roadmap.js'

// 正在更新的阶段默认展开，其余收起
const open = ref(roadmap.map((s) => s.status === 'doing'))
const toggle = (i) => { open.value[i] = !open.value[i] }
</script>

<template>
  <section id="map" class="az-map">
    <p class="az-kicker">学习地图</p>
    <h2 class="az-map-title">从地基到 CS336</h2>
    <div class="az-legend">
      <span><i class="az-dot is-done"></i>{{ statusLabel.done }}</span>
      <span><i class="az-dot is-doing"></i>{{ statusLabel.doing }}</span>
      <span><i class="az-dot is-todo"></i>{{ statusLabel.todo }}</span>
    </div>

    <div class="az-stages">
      <div v-for="(st, i) in roadmap" :key="st.tag" class="az-stage" :class="`is-${st.status}`">
        <button type="button" class="az-stage-head" :aria-expanded="open[i]" @click="toggle(i)">
          <span class="az-stage-tag">{{ st.tag }}</span>
          <span class="az-stage-text">
            <span class="az-stage-title">{{ st.title }}</span>
            <span class="az-stage-sub">{{ st.sub }}</span>
          </span>
          <span class="az-stage-status"><i class="az-dot" :class="`is-${st.status}`"></i>{{ statusLabel[st.status] }}</span>
          <span class="az-stage-chev" aria-hidden="true">{{ open[i] ? '收起 ▴' : '展开 ▾' }}</span>
        </button>
        <div v-if="open[i]" class="az-items">
          <component
            :is="it.link ? 'a' : 'div'"
            v-for="it in st.items"
            :key="it.title"
            class="az-item"
            :class="{ 'is-link': it.link }"
            :href="it.link ? withBase(it.link) : undefined"
          >
            <span class="az-item-top">
              <span class="az-item-tag">{{ it.tag }}</span>
              <i class="az-dot" :class="`is-${it.status}`" :title="statusLabel[it.status]"></i>
            </span>
            <span class="az-item-title">{{ it.title }}</span>
          </component>
        </div>
      </div>
    </div>
  </section>
</template>
