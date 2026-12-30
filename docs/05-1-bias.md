---
title: 偏置
description: 没有偏置，直线只能绕着原点转。
pageClass: az-chapter
aside: false
goals:
  - "说清只有 w 的直线缺了什么"
  - "推出 b 的梯度，并说清它为什么是误差之和"
  - "给 X 添一列 1，把 b 藏进 w"
prev:
  text: 第 5 章 从零训练
  link: /05-regression
next:
  text: 5.2 正规方程
  link: /05-2-normal-equation
---

<p class="az-kicker">5.1</p>

# 偏置

[3.3](/03-3-linear) 用 $\hat y = wx$ 猜外卖的价钱。这次来了 8 份订单，只看斤数。每斤该定多少钱？

<Demo name="linreg/pinned" />

怎么调，两头都对不上。是数据不够，还是这种线不行？

<Brief
  why="没有偏置的模型，输入全是 0 时，输出只能是 0。"
  can="给线性回归加上偏置，推导它的梯度，并把它并入权重。"
/>

## 钉在原点的线

把 $x = 0$ 代进 $\hat y = wx$，得到 0。<mark>不管 w 是多少，线都从原点出发，只能转，不能上下挪</mark>。

可买 0 斤也得付配送费。线该从 6 元左右出发，它做不到。再多的数据，再久的训练，也没用。

缺的是一个能整体抬高的数，叫**偏置** $b$：

<Demo name="linreg/lift">

- $\hat y$ 预测
- $=$
- $w x$ 斤数的钱
- $+$
- $b$ 起步价

</Demo>

## b 的梯度

多了一个参数，就多一个偏导数。损失是误差的平方，取平均：

$$L = \frac{1}{n}\sum_i r_i^2 \qquad r_i = w x_i + b - y_i$$

对 $b$ 求导，每一项都是平方，先对 $r_i$ 求导，再乘 $r_i$ 对 $b$ 的导数：

$$\frac{\partial L}{\partial b} = \frac{1}{n}\sum_i 2 r_i \cdot \frac{\partial r_i}{\partial b}$$

其中 $r_i = w x_i + b - y_i$，$b$ 前面的系数是 1，所以 $\frac{\partial r_i}{\partial b} = 1$。代进去，2 提到外面：

<Demo name="linreg/level">

- $\dfrac{\partial L}{\partial b}$ b 的斜率
- $=$
- $\dfrac{2}{n}$ 平均，再乘 2
- $\displaystyle\sum_i r_i$ 误差加起来

</Demo>

和 [$w$ 的梯度](/03-3-linear#很多单-很多权重)比一比，那里是 $\sum_i r_i x_i$。这里没有 $x_i$，换成了 1。

## 把 b 藏进 w

<mark>b 就是一个权重，它的特征永远是 1</mark>。那就真的给 $X$ 添一列 1，$b$ 成了 $w$ 的最后一格：

<Demo name="linreg/column">

- $\hat y_i$ 预测
- $=$
- $x_{i1} w_1$ 斤
- $+$
- $x_{i2} w_2$ 公里
- $+$
- $1 \cdot b$ 起步价

</Demo>

写成代码：

```python
ones = np.ones((X.shape[0], 1))
Xb = np.hstack((X, ones))   # (n, d) → (n, d + 1)
```

预测又变回一句 `Xb @ w`。[3.3 的损失和梯度](/03-3-linear#写成代码)一个字都不用改：$X^\top r$ 的最后一格，是那列 1 乘误差再加起来，正好是刚才推的那个和。

::: details 拓展：为什么添 1，不添别的数

添一列 $c$，这个权重就得是 $b / c$，乘起来还是 $b$。所以除了 0，什么数都行。

可 $c$ 太大，这个方向会变得特别陡，学习率就难调了，[5.4](/05-4-scaling) 会讲为什么。1 最省事。

:::

<Issui>

这两行我踩了两个坑：`np.ones(n, 1)` 会报错，shape 得写成一个元组 `(n, 1)`；`np.hstack` 也只收一样东西，两块要先包进一个元组里。

</Issui>

<Hitomi>

别的特征，每个样本各不相同。偏置的特征永远是 1，所以它对每个样本一视同仁。

</Hitomi>

考考你：

<Demo name="linreg/quiz" />

<Def>
<Term name="偏置">

$\hat y = Xw + b$ 里的 $b$。它让直线能上下平移，不必经过原点。

</Term>
<Term name="偏置技巧">给 X 添一列 1，让 b 变成 w 的最后一格。</Term>
</Def>

<Learned />

刚才点“放到最好”，w 是 2.99，b 是 6.06。这两个数是怎么来的？能不能一步算出来？
