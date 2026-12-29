---
title: softmax 回归
description: 答案变成三个，梯度还是那一条公式，只是从一列变成一张表。
pageClass: az-chapter
aside: false
goals:
  - "说出损失对每个得分的梯度，就是概率减答案"
  - "写出 (P − Y).T @ X / n，并标出每一步的 shape"
  - "说清 X.T @ E 和 E.T @ X 为什么都对"
prev:
  text: 3.4 逻辑回归
  link: /03-4-logistic
next:
  text: 3.6 梯度检验
  link: /03-6-check
---

<p class="az-kicker">3.5</p>

# softmax 回归

回到香蕉模型。一张图要在香蕉、苹果、樱桃里挑一个，每个答案各有一个得分，过 [softmax](/02-5-softmax#从得分到概率) 变成三个概率。

看看第 2 章的模型给新图打的概率：

<Demo name="blame/look" />

上一页只有一个得分，现在有三个。每个得分各该推多少？

<Brief
  why="图像分类的最后一层，和大模型预测下一个词，用的都是 softmax 回归。"
  can="用一行矩阵乘法，算出香蕉模型的全部 1587 个偏导数。"
/>

## 从两个答案到多个

答案写成[独热向量](/02-7-cross-entropy#独热向量)，正确的那格 $y_j$ 是 1，别的是 0。损失还是交叉熵，$\ell = -\ln p_c$，$c$ 是正确答案。

逻辑回归是它只有两个答案时的样子：两个答案的概率加起来是 1，知道一个就够了，所以只留一个得分，softmax 也就变成了 σ。

所以梯度也该是同一个样子。每个得分，推的力气还是概率减答案：

<Demo name="blame/shove">

- $\dfrac{\partial \ell}{\partial o_j}$ 推多少
- $=$
- $p_j$ 概率
- $-$
- $y_j$ 答案

</Demo>

::: details 拓展：p − y 是怎么推出来的

把 softmax 代进去，取对数以后拆成两项：

$$\ell = -\ln \frac{e^{o_c}}{\sum_k e^{o_k}} = -o_c + \ln \sum_k e^{o_k}$$

第二项对 $o_j$ 求导，正好又是 softmax：

$$\frac{\partial}{\partial o_j} \ln \sum_k e^{o_k} = \frac{e^{o_j}}{\sum_k e^{o_k}} = p_j$$

第一项只在 $j = c$ 时等于 $-1$，否则是 0，也就是 $-y_j$。加起来，$p_j - y_j$。

:::

## 每个答案一套权重

每个答案的得分，都是这张图乘上自己的那套权重。单看一个答案，和逻辑回归没有区别，梯度照旧是误差 × 特征，加起来。这里的特征，就是图上每一格的数。

所以一套权重的梯度，就是<mark>把每张图按它的误差 $E_{ij} = p_{ij} - y_{ij}$ 混在一起</mark>：

<Demo name="blame/mixer">

- $\nabla L_j$ 第 j 套权重
- $=$
- $\dfrac{1}{n}\displaystyle\sum_i$ 平均
- $E_{ij}$ 误差
- $x_i$ 第 i 张图

</Demo>

被低估的图，误差是负的，反方向一走，权重就朝它的样子长一点；被高估的，就离它远一点。

## 竖着放，横着放

三套权重一起算。误差排成一张表 $E = P - Y$，一行是一张图，一列是一个答案。第 $k$ 格、第 $j$ 个答案的那个权重，梯度是每张图的误差 × 那一格的数，一张图加一项（先不除以 $n$）：

$$\sum_i X_{ik}\, E_{ij}$$

$i$ 在两边都是往下走，所以是 $X$ 的第 $k$ 列点乘 $E$ 的第 $j$ 列。照[上一节的办法](/03-3-linear#转置从哪来)，把 $X$ 转过来，就是一次矩阵乘法：

<Demo name="blame/layouts">

- $G$ 梯度
- $=$
- $X^\top$ 图
- $E$ 误差

</Demo>

$X^\top E$ 算出来，一**列**一个答案。可[香蕉模型的 W](/02-4-linear#权重) 是一**行**一个答案，因为一行正好是一张图。梯度要和 $W$ 一样大，那就整张转过来：

$$(X^\top E)^\top = E^\top X$$

<mark>两种写法都对，差别只在 $W$ 是竖着放，还是横着放</mark>。

## 写成代码

```python
E = P - Y                 # (n, 3)
grad_W = E.T @ X / n      # (3, 528)
grad_b = E.mean(axis=0)   # (3,)
```

`b` 直接加在得分上，它的特征永远是 1，所以梯度就是误差的平均。

[3.2 里逐个量](/03-2-numeric#代价)，要算 3174 次损失。现在只要一次矩阵乘法：

<Demo name="blame/speed" />

<Hitomi>

线性回归、逻辑回归、softmax 回归，是同一条公式：特征 × (预测 − 答案)。

</Hitomi>

考考你：

<Demo name="blame/quiz" />

<Def>
<Term name="softmax 回归">

$P = \text{softmax}(XW^\top + b)$，按行算，用交叉熵训练的多分类模型。$W$ 是 (答案数, 特征数)。

</Term>
<Term name="它的梯度">

$\nabla_W L = \frac{1}{n}(P - Y)^\top X$，$\nabla_b L = \frac{1}{n}\sum_i (p_i - y_i)$。$W$ 竖着放时，写成 $\frac{1}{n} X^\top (P - Y)$。

</Term>
</Def>

<Learned />

公式有了，代码也不报错。可万一漏了个 n，或者正负号写反了呢？shape 一样对，程序一样跑。怎么知道它是对的？
