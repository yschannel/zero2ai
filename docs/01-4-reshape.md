---
title: 数组变形
description: 一个数都不搬，给它们换个队形。
pageClass: az-chapter
aside: false
goals:
  - "给一堆数换 shape，会用 -1 让 NumPy 自己算"
  - "分清 (4,)、(1, 4) 和 (4, 1)"
  - "说清 reshape 为什么不用搬数字"
prev:
  text: 1.3 筛选和修改
  link: /01-3-masking
next: false
---

<p class="az-kicker">1.4</p>

# 数组变形

香蕉被人打乱了。数字一个没少，顺序也没变，只是下刀的地方不对。你能把它拼回来吗？

<Demo name="reshape/fix" />

<Brief
  why="图片是一张表，可很多模型只收一长排数。喂给它之前，得先把图摊平。"
  can="给一堆数字换个 shape，还知道为什么一个数都不用搬。"
/>

## 换个 shape

回到小书柜。不管它原来是什么队形，`reshape` 都只做三步：<mark>排成一排，均匀切开，摞成新书柜。</mark>

<Demo name="reshape/cut" />

看出来了吗？真正不一样的只有第二步，<mark>shape 说的就是怎么切</mark>。

切要切得匀，还得刚好切完，所以总个数不能变。总个数叫 **size**，把 shape 里的数全乘起来就是它。`(3, 4)` 的 size 是 12，能重新切成 `(2, 6)`，切不成 `(5, 2)`。

## 懒得算，就写 -1

总共 12 个，说好切成 3 段，那每段几个就定了。这种活交给 NumPy，<mark>不想算的那一维写 -1</mark>：

<Demo name="reshape/hole" />

考考你，这样切得成吗？

<Demo name="reshape/quiz" />

<Def>
<Term name="reshape">把元素按最后一维变化最快的顺序依次读出，再按同样的顺序填进新的 shape。新 shape 各维长度的乘积必须等于元素总数；最多有一维可以写成 -1，由其余各维推算。</Term>
<Term name="size">数组里元素的总个数，等于 shape 中各维长度的乘积。</Term>
</Def>

## 一排数，是横的还是竖的？

从 `x` 里拿 4 个数出来，叫它 `v`。它是一行，还是一列？

<Demo name="reshape/direction" />

都不是。<mark>一维的数组没有方向</mark>，要多一维，才分得出横竖。

`None` 就是用来加这一维的：写在哪，哪里就多一个长度为 1 的维度。你在别人的代码里还会见到 `np.newaxis`，它和 `None` 是同一个东西。

书柜也一样能加。shape 里有三个空位，点一个试试：

<Demo name="reshape/insert" />

多一个 1，数字一个没多，那加它干什么？先记着，1.6 的广播全靠它。

<Def>
<Term name="行向量、列向量">shape 为 (1, n) 和 (n, 1) 的二维数组。shape 为 (n,) 的一维数组两者都不是。</Term>
<Term name="None"><code>np.newaxis</code> 的别名，写在方括号里，会在对应的位置插入一个长度为 1 的维度。<code>np.expand_dims</code> 做的是同一件事，用 axis 说明插在哪。</Term>
</Def>

## 为什么不用搬数字？

上一页说过，切片是在书柜上开一扇窗。那 `reshape` 呢？改了变形以后的 `b`，原来的 `x` 会怎样？

<Guess name="reshape/share">

`x` 也变了，说明它俩用的是同一批数。可 `x` 还是一排，说明<mark>数是共用的，shape 各有各的</mark>。

</Guess>

<Kagami>

这题我当时猜错了。我以为 `b` 变成了几层，`x` 也会跟着变成几层。其实 `reshape` 不会动 `x` 的 shape，它给你的是一个新的读法。

</Kagami>

还记得三步里的第一步吗？其实 `x` 根本不用排，<mark>在内存里，它本来就是一长排</mark>。书柜只是个样子，每个数组另外带着一张说明，写着该怎么切、怎么读：

<Demo name="reshape/reads" />

说明上的 **strides**，就是每走一步要跳多远。NumPy 按字节来记：这里一个数占 8 个字节，跳 4 个数，就写成 32。

所以换个切法、隔着取，连倒着读，都不用碰那排数字，<mark>换一张说明就行</mark>。上一页的条件取数为什么只能抄一份？因为留下的数东一个西一个，不一定有固定的跳法能读出来，NumPy 就干脆每次都抄。

<Def>
<Term name="数组的内部">一块存放元素的内存（buffer），加上一份描述如何读取它的信息，包括 shape、dtype 和 strides。<small>dtype 是元素的类型，比如 int64，它决定一个数占几个字节。</small></Term>
<Term name="strides">一个元组，记录沿每一维前进一步，在内存中要跳过的字节数。</Term>
<Term name="reshape 和视图">只要能靠新的 strides 读出来，reshape 就返回视图；读不出来时，才会复制一份。</Term>
</Def>

最后回到那根香蕉。要把它摊成一长排，喂给模型，该怎么写？

<Demo name="reshape/flat" />

<Learned />

队形可以随便换了。可到现在为止，数字还是原来那些。要是想把一整层数合成一个，比如每层加起来是多少，该怎么办？
