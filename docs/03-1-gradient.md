---
title: 梯度
description: 损失增长最快的方向，和它有多快。
pageClass: az-chapter
aside: false
goals:
  - "写出梯度的定义，并说出它的方向和长度各代表什么"
  - "用 ∇L · u 解释为什么梯度方向增长最快，为什么它垂直于等高线"
  - "用一阶近似解释为什么沿 −∇L 走损失会下降，为什么步子要小"
prev:
  text: 第 3 章 梯度
  link: /03-gradient
next:
  text: 3.2 数值梯度
  link: /03-2-numeric
---

<p class="az-kicker">3.1</p>

# 梯度

**梯度**是一支箭头：<mark>它指向损失增长最快的方向，越长，增长得越快</mark>。

图和答案不变，损失就只随参数变。假设参数只有两个，地图上的一个位置就是一组 $(w_0, w_1)$，越亮，损失越大。拖动黄点，看箭头怎么变：

<Demo name="gradient/field" />

<Brief
  why="想让损失变小，就朝箭头的反方向走一步。训练就是反复这样走。"
  can="算出这支箭头，说清它的方向从哪来，并预测走一步损失会降多少。"
/>

<Hitomi chat>

接下来公式会多一些。别怕，它们说的都是刚才那支箭头。

</Hitomi>

## 定义

把那支箭头拆成两段，一段往右，一段往上：

<Demo name="gradient/legs">

- $\nabla L$ 那支箭头
- $= \Big($
- $\dfrac{\partial L}{\partial w_0}$ 往右的斜率
- $,$
- $\dfrac{\partial L}{\partial w_1}$ 往上的斜率
- $\Big)$

</Demo>

每一段都是一个**偏导数**：只动一个参数，看损失变多快。

参数从 2 个变成 1587 个，只是括号变长：

$$\nabla L(\theta) = \left(\frac{\partial L}{\partial \theta_1}, \frac{\partial L}{\partial \theta_2}, \dots, \frac{\partial L}{\partial \theta_d}\right)$$

可它们只量了坐标轴的方向。拼起来，凭什么就指向增长最快的方向？

## 为什么增长最快

随便选一个方向 $u$。沿它走的斜率，就是梯度落在 $u$ 上的影子：

<Demo name="gradient/shadow">

- $D_u L$ 沿 u 的斜率
- $=$
- $\nabla L$ 梯度
- $\cdot$
- $u$ 你选的方向

---

- $=$
- $\lVert \nabla L \rVert$ 梯度多长
- $\cos\varphi$ 有多同向

</Demo>

影子叫**投影**，这个斜率叫**方向导数**。站定不动，能变的只有 $\varphi$，$\varphi = 0$ 时影子最长。

穿过黄点的白线叫**等高线**，线上的损失处处相等。沿着它走，正好没有影子。所以<mark>梯度垂直于等高线，指向更高的一侧</mark>。

<Hitomi>

方向有无数个，它们的斜率，却都是同一支箭头的投影。

</Hitomi>

斜率为什么恰好是投影？因为凑近了看，曲线就是直线：

<Demo name="gradient/flat">

- $L(\theta + \Delta)$ 走一步以后
- $\approx$ 差一点
- $L(\theta)$ 现在
- $+$
- $\nabla L \cdot \Delta$ 直线涨多少

</Demo>

步子变小，差的那一点缩得更快。能这样用直线代替，就叫**可微**。

取 $\Delta = hu$，直线涨了 $h \, (\nabla L \cdot u)$，除以 $h$，正是上面的投影。

## 梯度的 shape

一个参数配一个偏导数，所以梯度和参数的 shape 一样：$\frac{\partial L}{\partial W}$ 是 `(3, 528)`，$\frac{\partial L}{\partial b}$ 是 `(3,)`。

`W` 全是 0 时，$\frac{\partial L}{\partial W}$ 长这样，一格就是一个偏导数：

<Demo name="gradient/map" />

每一层都有 234 格始终是 0：三张图在那里都不亮，权重怎么变，得分都不变。

## 梯度下降

想降得最快，就反着梯度走：

<Demo name="gradient/descent">

- $\Delta$ 这一步
- $=$
- $-$ 掉头
- $\text{lr}$ 走多远
- $\nabla L$ 上坡的方向

---

- $\nabla L \cdot \Delta$ 预测的变化
- $=$
- $-$ 所以是降
- $\text{lr}$ 正数
- $\lVert \nabla L \rVert^2$ 不会是负的

</Demo>

<mark>只要梯度不是 0，步子又足够小，损失一定下降</mark>。写成代码，就两行：

```python
W = W - lr * grad_W
b = b - lr * grad_b
```

要留心两件事：

- 直线只在附近管用，所以每走一步，都要重新算梯度。
- $\nabla L = 0$ 就走不动了，可那里未必最低，也可能是局部最小值或鞍点。

## 用在香蕉上

1587 个参数，还是这一步。从 `W = 0`、`b = 0` 出发，$\lVert \nabla L \rVert \approx 25.0$，步子越小，预测越准：

| lr | 预测下降 | 实际下降 |
| --- | --- | --- |
| 0.001 | 0.626 | 0.509 |
| 0.0001 | 0.0626 | 0.0615 |

用 0.001 接着走：

<Demo name="gradient/grow" />

考考你：

<Demo name="gradient/quiz" />

<Def>
<Term name="梯度">

$L: \mathbb{R}^d \to \mathbb{R}$ 可微，$\nabla L(\theta) = \left(\frac{\partial L}{\partial \theta_1}, \dots, \frac{\partial L}{\partial \theta_d}\right)$。不为 0 时，它指向 $L$ 增长最快的方向，长度是最大的方向导数。

</Term>
<Term name="方向导数">

沿单位向量 $u$ 的变化率，$D_u L(\theta) = \lim_{h \to 0} \frac{L(\theta + hu) - L(\theta)}{h}$。$L$ 可微时等于 $\nabla L(\theta) \cdot u$。

</Term>
<Term name="梯度下降">

$\theta \leftarrow \theta - \text{lr} \cdot \nabla L(\theta)$。lr 叫学习率，是人定的，这样的量叫超参数。

</Term>
</Def>

<Learned />

$\nabla L$ 有了定义，还没有算法。最直接的办法，是按导数的定义，一个参数一个参数地量。
