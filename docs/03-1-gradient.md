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

图和答案都固定，损失就只是参数的函数。把全部参数记成一个向量 $\theta$：

$$L(\theta): \mathbb{R}^{1587} \to \mathbb{R}$$

**梯度** $\nabla L$ 也是一个向量：<mark>它的方向是 $L$ 增长最快的方向，长度是沿这个方向的增长率</mark>。

先看只有两个参数的 $L$。拖动黄点，再转动紫色的方向 $u$，看斜率什么时候最大：

<Demo name="gradient/compass" />

<Brief
  why="训练就是反复沿 −∇L 更新参数。从线性回归到大模型，都是这一步。"
  can="说清梯度的方向和长度从哪来，并用它预测走一步损失会降多少。"
/>

## 定义

$$\nabla L(\theta) = \left(\frac{\partial L}{\partial \theta_1}, \frac{\partial L}{\partial \theta_2}, \dots, \frac{\partial L}{\partial \theta_d}\right)$$

定义里只有偏导数，也就是沿每条坐标轴的斜率。为什么拼在一起，就成了增长最快的方向？

## 为什么增长最快

$L$ 可微时，在 $\theta$ 附近可以用一次函数近似：

$$L(\theta + \Delta) \approx L(\theta) + \nabla L \cdot \Delta$$

沿单位向量 $u$ 走，斜率就是点积，叫**方向导数**。$\varphi$ 是 $u$ 和 $\nabla L$ 的夹角：

$$D_u L = \nabla L \cdot u = \lVert \nabla L \rVert \cos\varphi$$

上图那条曲线就是它。在同一点上，$\lVert \nabla L \rVert$ 不变，斜率只由 $\cos\varphi$ 决定：

| $\varphi$ | 斜率 | 意思 |
| --- | --- | --- |
| 0° | $\lVert \nabla L \rVert$ | 增长最快 |
| 90° | 0 | 沿着等高线，一阶变化是 0 |
| 180° | $-\lVert \nabla L \rVert$ | 下降最快 |

所以<mark>梯度垂直于等高线，指向更高的一侧</mark>。等高线越密，梯度越长。

<Hitomi>

方向有无数个，斜率却只要 $d$ 个数就全知道了：每个方向的斜率，都是梯度在那个方向上的投影。

</Hitomi>

还要分清一点：$\nabla L$ 是参数空间里的向量，画在地图上，不在山坡上。它说的是参数该怎么变。

## 梯度的 shape

一个参数对应一个偏导数，照着参数的 shape 排：$\frac{\partial L}{\partial W}$ 是 `(3, 528)`，$\frac{\partial L}{\partial b}$ 是 `(3,)`。

`W` 全是 0 时，三张见过的图给出的 $\frac{\partial L}{\partial W}$ 是这样：

<Demo name="gradient/map" />

每一层都有 234 格始终是 0：三张图在那里都不亮，权重怎么变，得分都不变，偏导数就是 0。

## 梯度下降

取 $\Delta = -\text{lr} \cdot \nabla L$，代进一阶近似：

$$L(\theta + \Delta) - L(\theta) \approx -\text{lr} \cdot \lVert \nabla L \rVert^2 \le 0$$

<mark>只要梯度不是 0，步子又足够小，损失一定下降</mark>。更新规则就是：

```python
W = W - lr * grad_W
b = b - lr * grad_b
```

每走一步，比较预测的下降量和实际的：

<Demo name="gradient/descent" />

有两个限制：

- 近似只在附近成立，步子越大，误差越大。所以每走一步，都要重新算梯度。
- $\nabla L = 0$ 时就停了，但那里可能只是局部最小值，也可能是鞍点。

## 用在香蕉上

从 `W = 0`、`b = 0` 出发，$\lVert \nabla L \rVert \approx 25.0$：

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
