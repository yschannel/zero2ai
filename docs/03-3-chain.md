---
title: 链式法则
description: 一个权重动一点，怎么传到损失那里去。
pageClass: az-chapter
aside: false
goals:
  - "用“倍数相乘”说出链式法则"
  - "说出损失对得分的梯度，就是概率减答案"
  - "解释为什么猜得越差的图，对参数的影响越大"
prev:
  text: 3.2 数值梯度
  link: /03-2-numeric
next:
  text: 3.4 交叉熵和平方误差
  link: /03-4-saturate
---

<p class="az-kicker">3.3</p>

# 链式法则

从权重到损失，中间隔着三道关：权重乘上格子的数，变成得分；得分过 softmax，变成概率；概率取负的对数，变成损失。

下面只留一个权重。拧一下，看四根指针怎么一个带一个地动。再点“从后往前乘”：

<Demo name="chain/pipe" />

每一关都把变化放大或缩小几倍。总共是几倍？

<Brief
  why="再深的网络，也是一关接一关。把每一关的倍数从后往前乘，就是大名鼎鼎的反向传播。"
  can="自己推出 softmax 加交叉熵的梯度，结果短得出人意料。"
/>

## 倍数相乘

$w$ 动 1 份，$o$ 动 6 份；$o$ 动 1 份，$p$ 动 0.199 份；$p$ 动 1 份，$L$ 动 −3.641 份。连起来就是乘：

$$\frac{\partial L}{\partial w} = \frac{\partial L}{\partial p} \cdot \frac{\partial p}{\partial o} \cdot \frac{\partial o}{\partial w}$$

代进去，$-3.641 \times 0.199 \times 6 \approx -4.35$，$w$ 动 1 份，损失动 −4.35 份。

<mark>一段一段的斜率乘起来，就是总的斜率，这就是链式法则</mark>。

为什么从后往前乘？因为 1587 个权重，最后都要经过同样的得分、概率、损失。后面那几段算一次，大家就能共用。

## 损失怎么推得分

先算损失对得分的梯度，softmax 和交叉熵合在一起算。结果是：

$$\frac{\partial L}{\partial o_j} = p_j - y_j$$

$y$ 是独热向量，正确的那格是 1。<mark>概率减答案，就这么短</mark>。看看它是怎么推着得分走的：

<Demo name="chain/shove" />

正确答案的概率减去 1，是负的，反方向就是往上推；别的减去 0，是正的，往下推。差得越多，推得越狠；猜准了，就不推了。

::: details 拓展：p − y 是怎么推出来的

设正确答案是第 $c$ 个，$L = -\ln p_c$。把 softmax 代进去：

$$L = -\ln \frac{e^{o_c}}{\sum_k e^{o_k}} = -o_c + \ln \sum_k e^{o_k}$$

对 $o_j$ 求偏导。第二项是：

$$\frac{\partial}{\partial o_j} \ln \sum_k e^{o_k} = \frac{e^{o_j}}{\sum_k e^{o_k}} = p_j$$

第一项只在 $j = c$ 时等于 $-1$，否则是 0，写成一个式子就是 $-y_j$。加起来，$p_j - y_j$。

只有两个答案时，用 [sigmoid](/02-5-softmax#预测用-argmax) 也一样：$\frac{\partial L}{\partial p} = \frac{p - y}{p(1-p)}$，$\frac{\partial p}{\partial z} = p(1-p)$，一乘，分母约掉，还是 $p - y$。

:::

<Kagami>

我手推 $\frac{\partial L}{\partial p}$ 时，第一次写成了 $\frac{-y^2}{p(1-p)}$。检查的办法很简单：代 $y = 1$ 进去，应该得到 $-1/p$，对不上就是错了。后来拆成两项，一项一项求，就没再错。

</Kagami>

考考你：

<Demo name="chain/quiz" />

<Def>
<Term name="链式法则">

$L$ 通过 $p$、$p$ 通过 $o$ 依赖 $w$ 时，$\frac{\partial L}{\partial w} = \frac{\partial L}{\partial p}\frac{\partial p}{\partial o}\frac{\partial o}{\partial w}$。要是 $w$ 能从好几条路影响 $L$，就把每条路的乘积加起来。

</Term>
<Term name="误差">这里专指 p − y：模型给的概率减去答案。它就是损失对得分的梯度。</Term>
</Def>

<Learned />

结果这么干净，是碰巧吗？要是当初不用交叉熵，换成更好想的“差的平方”，会怎么样？
