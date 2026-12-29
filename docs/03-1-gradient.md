---
title: 梯度
description: 损失怎么变小？先问每个参数的影响，再合成一个方向。
pageClass: az-chapter
aside: false
goals:
  - "说出梯度要解决什么问题，它是怎么从偏导数来的"
  - "说出方向导数由什么决定，并由此解释为什么沿梯度增长最快"
  - "说清为什么沿 −∇L 走损失会下降，学习率太大又为什么不行"
prev:
  text: 第 3 章 梯度
  link: /03-gradient
next:
  text: 3.2 数值梯度
  link: /03-2-numeric
---

<p class="az-kicker">3.1</p>

# 梯度

模型猜错了，损失很大。怎么把它降下来？

图和答案改不了，能动的只有参数。先看只有一个参数 $w$ 的时候。整条曲线你看不见，只能动一动 $w$，看 $L$ 怎么变：

<Demo name="gradient/nudge" />

<Brief
  why="训练要让损失变小，梯度给出每个参数该往哪边调，以及影响有多大。"
  can="由偏导数写出梯度，解释它的方向，并用学习率更新参数。"
/>

<Hitomi chat>

接下来会有公式。别怕，每一个都是为了回答一个问题，才出现的。

</Hitomi>

## 从偏导数到梯度

要找方向，就得知道 $w$ 对 $L$ 的影响。$w$ 动一点，$L$ 跟着动多少，两者的比就是**斜率**。<mark>斜率是负的，$w$ 该调大；是正的，$w$ 该调小</mark>。

有两个参数，曲线就成了山谷。那就一次只动一个，另一个不动，各量各的影响。这样量出的斜率，叫**偏导数**：

<Demo name="gradient/legs">

- $\dfrac{\partial L}{\partial w_0}$ 只动 w₀
- $\dfrac{\partial L}{\partial w_1}$ 只动 w₁

---

- $\nabla L$ 梯度
- $= \Big($
- $\dfrac{\partial L}{\partial w_0}$ 往右
- $,$
- $\dfrac{\partial L}{\partial w_1}$ 往上
- $\Big)$

</Demo>

一个偏导数只管一个参数。把它们包成一个向量，就是**梯度**，记作 $\nabla L$。

我们的模型有 1587 个参数，用 $\theta$ 表示全部，括号变长，意思不变：

$$\nabla L(\theta) = \left(\frac{\partial L}{\partial \theta_1}, \frac{\partial L}{\partial \theta_2}, \dots, \frac{\partial L}{\partial \theta_d}\right)$$

可到现在，只量过两个方向：只动 $w_0$，和只动 $w_1$。要是两个一起动呢？

## 方向导数

两个参数一起动，球就能朝任意方向走。朝一个方向走一小步，$L$ 总共变多快？

顺着这个方向把山谷切开，又是一条曲线，脚下的斜率就是答案。它叫**方向导数**。转一转，找出最陡的方向：

<Demo name="gradient/heading" />

原来偏导数是它的特例，方向正好沿着 $w_0$ 或 $w_1$。

刚才是一个一个试出来的。最陡的方向，能不能直接算？

## 增长最快的方向

先看方向导数由什么决定。用一支长度为 1 的箭头 $u$ 表示方向，拆成往右的 $u_0$ 和往上的 $u_1$ 两段。每一段的影响，偏导数已经量过了，加起来就是总的变化率：

<Demo name="gradient/rose">

- $D_u L$ 方向导数
- $=$
- $\dfrac{\partial L}{\partial w_0} u_0$ 往右的一份
- $+$
- $\dfrac{\partial L}{\partial w_1} u_1$ 往上的一份

---

- $=$
- $\nabla L \cdot u$ 梯度和方向的点积

---

- $=$
- $\lVert \nabla L \rVert$ 梯度多长
- $\cos\varphi$ 梯度和 u 的夹角

</Demo>

写成点积，梯度就自己冒出来了。再拆开：站着不动，梯度的长度是定的，能变的只有夹角 $\varphi$：

