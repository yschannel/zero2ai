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
  text: 3.3 线性回归
  link: /03-3-linear
---

<p class="az-kicker">3.2</p>

# 数值梯度

要沿 $-\nabla L$ 走，得先算出 $\nabla L$，也就是每个参数的斜率。

最直接的办法是**近似**：在旁边再取一个点，用两点连线的斜率，代替脚下的斜率。两个点越近，越接近：

<Demo name="numeric/approach" />

但两个点不能重合，0 ÷ 0 算不出来。所以得到的总是近似值。

<Brief
  why="数值梯度算得慢，但不依赖推导，可以用来验证公式。"
  can="对任意能算出值的函数，近似地求出梯度，并说清误差从哪来。"
/>

## 前向差分

往右挪一小段 $\varepsilon$，两点连线的斜率叫**前向差分**：

$$D_+ = \frac{L(w+\varepsilon) - L(w)}{\varepsilon}$$

它和真的斜率差多少？把 $L(w + \varepsilon)$ 泰勒展开，代进去（$L'$、$L''$ 都取在 $w$ 处）：

<Demo name="numeric/forward">

- $D_+$ 量出的
- $=$
- $L'$ 真的斜率
- $+$
- $\frac{1}{2} L''\varepsilon$ 弯曲
- $+$
- $o(\varepsilon)$ 剩下的

</Demo>

曲线在弯，连线就偏了。误差大致和 $\varepsilon$ 成正比。

## 后向差分

换一边，往左挪，叫**后向差分**：

$$D_- = \frac{L(w) - L(w-\varepsilon)}{\varepsilon}$$

<Demo name="numeric/backward">

- $D_-$ 量出的
- $=$
- $L'$ 真的斜率
- $-$
- $\frac{1}{2} L''\varepsilon$ 弯曲
- $+$
- $o(\varepsilon)$ 剩下的

</Demo>

弯曲那一项，大小一样，正负相反。那把两个取平均呢？

## 中心差分

一正一负，正好抵消，中间的 $L(w)$ 也消掉了。剩下的就是左右两点的连线，叫**中心差分**：

$$D = \frac{D_+ + D_-}{2}$$

$$D = \frac{L(w+\varepsilon) - L(w-\varepsilon)}{2\varepsilon}$$

<Demo name="numeric/central">

- $D$ 量出的
- $=$
- $L'$ 真的斜率
- $+$
- $O(\varepsilon^2)$ 剩下的

</Demo>

<mark>它的误差和 $\varepsilon^2$ 成正比</mark>，缩小得快得多：

| ε | 前向差分的误差 | 中心差分的误差 |
| --- | --- | --- |
| 0.1 | 0.61 | 0.01 |
| 0.01 | 0.0601 | 0.0001 |

<Hitomi>

弯曲那一项，把两头抬得一样高。连线只是平移，斜率不变。

</Hitomi>

## ε 取多大

$\varepsilon$ 越小，误差越小。那就取到最小？拿第 2 章的香蕉模型试试，只动其中一个权重：

<Demo name="numeric/digits" />

太小反而错得更多，问题出在减法上。电脑存一个小数，只记得住约 16 位有效数字。两个损失太像，前面的位数一减就没了，只剩末尾几位，而末尾几位本来就不准。[2.3 的相消](/02-3-matmul#代价)也是这样。

所以太大、太小都不行：

| ε | 哪里出错 | 叫什么 |
| --- | --- | --- |
| 太大 | 连线没贴住切线 | 截断误差 |
| 太小 | 相减以后没剩几位 | 舍入误差 |

<mark>用 `float64`，ε 取 1e-5 左右</mark>。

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

这里的 `w` 必须是一排数。`W` 是 `(3, 528)` 的表，要先[拉平](/01-4-reshape#懒得算-就写-1)成 `(1584,)` 再传进来，在 `f` 里变回 `(3, 528)`，再算损失。直接传表不会报错，但结果是错的。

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

小数只记有限位带来的误差。$\varepsilon$ 越小，除以 $\varepsilon$ 以后它被放得越大。

</Term>
</Def>

<Learned />

要走得快，1587 个偏导数得一次算出来。那就不能靠量，得靠推。从哪里推起？从最简单的模型。
