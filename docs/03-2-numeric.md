---
title: 数值梯度
description: 用差分逼近导数。步子不能太大，也不能太小。
pageClass: az-chapter
aside: false
goals:
  - "写出中心差分，并说清它为什么比只挪一边准"
  - "说清 ε 太大和太小，各会出什么错"
  - "自己写出 numerical_grad，并说出算一次要多少次损失"
prev:
  text: 3.1 梯度
  link: /03-1-gradient
next:
  text: 3.3 链式法则
  link: /03-3-chain
---

<p class="az-kicker">3.2</p>

# 数值梯度

要沿 $-\nabla L$ 走，得先算出 $\nabla L$。先看只有一个参数 $w$ 的时候。

斜率是 $L$ 变了多少，除以 $w$ 动了多少。那就在旁边再取一个点，量一量。把它挪近，看比值：

<Demo name="numeric/approach" />

越近越准，却不能重合。数学靠极限跨过 0 ÷ 0；电脑做不了极限，只能停在离得很近的地方。

<Brief
  why="数值梯度算得慢，但不依赖推导，可以用来验证公式。"
  can="对任意能算出值的函数，求出梯度，并说清误差有多大。"
/>

## 前向差分

停下的那段距离，记作 $\varepsilon$。从 $w$ 往右挪 $\varepsilon$，量出的斜率叫**前向差分**：

$$D_+ = \frac{L(w+\varepsilon) - L(w)}{\varepsilon}$$

它和真的斜率差多少？把 $L(w + \varepsilon)$ 泰勒展开，代进去（$L'$、$L''$ 都取在 $w$ 处）：

<Demo name="numeric/forward">

- $D_+$ 往右量
- $=$
- $L'$ 真的斜率
- $+$
- $\frac{1}{2} L''\varepsilon$ 弯曲
- $+$
- $o(\varepsilon)$ 剩下的

</Demo>

误差主要来自弯曲，和 $\varepsilon$ 成正比：$\varepsilon$ 缩到十分之一，它也只缩到十分之一。能不能干脆消掉它？

## 中心差分

换一边，往左量，$D_- = \frac{L(w) - L(w-\varepsilon)}{\varepsilon}$：

<Demo name="numeric/central">

- $D_-$ 往左量
- $=$
- $L'$ 真的斜率
- $-$
- $\frac{1}{2} L''\varepsilon$ 弯曲
- $+$
- $o(\varepsilon)$ 剩下的

---

- $\dfrac{D_+ + D_-}{2}$ 取平均
- $=$
- $L'$ 真的斜率
- $+$
- $O(\varepsilon^2)$ 剩下的

</Demo>

弯曲那一项，一正一负，正好抵消。把平均写开，中间的 $L(w)$ 也消掉了，这就是**中心差分**：

$$\frac{D_+ + D_-}{2} = \frac{L(w+\varepsilon) - L(w-\varepsilon)}{2\varepsilon}$$

<mark>它的误差和 $\varepsilon^2$ 成正比</mark>，缩小得快得多：

| ε | 前向差分的误差 | 中心差分的误差 |
| --- | --- | --- |
| 0.1 | 0.61 | 0.01 |
| 0.01 | 0.0601 | 0.0001 |

<Hitomi>

弯曲那一项，把两头抬得一样高。连线只是平移，斜率不变。

</Hitomi>

## ε 取多大

既然误差和 $\varepsilon^2$ 成正比，那 $\varepsilon$ 越小越好？拿第 2 章的香蕉模型试试，只动其中一个权重：

<Demo name="numeric/digits" />

小到某个地方，反而越来越错。这次不怪弯曲，怪电脑：小数只记得住约 16 位有效数字，每个损失都带着一点**舍入误差** $\delta$。两个损失一减，相同的位数没了（[2.3 那次相消](/02-3-matmul#代价)），$\delta$ 还在，再除以很小的 $\varepsilon$，就被放大了：

<Demo name="numeric/total">

- $\lvert \text{误差} \rvert$ 量出来差多少
- $\le$
- $a\,\varepsilon^2$ 弯曲
- $+$
- $\dfrac{\delta}{\varepsilon}$ 舍入

</Demo>

$a$ 由曲线弯得多厉害决定。一项要 $\varepsilon$ 小，一项要 $\varepsilon$ 大，最低点在中间：<mark>用 `float64`，ε 取 1e-5 左右</mark>。

::: details 拓展：1e-5 是怎么来的

和最小的地方，导数是 0：

$$2a\varepsilon - \frac{\delta}{\varepsilon^2} = 0 \;\Rightarrow\; \varepsilon = \sqrt[3]{\frac{\delta}{2a}}$$

$\delta$ 大约是 $10^{-16}$。只要 $a$ 不太离谱，立方根就在 $10^{-6}$ 到 $10^{-5}$ 之间。

:::

## 写成代码

一个参数会量了，1587 个也一样：每次只动一个，其余不动，量出来的就是[偏导数](/03-1-gradient#从偏导数到梯度)。

```python
def numerical_grad(f, w):
    w = np.array(w, dtype=np.float64)
    grad = np.zeros_like(w)
    for i in range(len(w)):
        old = w[i]
        w[i] = old + 1e-5
        up = f(w)
        w[i] = old - 1e-5
        down = f(w)
        w[i] = old          # 改回去！
        grad[i] = (up - down) / 2e-5
    return grad
```

`f` 是一个函数，把整个 `w` 交给它，它还你一个数。第一行先抄一份，免得动到别人的 `w`。

<Issui>

我漏写过 `w[i] = old`，五个测试居然全过了。因为那几个函数，每一格各管各的，前面没改回去，后面也看不出来。换成 `w[0]**2 + 3*w[0]*w[1]`，两格缠在一起，再把允许的误差收紧到 1e-9，它才露馅。

</Issui>

## 代价

先猜：

<Guess name="numeric/count">

一个参数，两边各算一次损失。1587 × 2 = 3174 次。

</Guess>

真的量一遍，[3.1 那三张图](/03-1-gradient#梯度的-shape)就是这样一格一格出来的：

<Demo name="numeric/sweep" />

这么多次损失，只够走一步。参数上千亿的模型，一步就要算几千亿次。所以<mark>数值梯度只用来检查，不用来训练</mark>。

考考你：

<Demo name="numeric/quiz" />

<Def>
<Term name="数值梯度">

用差分逐个量出偏导数，拼成的梯度。由公式算出的，叫解析梯度。

</Term>
<Term name="前向差分">

$\frac{L(w+\varepsilon) - L(w)}{\varepsilon}$。$L$ 二阶可导时，误差是 $\frac{1}{2} L''(w)\,\varepsilon + o(\varepsilon)$。

</Term>
<Term name="中心差分">

$\frac{L(w+\varepsilon) - L(w-\varepsilon)}{2\varepsilon}$。$L$ 三阶可导时，误差是 $\frac{1}{6} L'''(w)\,\varepsilon^2 + o(\varepsilon^2)$。

</Term>
<Term name="截断误差">

$\varepsilon$ 没有真的走到 0 带来的误差，就是上面两条里的误差，随 $\varepsilon$ 变小。

</Term>
<Term name="舍入误差">

小数只记有限位带来的误差。在中心差分里最多是 $\frac{\delta}{\varepsilon}$，随 $\varepsilon$ 变小而放大。

</Term>
</Def>

<Learned />

要走得快，1587 个偏导数得一次算出来。那就不能靠量，得靠推。可损失离权重隔着得分、概率好几层，从哪里推起？