| $u$ 和 $\nabla L$ | $\cos\varphi$ | 方向导数 |
| --- | --- | --- |
| 同向 | 1 | 最大，$\lVert \nabla L \rVert$ |
| 垂直 | 0 | 0，不增也不减 |
| 反向 | −1 | 最小，$-\lVert \nabla L \rVert$ |

所以<mark>梯度指的，就是增长最快的方向；它的长度，就是这个方向上的增长率</mark>。反过来走，下降最快。

一直挑不增也不减的方向走，走出的线叫**等高线**，线上的损失处处相等。梯度总是和它垂直。

<Hitomi>

方向有无数个，它们的方向导数，却都是同一支箭头的投影。

</Hitomi>

## 梯度的 shape

一个参数配一个偏导数，所以梯度和参数的 shape 一样：$\frac{\partial L}{\partial W}$ 是 `(3, 528)`，$\frac{\partial L}{\partial b}$ 是 `(3,)`。

`W` 全是 0 时，$\frac{\partial L}{\partial W}$ 长这样，一格就是一个偏导数：

<Demo name="gradient/map" />

每一层都有 234 格始终是 0：三张图在那里都不亮，权重怎么变，得分都不变。

## 学习率

方向有了，走多远？梯度只量了脚下的斜率，没说步子该多大。那就由人来定一个数，乘在梯度上，这就是**学习率** lr：

$$\Delta\theta = -\,\text{lr}\,\nabla L$$

试试看，定多大合适：

<Demo name="gradient/stride" />

太小降得少，太大会冲过坑底。怎样才能保证是往下走？

先看走了多远。这一步是 $-\,\text{lr}\,\nabla L$，也是一支箭头：把梯度掉个头，再伸缩 lr 倍。箭头有多长，就走了多远，记作 $d$：

$$d = \lVert -\,\text{lr}\,\nabla L \rVert = \text{lr}\,\lVert \nabla L \rVert$$

再看脚下的斜率。反着梯度走，它是 $-\lVert \nabla L \rVert$。斜率乘上距离，再补上误差，正好是损失的变化：

<Demo name="gradient/near">

- $\Delta L$ 损失变化
- $=$
- $-\lVert \nabla L \rVert$ 脚下斜率
- $\cdot$
- $d$ 走的距离
- $+$
- $o(d)$ 误差

---

- $=$
- $-\,\text{lr}\,\lVert \nabla L \rVert^2$ 斜率 × 距离
- $+$
- $o(d)$ 误差

</Demo>

误差从哪来？斜率是脚下的，走着走着就变了。$o(d)$ 是比 $d$ **高阶的无穷小**：步子趋于 0 时，误差除以 $d$ 也趋于 0，它比步子消失得更快。

<Issui>

学习率够大的话，走一步，损失不就成负的了？

</Issui>

不会。算出负数的只是“斜率 × 距离”那一项。步子一大，误差也大了，加上它，损失还是正的。

步子足够小时，误差可以忽略，剩下的那一项总是负的。所以<mark>只要梯度不是 0，步子又足够小，损失一定下降</mark>。

## 梯度下降

一步走完，脚下的斜率变了。那就重新算梯度，再走一步，一直重复。这就是**梯度下降**：

<Demo name="gradient/descent">

- $\theta_{\text{新}}$ 走完在哪
- $=$
- $\theta$ 现在在哪
- $-$ 掉头
- $\text{lr}$ 走多远
- $\nabla L$ 上坡的方向

</Demo>

写成代码，就两行：

```python
W = W - lr * grad_W
b = b - lr * grad_b
```

$\nabla L = 0$ 就走不动了。可那里未必最低，也可能是局部最小值或鞍点。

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
<Term name="一阶近似">

$L$ 可微时，从 $\theta$ 走到 $\theta + \Delta$，损失的变化 $\Delta L = \nabla L \cdot \Delta + o(\lVert \Delta \rVert)$。略去最后的高阶无穷小，就是一阶近似。

</Term>
<Term name="梯度下降">

$\theta \leftarrow \theta - \text{lr} \cdot \nabla L(\theta)$。lr 叫学习率，是人定的，这样的量叫超参数。

</Term>
</Def>

<Learned />

$\nabla L$ 有了定义，还没有算法。最直接的办法，是按导数的定义，一个参数一个参数地量。
