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

换一组大一点的：4 单，每单 3 个特征，所以有 3 个权重。把 $r = Xw - y$ 摊开。

<mark>$i$ 数单子，选 $X$ 的行；$j$ 数特征，选 $X$ 的列</mark>：

<Demo name="residual/expand">

- $r_i$ 第 i 单误差
- $=$
- $\displaystyle\sum_j$ 走完一行
- $X_{ij}$ 特征
- $w_j$ 权重
- $-$
- $y_i$ 真价

</Demo>

只动一个 $w_j$。在第 $i$ 单里，它只出现在 $X_{ij} w_j$ 这一项，别的项都不动：

$$\frac{\partial r_i}{\partial w_j} = X_{ij}$$

可每一单里都有 $w_j$，它一动，$n$ 个误差全跟着动。损失是每一单 $r_i^2$ 的平均，那就一单一单地求导，再取平均。每一单还是刚才的两段相乘：

$$\frac{\partial L}{\partial w_j} = \frac{1}{n}\sum_{i=1}^{n} 2r_i \cdot X_{ij}$$

把 2 提到前面。<mark>$j$ 不动，$i$ 从 1 走到 $n$，一单加一项</mark>：

<Demo name="residual/add">

- $\dfrac{\partial L}{\partial w_j}$ 要找的
- $=$
- $\dfrac{2}{n}$ 平方，平均
- $\displaystyle\sum_i$ 一单加一项
- $r_i$ 误差
- $X_{ij}$ 特征

</Demo>

## 转置从哪来

上面只算了一个 $j$。$j$ 不动、$i$ 往下走，$X_{ij}$ 走过的是 $X$ 的第 $j$ **列**，所以每一格梯度，都是 $X$ 的一列点乘 $r$。

可 `@` 只会拿[左边的一行去碰](/02-3-matmul#一行碰一列)。那就把每一列横过来，当成一行：

$$\begin{bmatrix} X_{11} & X_{21} & \cdots & X_{n1} \\ X_{12} & X_{22} & \cdots & X_{n2} \\ \vdots & \vdots & & \vdots \\ X_{1d} & X_{2d} & \cdots & X_{nd} \end{bmatrix} \begin{bmatrix} r_1 \\ r_2 \\ \vdots \\ r_n \end{bmatrix}$$

看下标：每一行里，第一个数 $i$ 在变，第二个数 $j$ 不变。这正是 $\sum_i X_{ij}\, r_i$。横过来的 $X$，就是 $X^\top$：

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
