---
title: 线性回归
description: 从最简单的模型推起：梯度就是误差乘特征，加起来。
pageClass: az-chapter
aside: false
goals:
  - "分清谁是变量、谁是定死的数，并说出每个量的 shape"
  - "推导均方误差的梯度：误差 × 特征，加起来"
  - "说清 Xᵀ 从哪来，而不只是“shape 对得上”"
prev:
  text: 3.2 数值梯度
  link: /03-2-numeric
next:
  text: 3.4 逻辑回归
  link: /03-4-logistic
---

<p class="az-kicker">3.3</p>

# 线性回归

一个一个地量，太慢。能不能推出一个公式，把所有偏导数一次算完？

香蕉模型有 1587 个参数，先放一放，拿最简单的模型来推：猜一单香蕉外卖要多少钱。只有两个权重，每斤多少钱，每公里多少钱。调到两单都猜准：

<Demo name="residual/guess" />

两个权重能靠手调，1587 个就不行了。得知道每个权重该往哪边动，动多少。

<Brief
  why="线性回归是最简单的可训练模型，它的梯度公式，后面的模型都会用到。"
  can="推导均方误差对权重的梯度，并写成矩阵形式。"
/>

## 均方误差

猜的价钱，是每个特征乘上自己的权重，再加起来，也就是 $\hat y = Xw$。它减去真的价钱，叫**误差** $r = Xw - y$。

误差有正有负，直接加会抵消，所以先平方，再取平均。这个损失叫**均方误差**：

$$L = \frac{1}{n}\sum_{i=1}^{n} r_i^2$$

每写一个量，先问一句：它是一个数，n 个数，还是 d 个数？这里有 n 单、d 个特征：

| 量 | 是什么 | shape |
| --- | --- | --- |
| $X$ | 一行一单，一列一个特征 | (n, d) |
| $w$ | 一个特征一个权重 | (d,) |
| $y$、$r$ | 一单一个 | (n,) |
| $L$ | 只有一个数 | () |

订单已经发生了，$X$ 和 $y$ 改不了。<mark>能变的只有 $w$，所以 $L$ 是 $w$ 的函数</mark>。

<Issui>

我一开始把 $w_1$、$w_2$ 看成“w 取 1 和 2”。其实下标是名字，它们是两个不同的权重。

</Issui>

## 一单，一个权重

先只留一单、一个权重：$r = wx - y$，$L = r^2$。

$w$ 不直接碰 $L$，它先改变误差，误差再改变损失。中间隔了一层，用链式法则，两段斜率相乘：

<Demo name="residual/pass">

- $\dfrac{dL}{dw}$ 要找的
- $=$
- $\dfrac{dL}{dr}$ 误差推损失
- $\cdot$
- $\dfrac{dr}{dw}$ w 推误差

---

- $=$
- $2r$ 误差的两倍
- $\cdot$
- $x$ 特征

</Demo>

除去那个 2，就是<mark>误差 × 特征</mark>。

## 很多单，很多权重

单子多了，一个权重会影响每一单的误差。每一单都是一条从 $w_j$ 通往 $L$ 的路，全部算上，加起来：

<Demo name="residual/routes">

- $\dfrac{\partial L}{\partial w_j}$ 要找的
- $=$
- $\dfrac{2}{n}$ 平方，平均
- $\displaystyle\sum_i$ 每一单
- $r_i$ 误差
- $X_{ij}$ 特征

</Demo>

读起来也顺：猜高了，$r_i$ 是正的，特征大的权重责任大，就多往下调；猜准了，$r_i$ 是 0，这一单不出力。

## 转置从哪来

盯住一个权重，$j$ 不动，$i$ 从第一单走到最后一单，$X_{ij}$ 走过的正好是 $X$ 的第 $j$ **列**。所以每一格梯度，都是 $X$ 的一列点乘 $r$。

可 `@` 只会拿[左边的一行去碰](/02-3-matmul#一行碰一列)。那就把列转成行：

<Demo name="residual/turn">

- $\nabla L$ 全部偏导数
- $=$
- $\dfrac{2}{n}$ 平方，平均
- $X^\top$ 列转成行
- $r$ 误差

</Demo>

<Issui>

“为什么有个转置”，我一天之内答错两次。第一次说“这样好看”，第二次说“不转 shape 对不上”。其实是：要算的那一格，是 $X$ 的一列点乘误差。

</Issui>

<Hitomi>

梯度是 0 的时候，误差和每一列特征都垂直。再怎么调 w，损失也降不下去了。

</Hitomi>

## 写成代码

```python
r = X @ w - y            # (n,)
loss = (r ** 2).mean()   # ()
grad = 2 / n * X.T @ r   # (d,)
```

不管有多少个权重，一次矩阵乘法，全部算完。

考考你：

<Demo name="residual/quiz" />

<Def>
<Term name="线性回归">

用 $\hat y = Xw$ 预测一个数，通常用均方误差作损失。常数项（偏置）留到 [5.1](/05-1-bias) 再加。

</Term>
<Term name="均方误差">

$L(w) = \frac{1}{n}\lVert Xw - y \rVert^2$，梯度是 $\nabla L = \frac{2}{n} X^\top (Xw - y)$，和 $w$ 的 shape 相同。

</Term>
<Term name="链式法则">

$L$ 经过 $r_1, \dots, r_n$ 依赖 $w_j$ 时，$\frac{\partial L}{\partial w_j} = \sum_i \frac{\partial L}{\partial r_i} \frac{\partial r_i}{\partial w_j}$。

</Term>
</Def>

<Learned />

价钱可以是任何数。可要是问“这根香蕉熟了没”，答案只有两种，还能这样猜吗？
