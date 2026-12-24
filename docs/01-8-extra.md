---
title: 零碎但有用的
description: 列表和数组的区别、排序、拼接，用到的时候再来查。
pageClass: az-chapter
aside: false
prev:
  text: 1.7 动手写六个小工具
  link: /01-7-practice
next:
  text: "第 2 章 图像分类入门"
  link: /02-vectorize
---

<p class="az-kicker">第 1 章 · 附</p>

# 零碎但有用的

这几样不影响你往下学。跳过去也行，用到了再回来查。

## 列表和数组，差在哪

Python 自带的列表也能装一堆数，长得还和数组很像。可是同样的写法，结果不一样：

<Demo name="extra/lists" />

## 排序

三种写法，差别在两处：<mark>交给你的是什么，a 自己变没变。</mark>

<Demo name="extra/sorts" />

`argsort` 给的编号，正好是 [1.3](/01-3-masking#自己列一张单子) 说的那种单子。拿它去取数，`a[np.argsort(a)]`，得到的就是排好的 `a`。

## 拼接

把两排数接成一排：

```python
x = np.array([1, 2, 3])
y = np.array([4, 5, 6])
np.concatenate((x, y))   # [1 2 3 4 5 6]
```

注意有两层圆括号：要拼的几个数组，得先装进一个元组，再整个交给它。数组的大小是固定的，所以拼出来的是一个新数组，`x` 和 `y` 都没变。

## 少了一对括号

<Kagami>

`x.sum` 和 `x.sum()` 差很多。没有括号，得到的是 `sum` 这个方法本身，打印出来是 `<built-in method sum …>`；有括号，它才真的去算。这种错我犯过两回。还有一回反过来，取数写成了 `x(...)`，报错说数组 not callable，意思就是它不能像函数那样运行。

</Kagami>

记法很简单：<mark>圆括号是“去做”，方括号是“去取”。</mark>

## 一列一列地放

`reshape` 平时是一层一层地放数，也可以改成一列一列：

<Demo name="extra/order" />

## 是不是同一份数字

[1.3](/01-3-masking#改了取出来的-原来的会变吗) 说过，切片还是原来那几格，`.copy()` 才是抄一份。拿不准的时候，直接问 NumPy：

```python
a = np.arange(6)
np.shares_memory(a, a[::2])
# True，同一份
np.shares_memory(a, a[::2].copy())
# False，抄了一份
```

顺便认识一个词，**连续**：一个数组的数在内存里挨着放，中间没有空隙。`a[::2]` 是跳着取的，所以不连续；`.copy()` 会把它们重新挨着放好。

```python
a[::2].flags['C_CONTIGUOUS']
# False
a[::2].copy().flags['C_CONTIGUOUS']
# True
```
