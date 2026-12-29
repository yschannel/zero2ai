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

三个答案编成 $k = 1, 2, 3$。第 $k$ 个答案的得分是 $o_k$，概率是 $p_k$。正确的那个写成 1，别的写成 0，记作 $y_k$，就是[独热向量](/02-7-cross-entropy#独热向量)。

上一页的梯度是概率减答案。三个得分还是这样吗？推一遍。设正确答案是第 $c$ 个，损失还是交叉熵：

$$\ell = -\ln p_c$$

softmax 的分母叫 $S$，是三个得分各取 exp，再加起来：

$$S = e^{o_1} + e^{o_2} + e^{o_3}$$

把 softmax 代进去：

$$\ell = -\ln \frac{e^{o_c}}{S}$$

除法取对数，拆成减法：

$$\ell = -\ln e^{o_c} + \ln S$$

$\ln$ 和 $e$ 抵消：

$$\ell = -o_c + \ln S$$

现在对 $o_k$ 求导。先看后一项：

$$\frac{\partial \ln S}{\partial o_k} = \frac{1}{S} \cdot \frac{\partial S}{\partial o_k}$$

$S$ 里只有 $e^{o_k}$ 带着 $o_k$，它的导数还是自己：

$$\frac{\partial \ln S}{\partial o_k} = \frac{e^{o_k}}{S} = p_k$$

再看前一项 $-o_c$。$k$ 就是 $c$ 时，导数是 −1；不是，就是 0。这正好是 $-y_k$。两项加起来，还是<mark>概率减答案</mark>：

<Demo name="blame/shove">

- $\dfrac{\partial \ell}{\partial o_k}$ 推多少
- $=$
- $p_k$ 概率
- $-$
- $y_k$ 答案

</Demo>

只有两个答案时，两个概率加起来是 1，留一个就够了，就是上一页的逻辑回归。

## 误差排成一张表

[线性回归](/03-3-linear#很多单-很多权重)里，一单一个误差，写成 $r_i$，一个下标就够。现在一张图有三个误差，要说清是哪一个，得报两个数：第几张图，第几个答案。

所以误差是一张表 $E$，<mark>$i$ 往下走，换一张图；$k$ 往右走，换一个答案</mark>。拿开头那个模型看过的 4 张图：

<Demo name="blame/table">

- $E_{ik}$ 误差
- $=$
- $p_{ik}$ 概率
- $-$
- $y_{ik}$ 答案

</Demo>

## 每个答案一套权重

图上的一格，就是一个特征。香蕉模型有 528 个特征、3 个答案，[每个答案对每个特征都有一个权重](/02-4-linear#权重)：

<Demo name="blame/weight" />

要指明其中一个权重，得说两件事：哪个答案的，管哪个特征。所以它写成 $W_{kj}$，意思是<mark>第 $j$ 个特征每多 1，第 $k$ 个得分就多 $W_{kj}$</mark>。

| | 指什么 | 香蕉模型里 |
| --- | --- | --- |
| $i$ | 第几张图 | 有 $n$ 张 |
| $j$ | 第几个特征 | 有 528 个 |
| $k$ | 第几个答案 | 有 3 个 |

$i$ 和 $j$ 跟线性回归里一样，$k$ 是新来的。

## 动一个权重

要求的是 $\frac{\partial L}{\partial W_{kj}}$：只动这一个权重，损失变多少。

权重先碰到的是得分。第 $i$ 张图的第 $k$ 个得分，是 $W$ 的第 $k$ 行乘上这张图（偏置里没有 $W$，先不写）：

<Demo name="blame/score">

- $o_{ik}$ 得分
- $=$
- $\displaystyle\sum_j$ 加起来
- $W_{kj}$ 权重
- $X_{ij}$ 特征

</Demo>

$W_{kj}$ 加 1，<mark>第 $k$ 个得分正好多 $X_{ij}$</mark>，别的得分不动：

$$\frac{\partial o_{ik}}{\partial W_{kj}} = X_{ij}$$

<Issui>

我去，这也太巧妙了吧！

</Issui>

<Hitomi chat>

得分是一项项乘积加起来的，$W_{kj}$ 只在其中一项里。别的项求导都是 0，这一项只剩旁边乘着的 $X_{ij}$。

</Hitomi>

得分再推动损失，两段相乘：

$$\frac{\partial \ell_i}{\partial W_{kj}} = \frac{\partial \ell_i}{\partial o_{ik}} \cdot \frac{\partial o_{ik}}{\partial W_{kj}}$$

其中 $\frac{\partial \ell_i}{\partial o_{ik}}$ 是概率减答案，也就是误差表里的 $E_{ik}$。代进去：

<Demo name="blame/share">

- $\dfrac{\partial \ell_i}{\partial W_{kj}}$ 一张图的梯度
- $=$
- $E_{ik}$ 误差
- $\cdot$
- $X_{ij}$ 特征

</Demo>

这只是一张图。$n$ 张图取平均：

$$\frac{\partial L}{\partial W_{kj}} = \frac{1}{n}\sum_i E_{ik} X_{ij}$$

还是误差 × 特征，加起来。

## 一套权重的梯度

上面是一个权重的梯度。一套权重有 528 个，怎么一起算？

回到香蕉模型，先选定一个答案，比如苹果，$k = 2$。<mark>$k$ 只说明看哪个答案，误差是 $E$ 的第 $k$ 列</mark>：4 张图，各把苹果猜高或猜低了多少。

苹果那套权重里，第 $j$ 个的梯度，是这 4 个误差各乘自己那张图的第 $j$ 个特征，加起来，取平均。$j$ 走完 528 个特征，就得到 528 个数，正好排成一张图。

把第 $i$ 张图的 528 个特征合起来写成 $x_i$，528 个式子就并成一个：

<Demo name="blame/mixer">

- $\nabla L_k$ 第 k 套
- $=$
- $\dfrac{1}{n}\displaystyle\sum_i$ 平均
- $E_{ik}$ 误差
- $x_i$ 第 i 张图

</Demo>

黄色的格子，梯度是正的，那个权重该调小；紫色的是负的，该调大。

合起来看，被低估的图，误差是负的，权重会朝它的样子长一点；被高估的，就离它远一点。

::: details Issui 从头串一遍

<Issui>

喂进四张图，三套权重各打一个分，过 softmax 变成概率。

苹果的概率减去答案，得到每张图的误差。

盯住同一个特征，每张图用自己的误差乘自己的特征值，四个乘积加起来取平均，就是苹果那套里对应权重的梯度。

反方向走一小步，就是一次调整。

</Issui>

:::

## 竖着放，横着放

三套权重一起算，$k$ 也要走起来。每一格梯度（先不除以 $n$）是：

$$\sum_i X_{ij}\, E_{ik}$$

$i$ 在两边都是往下走，所以是 $X$ 的第 $j$ 列点乘 $E$ 的第 $k$ 列。照[线性回归的办法](/03-3-linear#转置从哪来)，把 $X$ 转过来，就是一次矩阵乘法：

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
