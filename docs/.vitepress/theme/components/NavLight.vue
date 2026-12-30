<script setup>
// 顶栏上的明暗切换，窄于 1280px 时用，排在目录左边；再宽就用 VitePress 自带的开关。
import { inject, ref, watchPostEffect } from 'vue'
import { useData } from 'vitepress'

const { isDark, theme } = useData()
const toggle = inject('toggle-appearance', () => { isDark.value = !isDark.value })

// 构建时不知道读者用的是哪种模式，等页面挂载后再写按钮的说明
const label = ref('')
watchPostEffect(() => { label.value = isDark.value ? theme.value.lightModeSwitchTitle : theme.value.darkModeSwitchTitle })
</script>

<template>
  <button type="button" class="az-light" :title="label" :aria-label="label" @click="toggle">
    <span class="vpi-sun" aria-hidden="true"></span>
    <span class="vpi-moon" aria-hidden="true"></span>
  </button>
</template>

<style scoped>
.az-light { display: flex; flex-shrink: 0; align-items: center; justify-content: center; width: 44px; height: var(--vp-nav-height); font-size: 20px; color: var(--vp-c-text-1); cursor: pointer; }
/* 画的是点了以后会变成什么：深色时是太阳，日间时是月亮 */
.vpi-sun, .dark .vpi-moon { display: none; }
.dark .vpi-sun { display: inline-block; }
@media (min-width: 1280px) { .az-light { display: none; } }
</style>
