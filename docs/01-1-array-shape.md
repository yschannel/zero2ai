---
title: 数组和 shape
description: 数字是怎么排队的？点几下书柜就明白了。
pageClass: az-chapter
aside: false
goals:
  - "看到 shape，说出书柜有几层、每层几格"
  - "用 np.array 写出一个数组"
  - "分清 arange 和 linspace，哪个不要终点"
prev:
  text: 第 1 章 NumPy 入门
  link: /01-numpy
next:
  text: 1.2 按位置取数
  link: /01-2-indexing
---

<p class="az-kicker">1.1</p>

# 数组和 shape

把数字放进一个带格子的书柜，就是**数组**。

<Demo name="array-shape/split" />

每分一次，就多出一个**维度**；分成几份，就是这一维的**长度**。

分的时候只有一条规矩：<mark>同一维里，每一份都要分得一样多。</mark>正因为这么整齐，描述它才特别省事，每一维只要记一个数：2 层，每层 3 格，每格 4 小格，写成 `(2, 3, 4)`。

这串数，就是它的 **shape**。

<Def>
<Term name="数组">由同一种类型的元素排成的、规整的多维网格。</Term>
<Term name="shape">一个元组，从外到里依次记录数组每一维的长度。元组里有几个数，数组就是几维。<small>元组：Python 里用圆括号括起来的一串值。</small></Term>
</Def>

## 创造一个数组

那么，我们该怎么创造一个数组呢？

最直接的办法，就是把数字一个个写好，交给 `np.array`。`np` 是 NumPy 的小名，大家都这么叫它。

<Demo name="array-shape/array" />

看出来了吗？最外面的方括号是整个书柜，<mark>里面的每一对方括号，就是一层。</mark>

## 让 NumPy 帮你填

可要是书柜有几千个格子呢？一个个敲，碳基模型的手会先累坏的。

这时候 shape 就派上用场了：把它告诉 NumPy，格子自动填满。

<Demo name="array-shape/fill" />

全是一样的数，有点无聊？那就让它们排着队往前走。按按加减号试试：

<Demo name="array-shape/line" />

它俩长得很像，差别在最后一个数：`arange` 问的是**一步走多远**，`linspace` 问的是**一共要几个**。还有一点别记混：<mark>arange 不要终点，linspace 两头都要。</mark>

<Def>
<Term name="arange">从起点开始，每次加上步长，取到终点之前为止，不包含终点。</Term>
<Term name="linspace">在起点和终点之间均匀地取出指定个数的数，两端都包含。</Term>
</Def>

<Learned />

好了，数字都住进书柜了。可是住进去以后，怎么把想要的那一个找出来呢？
