---
title: 数值稳定性
description: 公式没错，电脑却算出 nan。毛病出在哪，怎么改写才不会出事。
pageClass: az-chapter
aside: false
goals:
  - "说出 np.exp 里的数太大、太小时，电脑各算出什么"
  - "说清先减最大值为什么不改变概率，又为什么不会溢出"
  - "给一批图按层算 softmax，并说出每一步的 shape"
prev:
  text: 2.5 softmax
  link: /02-5-softmax
next:
  text: 2.7 交叉熵
  link: /02-7-cross-entropy
---

<p class="az-kicker">2.6</p>

# 数值稳定性

上一节最后，我最有把握的香蕉，概率成了 `nan`。还是那张图，拖一拖，让得分从“除以 500”慢慢变回原来的大小，看是哪一步出的事：

<Demo name="stable/grow" />

公式一个字没改，数大了一点点就算不出来。为什么？

<Brief
  why="nan 会传染。训练模型时，一处算出 nan，常常没几步，整个模型就全是 nan。softmax 是最容易出事的地方之一。"
  can="看出哪里会出 nan，并写出一个不会溢出、一次算一批图的 softmax。"
/>

## 溢出

$e^x$ 涨得飞快。在数学里，它想多大就多大；可是在电脑里，一个数只占 8 个字节，装得下的最大的数，大约是 $1.8 \times 10^{308}$。

再大就装不下了，NumPy 会写成 `inf`，是 infinity，“无穷大”的意思。拖一拖，看多大会装不下：

<Demo name="stable/limit" />

所以，刚才的 `nan` 是这么来的：

```python
o = np.array([1133, -1561.5, -332])
e = np.exp(o)    # [inf, 0., 6.52e-145]
e.sum()          # inf
e / e.sum()      # [nan, 0., 0.]
```

`inf` 只说明“大到装不下”，并没记住到底是多大。所以 `inf / inf` 没法算，只能是 [nan](/02-3-matmul#代价)。

再来一组，先猜：

<Guess name="stable/guess">

三个得分都太大，取完 `exp` 全是 `inf`，一除，全是 `nan`。

<Kagami>

我答的是 `[0.090, 0.245, 0.665]`。那是数学上的答案，可题目问的是电脑会算出什么。所以要多问一句：中间有没有哪一步，大到或者小到装不下？

</Kagami>

</Guess>

## 先减最大值

得分太大才出事，那就把它们变小。上一节正好说过，[每个得分都减去同一个数，概率不变](/02-5-softmax#平移和缩放)。

减哪个数好？<mark>减最大的那个</mark>。为什么不是最小的？自己试试：

<Demo name="stable/slide" />

减掉最大的以后：

- 最大的变成 0，其余都是负数。$e^x$ 最大也只有 1，不会变成 `inf`。
- 最大的那个，$e^0$ 正好是 1。总和至少是 1，不会出现 0 ÷ 0。

离最大值特别远的，还是会变成 0。没关系，它的概率本来就小到可以不计。

```python
def softmax(o):
    shifted = o - o.max()   # 只多了这一步
    e = np.exp(shifted)
    return e / e.sum()

softmax(o)   # [1., 0., 0.]
```

开头那张香蕉，1133 分，这回算出来了。

## 按层算 softmax

[2.4](/02-4-linear#一批图-一行代码) 给一批图打分，得到的 `O` 是一张表：<mark>一层是一张新图，一格是它在一个答案上的得分</mark>。概率要每张图各算各的，所以找最大值、求和，都是一层一层来。

算完一层得一个数，还要放回去和这一层的每一格算，所以 [keepdims](/01-6-broadcast#每一层减去自己的平均值) 一定要写：

<Demo name="stable/rows" />

写成代码，换成 6 张新图：

```python
row_max = O.max(axis=1, keepdims=True)
e = np.exp(O - row_max)
row_sum = e.sum(axis=1, keepdims=True)
P = e / row_sum
```

`O` 是 `(6, 3)`。每层只剩一个数的 `row_max` 和 `row_sum` 是 `(6, 1)`，`e` 和 `P` 还是 `(6, 3)`。

`P[i, j]` 是我觉得第 `i` 张新图是第 `j` 个答案的概率。

<Kagami>

`O - row_max` 的 shape，我写成过 `(n, 1)`，其实是 `(n, k)`。只有 `max`、`sum` 这种把一个方向压掉的运算，才会让 shape 变小；相减的时候，小的那个会铺开，结果还是原来那么大。

</Kagami>

::: details 拓展：别等警告来提醒你

算出 `inf` 或 `nan` 的时候，NumPy 会给警告，但靠不住：

- 同一个地方的同一种警告，Python 默认只显示一次，后面再出事就不吭声了。
- 太小变成 0，一次警告都没有。

更稳妥的办法是自己查一遍：

```python
assert np.isfinite(P).all()
```

`np.isfinite` 逐格检查：是正常的数就是 `True`，是 `inf` 或 `nan` 就是 `False`。只要有一格不对，`assert` 会当场报错。

:::

考考你：

<Demo name="stable/quiz" />

<Def>
<Term name="溢出">结果太大，超出浮点数能表示的范围，变成 inf。float64 最大约为 1.8 × 10³⁰⁸，所以 np.exp 的输入到 710 就会溢出。</Term>
<Term name="下溢">结果太接近 0，小到表示不了，变成 0。</Term>
<Term name="数值稳定">数学上相等的写法，在电脑上算出来不一定一样。中间不溢出、误差也不会放大的写法，叫数值稳定的写法。</Term>
</Def>

<Learned />

现在，每张图的概率都算得出来了。比如第 3 张新图，画的是樱桃，得分还是除以 500，我给樱桃的概率是 0.795。这算猜得好，还是猜得差？能不能用一个数说清楚？
