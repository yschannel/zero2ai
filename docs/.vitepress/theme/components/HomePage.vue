<script setup>
import { withBase } from 'vitepress'
import LearningMap from './LearningMap.vue'
</script>

<template>
  <div class="az-home">
    <section class="az-hero">
      <div class="az-hero-main">
        <p class="az-prompt"><span class="az-g">kagami@bupt</span> <span class="az-b">~</span> $ cat stage0.md</p>
        <h1 class="az-hero-title">零基础学 AI 底层<span class="az-cursor" aria-hidden="true"></span></h1>
        <p class="az-hero-sub">不调包，从 NumPy 一路手写到回归。</p>

        <div class="az-zero">
          <p class="az-kicker">如何定义“零基础”？</p>
          <ul class="az-checklist">
            <li class="is-yes">能用一种编程语言写出循环和函数</li>
            <li class="is-yes">学过微积分（导数、偏导数）和线性代数（矩阵乘法）；忘了大半也没关系，用到时会从头讲</li>
            <li class="is-no">不要求会 NumPy</li>
            <li class="is-no">不要求学过机器学习</li>
          </ul>
        </div>

        <div class="az-actions">
          <a class="az-btn is-primary" :href="withBase('/01-numpy-shape')">从第 1 页开始 →</a>
          <a class="az-btn" href="#map">看学习地图</a>
        </div>
      </div>

      <aside class="az-card">
        <p class="az-card-cmd"><span class="az-g">$</span> whoami</p>
        <div class="az-card-who">
          <img :src="withBase('/avatar.jpg')" alt="Kagami 的头像" width="64" height="64" />
          <div>
            <p class="az-card-name">Kagami</p>
            <p class="az-card-meta">北邮 CS 在读 · 正在从地基开始学 AI</p>
          </div>
        </div>
        <p class="az-card-quote">理解 AI，也是在理解我们自己。</p>
        <a class="az-card-link" href="https://github.com/yschannel" target="_blank" rel="noopener">找到我 →</a>
      </aside>
    </section>

    <LearningMap />
  </div>
</template>
