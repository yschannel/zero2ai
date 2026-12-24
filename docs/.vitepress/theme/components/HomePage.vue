<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import LearningMap from './LearningMap.vue'

const banana = ref(null)
let cleanup = null
onMounted(async () => {
  const { mount } = await import('../../../../demos/banana/view.js')
  if (banana.value) cleanup = mount(banana.value)
})
onBeforeUnmount(() => { if (cleanup) cleanup() })
</script>

<template>
  <div class="az-home">
    <section class="az-hero">
      <div class="az-hero-main">
        <h1 class="az-hero-title">从一根香蕉<br>学 AI 底层</h1>
        <p class="az-hero-lead">这根香蕉，在 AI 眼里是一堆数字。看懂它们，再不调包，一步步手写出会认香蕉、会说话的模型。</p>
        <div class="az-actions">
          <a class="az-btn is-primary" :href="withBase('/01-numpy')">从第 1 章开始 →</a>
          <a class="az-btn" href="#map">看看路线 ↓</a>
        </div>
        <p class="az-hero-need">会写循环、学过求导，就能开始</p>
      </div>
      <div ref="banana" class="az-banana" role="img" aria-label="一根黄香蕉，从尾巴开始碎成像素方块，再化成往下滴的绿色数字"></div>
    </section>

    <LearningMap />

    <section class="az-about">
      <div class="az-zero">
        <h2 class="az-zero-title">需要先会什么？</h2>
        <p class="az-zero-array"><span class="az-zero-name">你</span> = <span class="az-g">[1, 1, <span class="az-zero-off">0, 0</span>]</span></p>
        <p class="az-zero-legend">1 = 需要，0 = 不会也行</p>
        <ul class="az-zero-list">
          <li><b>1</b><span>能用一种编程语言写出循环和函数</span></li>
          <li><b>1</b><span>学过微积分和线性代数<small>导数、偏导数、矩阵乘法；忘了大半也没关系，用到时会从头讲</small></span></li>
          <li class="is-off"><b>0</b><span>会 NumPy</span></li>
          <li class="is-off"><b>0</b><span>学过机器学习</span></li>
        </ul>
      </div>

      <aside class="az-card">
        <p class="az-card-cmd"><span class="az-g">$</span> whoami</p>
        <div class="az-card-who">
          <img :src="withBase('/avatar.jpg')" alt="Kagami 的头像" width="64" height="64" />
          <div>
            <p class="az-card-name">Kagami</p>
            <p class="az-card-meta">北邮 CS 在读 · 推导爱好者</p>
          </div>
        </div>
        <p class="az-card-quote">理解 AI，也是在理解我们自己。</p>
        <a class="az-card-link" href="https://github.com/yschannel" target="_blank" rel="noopener">找到我 →</a>
      </aside>
    </section>
  </div>
</template>
