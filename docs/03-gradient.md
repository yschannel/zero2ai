---
title: 梯度
description: banana 的第三个秘密：学习，就是沿负梯度更新参数。
pageClass: az-chapter
aside: false
prev:
  text: 2.8 动手写 softmax 和交叉熵
  link: /02-8-practice
next:
  text: 3.1 梯度
  link: /03-1-gradient
---

<Say who="hitomi" name="Hitomi" text="我是 Hitomi，数学专攻。banana 会告诉你怎么做，我让你看见为什么。" />

<p class="az-kicker">第 3 章</p>

# 梯度

banana 的第三个秘密：<mark>学习，就是沿负梯度更新参数。</mark>

<Brief
  what-title="这一章讲什么"
  what="梯度是什么，怎么算，怎么确认算对了。"
  why="模型靠梯度学习，大模型也不例外。"
  can="推出交叉熵的梯度，用一行 NumPy 写出来，再验证它。"
/>

从定义到实现，共七节：

<SubPages link="/03-gradient" />
