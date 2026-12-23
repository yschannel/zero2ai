---
title: NumPy：shape、axis 和广播
pageClass: az-chapter
aside: false
goals:
  - 看到 sum(axis=k)，说出结果的 shape
  - 用 keepdims 让压完的结果还能和原数组做运算
  - 判断两个 shape 能不能广播，不能的话怎么改
prev:
  text: 首页
  link: /
next:
  text: 向量化：softmax 和交叉熵
  link: /02-vectorize
---

<p class="az-kicker">第 1 页 · 共 5 页</p>

# NumPy：shape、axis 和广播

<p class="az-lede">数组就是带形状的数字块。这一页只做一件事：让你看到一行代码，就能说出结果的 shape。</p>

<Goals />

<Kicker>问题 1</Kicker>

## sum 之后，少的是哪一维？

<Note title="shape · 形状">数组每一维有多长。(3, 4) 就是第 0 维长 3、第 1 维长 4。</Note>

<Draft>用一两句话引出问题：给读者一个 3 行 4 列的数组，对它求和时加上 axis=0，结果会少掉一维。让读者先猜，别急着看答案。</Draft>

<Demo name="axis" caption="图 1　先选一个 shape 再运行。猜完可以切到 axis=1 再猜一次。" />

### 为什么

<Draft>讲清 axis=0 的意思：沿着第 0 维把数合起来，这一维就消失了。再说 axis=1 是同样的道理。</Draft>

```python
a = np.arange(1, 13).reshape(3, 4)   # (3, 4)  3 行 4 列
a.sum(axis=0)                        # (4,)    第 0 维消失
a.sum(axis=1)                        # (3,)    第 1 维消失
a.sum()                              # ()      全部加成一个数
```

<Draft>换成大一点的数组：一张 28 行 24 列的图，每个格子存的是亮度。让读者用刚学的规则先猜，再拍扁它。</Draft>

<Demo name="flatten" caption="图 2　0 最暗，9 最亮。黄色那一排就是求和的结果。" />

<Kicker>问题 2</Kicker>

## 让每一行减去它自己的平均值

<Note>mean 和 sum 一样，也吃 axis 参数。</Note>

<Draft>从问题 1 自然接过来：学会了 axis，很自然会想先求每一行的平均值，再让每一行减去它。</Draft>

```python
a - a.mean(axis=1)
```

这行能运行吗？

<Predict :options="['能，结果是 (3, 4)', '会报错']" answer="会报错" right="猜对了，确实会报错。下面看看为什么。" wrong="大部分人第一次都会这么猜。它真的会报错，下面看看为什么。">

```text
ValueError: operands could not be broadcast together with shapes (3,4) (3,)
```

</Predict>

### 为什么会报错

<Note title="keepdims">求和、求平均时，把被压掉的那一维留下来，长度变成 1。</Note>

<Draft>讲广播：两个 shape 不一样的数组做运算时，NumPy 会从最右边的维度开始对齐，一维一维比。</Draft>

<div class="az-align-row">
<ShapeAlign :a="[3, 4]" :b="[3]" label-b="mean(axis=1)" title="直接减：对不上" />
<ShapeAlign :a="[3, 4]" :b="[3, 1]" label-b="mean(keepdims)" title="加上 keepdims：对上了" />
</div>

```python
a - a.mean(axis=1, keepdims=True)   # (3, 4)
```

<div class="az-rules">

## 总结成三条规则

<Note>第 2 页写 softmax 时，第 2、3 条马上会用到。</Note>

1. `axis=k`：沿第 k 维合起来，第 k 维消失。
2. `keepdims=True`：那一维留下来，长度变成 1。
3. 广播：从最右边一维开始对齐；长度相等，或者有一个是 1，就能对上；维度不够就在左边补 1。

</div>

## 我踩过的坑

<Pitfall thought="[你问题本里的原话]" actually="[正确的理解]" found="[哪一步对不上、怎么查出来的]" />

## 自检

先在心里讲一遍，再点黑幕看答案。

**01**　一个 shape 为 <Shape>(2, 5)</Shape> 的数组，`sum(axis=1)` 之后是什么 shape？

<Spoiler>[你的答案]</Spoiler>

**02**　想让每一列减去这一列的平均值，该怎么写？需要 keepdims 吗？

<Spoiler>[你的答案]</Spoiler>

**03**　<Shape>(3, 2)</Shape> 和 <Shape>(3,)</Shape> 能广播吗？

<Spoiler>[你的答案]</Spoiler>

<Learned />

<NextQuestion link="/02-vectorize" title="向量化">
这一页我们一直在对整块数组做运算。如果老老实实写 for 循环一个一个算，会慢多少？
</NextQuestion>
