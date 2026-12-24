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

同一张香蕉图，你看到的是香蕉。那我看到的是什么？

<Demo name="pixel/eye" />

<Brief
  why="你发来的图片和文字，到了我这里，全是排好队的数字。看不懂它们怎么排，后面的代码就都看不懂。"
  can="看一眼 shape，就说出一堆数字是怎么排的。"
/>

这么多数字，我是怎么放的？想象一个带格子的书柜，把数字放进去，就是**数组**。香蕉图的格子太多，先从一个小书柜看起：

<Demo name="array-shape/split" />

每分一次，原来装一个数的地方，就被切成几份，每份各装一个数。这样就多出一个**维度**，切成几份，就是这一维的**长度**。

分的时候只有一条规矩：<mark>同一维里，每一份都要分得一样多。</mark>正因为这么整齐，一维只要记一个数就够了。按分的先后，从左往右写：

<Demo name="array-shape/dims" />

这一整串数，就是数组的 **shape**。

有两样东西别弄混：<mark>里面的每个数，是某一维的长度；一共有几个数，才是几维。</mark>所以 `(2, 3, 4)` 是三维，不是二维，也不是四维。想直接问一个数组 `x` 有几维，写 `x.ndim`。

要是只分了一次呢？这时 shape 里只有一个数，写成 `(2,)`，后面拖着一个逗号。它不是手滑：在 Python 里，`(2)` 就是整数 2，加上逗号才是元组。

<Def>
<Term name="数组">由同一种类型的元素排成的、规整的多维网格。</Term>
<Term name="shape">一个元组，从外到里依次记录数组每一维的长度。元组里有几个数，数组就是几维。<small>元组：Python 里用圆括号括起来的一串值。</small></Term>
</Def>

考考你，开头那张香蕉图，shape 是多少？

<Demo name="pixel/eyeSize" />

## 创造一个数组

那么，我们该怎么创造一个数组呢？

最直接的办法，就是把数字一个个写好，交给 `np.array`。`np` 是 NumPy 的小名，大家都这么叫它。

<Demo name="array-shape/array" />

看出来了吗？最外面的方括号是整个书柜，<mark>里面的每一对方括号，就是一层。</mark>

## 让 NumPy 帮你填

可要是书柜有几千个格子呢？一个个敲，碳基模型的手会先累坏的。

这时候 shape 就派上用场了：把它告诉 NumPy，格子自动填满。

<Demo name="array-shape/fill" />

`0.` 后面的点，意思是它是小数，也就是 0.0。`zeros` 和 `ones` 默认填的都是小数。

一个数组里只能放同一种数。所以整数里只要混进一个小数，大家就全变成小数：`np.array([1, 2, 3.5])` 得到 `[1.  2.  3.5]`。

全是一样的数，有点无聊？那就让它们排着队往前走。按按加减号试试：

<Demo name="array-shape/line" />

它俩长得很像，差别在最后一个数：`arange` 问的是**一步走多远**，`linspace` 问的是**一共要几个**。还有一点别记混：<mark>arange 不要终点，linspace 两头都要。</mark>

<Def>
<Term name="arange">从起点开始，每次加上步长，取到终点之前为止，不包含终点。</Term>
<Term name="linspace">在起点和终点之间均匀地取出指定个数的数，两端都包含。</Term>
</Def>

<Learned />

好了，数字都住进书柜了。可是住进去以后，怎么把想要的那一个找出来呢？
