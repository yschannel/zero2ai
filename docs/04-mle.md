---
title: 最大似然
description: banana 的第四个秘密：训练，就是让看到的数据概率最大。
pageClass: az-chapter
aside: false
prev:
  text: 3.7 动手写梯度
  link: /03-7-practice
next:
  text: 4.1 似然
  link: /04-1-likelihood
---

<Say who="hitomi" name="Hitomi" text="交叉熵和平方误差，看着毫不相干。在我眼里，它们出自同一个式子。" />

<p class="az-kicker">第 4 章</p>

# 最大似然

banana 的第四个秘密：<mark>训练，就是找一组参数，让看到的数据概率最大。</mark>

<Brief
  what-title="这一章讲什么"
  what="从抛硬币出发，推导交叉熵和平方误差。"
  why="任务不同，损失函数也不同。最大似然是推导它们的方法。"
  can="推导一个损失函数，并说明训练在最大化什么。"
/>

从硬币到损失函数，共六节：

<SubPages link="/04-mle" />
