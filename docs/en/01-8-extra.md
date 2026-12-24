---
title: Small but useful things
description: How lists differ from arrays, sorting, joining. Come back and look them up when you need them.
pageClass: az-chapter
aside: false
prev:
  text: 1.7 Write six little tools yourself
  link: /en/01-7-practice
next:
  text: "Chapter 2: Getting started with image classification"
  link: /en/02-vectorize
---

<p class="az-kicker">Chapter 1 · Extra</p>

# Small but useful things

You can go on without any of these. Skip them if you like, and come back when you need one.

## Lists and arrays: what is the difference? {#列表和数组-差在哪}

Python's built-in lists can hold a pile of numbers too, and they look a lot like arrays. But the same code gives different results:

<Demo name="extra/lists" />

## Sorting {#排序}

There are three ways, and they differ in two respects: <mark>what you are handed, and whether a itself changes.</mark>

<Demo name="extra/sorts" />

The positions `argsort` gives you are just the kind of list described in [1.3](/en/01-3-masking#自己列一张单子). Use them to take values, `a[np.argsort(a)]`, and you get a sorted `a`.

## Joining {#拼接}

Join two lines of numbers into one:

```python
x = np.array([1, 2, 3])
y = np.array([4, 5, 6])
np.concatenate((x, y))   # [1 2 3 4 5 6]
```

Notice the two layers of parentheses: the arrays to join go into a tuple first, and the tuple is handed over as a whole. An array's size is fixed, so what you get is a new array; `x` and `y` have not changed.

## A missing pair of parentheses {#少了一对括号}

<Kagami>

`x.sum` and `x.sum()` are very different. Without parentheses you get the method `sum` itself, and printing it shows `<built-in method sum …>`. Only with parentheses does it actually compute. I have made this mistake twice. Another time it was the other way around: I wrote `x(...)` to take a value, and the error said the array was not callable, meaning it cannot be run like a function.

</Kagami>

It is easy to remember: <mark>parentheses mean “do”, square brackets mean “take”.</mark>

## Column by column {#一列一列地放}

`reshape` normally places numbers shelf by shelf, but it can also go column by column:

<Demo name="extra/order" />

## Are they the same numbers? {#是不是同一份数字}

[1.3](/en/01-3-masking#改了取出来的-原来的会变吗) said that a slice is still those same cells, and only `.copy()` makes a copy. When you are not sure, just ask NumPy:

```python
a = np.arange(6)
np.shares_memory(a, a[::2])
# True, the same data
np.shares_memory(a, a[::2].copy())
# False, a copy was made
```

While we are here, one more word, **contiguous**: the numbers of an array sit side by side in memory with no gaps. `a[::2]` skips as it takes, so it is not contiguous; `.copy()` puts them side by side again.

```python
a[::2].flags['C_CONTIGUOUS']
# False
a[::2].copy().flags['C_CONTIGUOUS']
# True
```
