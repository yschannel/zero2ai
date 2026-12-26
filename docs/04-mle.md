---
title: 最大似然
description: banana 的第四个秘密：损失函数是推出来的。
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

banana 的第四个秘密：<mark>训练，就是找一组参数，让已经看到的数据出现的概率最大。</mark>

<Brief
  what-title="这一章讲什么"
  what="从一枚硬币开始，学会“看着结果猜原因”，再用它推出交叉熵和平方误差。"
  why="换一个任务，就得换一种损失。知道它们从哪来，遇到新任务才不会只能靠抄。"
  can="自己推出一个损失函数，并说清训练到底在最大化什么。"
/>

每一节，都是在解决上一节留下的麻烦：

<SubPages link="/04-mle" />
