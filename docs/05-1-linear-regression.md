---
title: 线性回归
description: 画一条线，让所有正方形的面积最小。
pageClass: az-chapter
aside: false
goals:
  - "说清为什么需要偏置，并把它藏进 w"
  - "写出均方误差和它的梯度"
  - "说出 w 的梯度和 b 的梯度各自是什么意思"
prev:
  text: 第 5 章 从零训练
  link: /05-regression
next:
  text: 5.2 正规方程
  link: /05-2-normal-equation
---

<p class="az-kicker">5.1</p>

# 线性回归

叫外卖买香蕉，8 份订单，斤数和总价都有。总价大致是“每斤的价钱 × 斤数 + 配送费”，可谁也没告诉你这两个数是多少。

拖动它们，让线尽量贴近每个点。每个正方形的边长，就是那一份差了多少钱：

<Demo name="linreg/squares" />

<Brief
  why="它是最小的“会学习的模型”。两个参数，画得出来，后面遇到的所有麻烦都能在它身上看清楚。"
  can="把一堆数据拟合成一条线，并算出该往哪边调。"
/>

## 没有 b 会怎样

点一下“不许有 b”。线被钉在原点，只能转，最好也只能到 9.42，有 b 时是 0.46。

这不是数据少，也不是练得不够，是<mark>这种线根本画不出那个样子</mark>。买 0 斤也要付配送费，没有 `b`，它就没地方说这句话。

## 平方误差

正方形的平均面积，就是[均方误差](/04-4-origin#误差是钟形的)：

$$L = \frac{1}{n}\sum_i (\hat y_i - y_i)^2, \qquad \hat y = Xw + b$$

用平方，是因为差有正有负，直接加会抵消；上一章还说了，它对应着“零头是钟形的”。

## 梯度还是误差乘特征

平方求导掉下一个 2，后面和 [3.5](/03-5-matrix#误差-×-图-加起来) 一模一样：

```python
error = X @ w + b - y          # (n,)
grad_w = 2 / n * X.T @ error   # (d, n) @ (n,) → (d,)
grad_b = 2 * error.mean()      # ()
```

拿它和分类的那个比：

| | 预测 | 梯度 |
| --- | --- | --- |
| 线性回归 + 平方误差 | $Xw$ | $\frac{2}{n} X^\top (\hat y - y)$ |
| 逻辑回归 + 交叉熵 | $\sigma(Xw)$ | $\frac{1}{n} X^\top (p - y)$ |

<mark>都是特征 × (预测 − 答案)</mark>。上一章说过，这两种损失都来自最大似然，长得像不奇怪。

::: details 拓展：一步一步推

设 $r = Xw - y$，$L = \frac{1}{n}\sum_i r_i^2$。

1. $L$ 对 $r_i$ 求导，得 $\frac{2}{n} r_i$。
2. $r_i = X_{i1}w_1 + \dots + X_{id}w_d - y_i$，对 $w_j$ 求导，得 $X_{ij}$。
3. $w_j$ 会影响每一个 $r_i$，所有路都加起来：$\frac{\partial L}{\partial w_j} = \frac{2}{n}\sum_i X_{ij} r_i$，也就是 $X$ 的第 $j$ 列和 $r$ 的点积。
4. 一次算出所有 $j$，就是 $\frac{2}{n} X^\top r$。

:::

## 把 b 藏进 w

`b` 单独放着，写起来总要多一行。其实 $b = b \times 1$，把它看成“永远是 1 的那个特征”的权重就行：

```python
ones = np.ones((X.shape[0], 1))
Xb = np.hstack((X, ones))   # (n, d) → (n, d + 1)
```

这样 `w` 多一格，最后那格就是 `b`，预测又变回一句 `Xb @ w`，损失和梯度的公式都不用改。

<Kagami>

这两行我踩了两个坑：`np.ones(n, 1)` 会报错，shape 得写成一个元组 `(n, 1)`；`np.hstack` 也只收一样东西，两块要先包进一个元组里。

</Kagami>

考考你：

<Demo name="linreg/quiz" />

<Def>
<Term name="线性回归">

用 $\hat y = Xw + b$ 预测一个数，通常用均方误差当损失。

</Term>
<Term name="偏置技巧">给 X 添一列 1，让 b 变成 w 的最后一格。</Term>
</Def>

<Learned />

拖滑块拖到最好，凭的是手感。最好的那条线，能不能一步算出来？
