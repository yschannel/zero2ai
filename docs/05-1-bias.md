---
title: 偏置
description: 没有偏置，直线只能绕着原点转。
pageClass: az-chapter
aside: false
goals:
  - "说清为什么需要偏置，并把它藏进 w"
  - "写出 b 的梯度，并说清它为什么是误差的平均"
prev:
  text: 第 5 章 从零训练
  link: /05-regression
next:
  text: 5.2 正规方程
  link: /05-2-normal-equation
---

<p class="az-kicker">5.1</p>

# 偏置

[3.3](/03-3-linear) 猜外卖价钱时，只用了斤数和公里数，漏了一样东西：配送的起步价。买 0 斤，也得付钱。

这里有 8 份订单，斤数和总价都有。每斤多少钱、起步价多少，都没告诉你。拖动它们，让线尽量贴近每个点。每个正方形的边长，就是那一份的误差：

<Demo name="linreg/squares" />

起步价这一项，叫**偏置** $b$。

<Brief
  why="没有偏置的模型，输入全是 0 时，输出只能是 0。"
  can="给线性回归加上偏置，并写出它的梯度。"
/>

## 没有 b 会怎样

点一下“不许有 b”。线被钉在原点，只能转，最好也只能到 9.42，有 b 时是 0.46。

这不是数据少，也不是练得不够，是<mark>这种线根本画不出那个样子</mark>。

## b 的梯度

加上 $b$，误差成了 $r = Xw + b - y$。$w$ 的梯度还是 [3.3 推的那条](/03-3-linear#转置从哪来)。$b$ 每动 1，每一单的误差也正好动 1，所以它的特征永远是 1：

$$\frac{\partial L}{\partial b} = \frac{2}{n}\sum_i r_i \cdot 1$$

也就是误差的平均，再乘 2。整体猜高了，就把线往下挪。

## 把 b 藏进 w

`b` 单独放着，写起来总要多一行。既然它的特征永远是 1，那就真的给 $X$ 添一列 1：

```python
ones = np.ones((X.shape[0], 1))
Xb = np.hstack((X, ones))   # (n, d) → (n, d + 1)
```

这样 `w` 多一格，最后那格就是 `b`，预测又变回一句 `Xb @ w`，损失和梯度的公式都不用改。

<Issui>

这两行我踩了两个坑：`np.ones(n, 1)` 会报错，shape 得写成一个元组 `(n, 1)`；`np.hstack` 也只收一样东西，两块要先包进一个元组里。

</Issui>

考考你：

<Demo name="linreg/quiz" />

<Def>
<Term name="偏置">

$\hat y = Xw + b$ 里的 $b$。它让直线能上下平移，不必经过原点。

</Term>
<Term name="偏置技巧">给 X 添一列 1，让 b 变成 w 的最后一格。</Term>
</Def>

<Learned />

拖滑块拖到最好，凭的是手感。最好的那条线，能不能一步算出来？
