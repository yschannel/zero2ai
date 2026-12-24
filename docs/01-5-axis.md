---
title: 沿着一个方向算
description: 把一整排数压成一个。
pageClass: az-chapter
aside: false
goals:
  - "看到 axis=0 或 axis=1，说出往哪个方向压"
  - "不画图，直接说出压完以后的 shape"
  - "说清 keepdims 留下的那个 1 有什么用"
prev:
  text: 1.4 数组变形
  link: /01-4-reshape
next:
  text: 1.6 广播
  link: /01-6-broadcast
---

<p class="az-kicker">1.5</p>

# 沿着一个方向算

把香蕉拍扁，会剩下什么？往下拍，和往右拍，剩下的一样吗？

<Demo name="reduce/squash" />

<Brief
  why="一张图几百个数，看不过来。求总和、求平均、找最大，都是把一排数压成一个。"
  can="看一眼代码，就知道往哪边压，压完还剩什么 shape。"
/>

## 往哪边压？

回到小书柜 `m`，它的 shape 是 `(3, 4)`。要压扁它，得先告诉我方向，这个方向就叫 **axis**，中文是**轴**：

<Demo name="reduce/press" />

`axis` 后面的数，说的是 shape 里的第几个。<mark>axis=0 压掉第 0 维，axis=1 压掉第 1 维，压掉哪一维，shape 里那个数就消失。</mark>

最容易弄反的是这个：`axis=0` 不是“每一层各加各的”，而是“把层压没”，剩下的是每一列的和。

<Kagami>

`axis` 的方向，我前前后后弄反了三次。后来我不想方向了，只看 shape：想要每一列一个数，就是层数没了，所以是 `axis=0`。写完再对一眼结果的 shape，少的是不是那个数。

</Kagami>

## 三维呢？

三维的书柜，光靠想象很难看出往哪压。好在规矩没变，<mark>只看 shape 就行</mark>。点一个数，把它压掉：

<Demo name="reduce/strike" />

## 不止能加

压成一个数，不一定是加起来。把 `sum` 换掉，`axis` 的规矩一模一样：

<Demo name="reduce/kinds" />

最后那个很常用。[1.3](/01-3-masking#第一步-挨个问) 里问完 `m > 6`，得到的是一堆 True 和 False，<mark>对它求和，就是在数有几个 True</mark>。

<Def>
<Term name="axis（轴）">维度的编号，从 0 开始，也可以用负数从后往前数。沿 axis=k 求和，就是把其他下标固定住，只让第 k 维的下标变化，把这些元素加起来；结果的 shape 里不再有第 k 维。</Term>
<Term name="归约">把一整排数合成一个数的运算，比如 sum、mean、max、min。结果是新的数组，和原数组互不影响。<small>整数求和还是整数，求平均会变成小数。</small></Term>
</Def>

## 压完，还想放回去

压完的结果，常常还要拿回去和原来的书柜一起算。比如想知道每个数占自己这一层的几分之几，就要用 `m` 除以每一层的和。

可是压完只剩一排数，它该对着哪一层？

<Demo name="reduce/keep" />

`keepdims=True` 就是这个意思：<mark>压掉的那一维不删，留一个 1 占住位置。</mark>数还是那几个，只有 shape 不一样。

考考你，不画图，直接看 shape：

<Demo name="reduce/quiz" />

<Def>
<Term name="keepdims">归约时是否保留被压掉的维度。设为 True 时，这些维度的长度变成 1，而不是从 shape 里删去；元素的值和顺序都不变。</Term>
</Def>

回到开头那根香蕉。想知道每一层有多亮，该写哪一个？

<Demo name="reduce/which" />

<Learned />

现在，每层的和是 `(3, 1)`，书柜是 `(3, 4)`。它俩明明不一样大，怎么能放在一起算呢？
