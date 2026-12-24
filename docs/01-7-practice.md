---
title: 动手写六个小工具
description: 一直是 banana 在算，这次换你来写，当场跑测试。
pageClass: az-chapter
aside: false
goals:
  - "先说出结果的 shape，再动手写"
  - "测试没过的时候，看懂它在说什么"
prev:
  text: 1.6 广播
  link: /01-6-broadcast
next:
  text: 附：零碎但有用的
  link: /01-8-extra
---

<p class="az-kicker">1.7</p>

# 动手写六个小工具

前面六节，一直是我在算，你在看。现在反过来：**你来写，我来检查。**

一共六个小工具，每个只有一行。动手之前先想一想：<mark>shape 要从什么变成什么？</mark>

<Demo name="practice/workshop" />

填错了也没关系，每一种填法我都真的跑过，会告诉你错在哪。

<Kagami>

我写过一个很像最后一题的函数，本该一层一层地算，却忘了写 `axis`，第一道测试居然过了。因为那道题只有一层，整体算和按层算，结果一样。换成两层，马上就露馅。所以现在我写测试，至少放两层。

</Kagami>

六个都通过了？这就是你自己写的第一份 NumPy 代码：

<Demo name="practice/takeaway" />

<Learned />

第 1 章到这里就讲完了。现在给你一张图，你能裁、能抠、能换队形、能压扁，还能调亮。可是，怎么从一堆数字里看出来，这是一根香蕉呢？
