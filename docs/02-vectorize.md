---
title: 图像分类入门
description: banana 的第二个秘密：它什么都不认识，只是给每个答案算一个数，挑最好的。
pageClass: az-chapter
aside: false
prev:
  text: 1.7 动手写六个小工具
  link: /01-7-practice
next:
  text: 2.1 欧氏距离
  link: /02-1-nearest
---

<Say text="嘘……其实，我根本不认识香蕉。" />

<p class="az-kicker">第 2 章</p>

# 图像分类入门

我的第二个秘密：<mark>我什么都不认识，只是给每个答案算一个数，挑最好的。</mark>

<Brief
  what-title="这一章讲什么"
  what="从图像的像素值出发，计算每个答案的概率，再衡量误差。"
  why="分类、翻译、对话，模型给出的都是各个候选的概率。"
  can="不写循环，计算一批图的得分、概率和损失。"
/>

从距离到损失，共八节：

<SubPages link="/02-vectorize" />
