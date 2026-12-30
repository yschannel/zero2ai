---
title: Bias
description: "Without a bias, a line can only turn about the origin."
pageClass: az-chapter
aside: false
goals:
  - "Say what a line with only w is missing"
  - "Derive the gradient of b, and say why it is a sum of errors"
  - "Add a column of 1s to X and hide b inside w"
prev:
  text: Chapter 5 Training from scratch
  link: /en/05-regression
next:
  text: 5.2 The normal equation
  link: /en/05-2-normal-equation
---

<p class="az-kicker">5.1</p>

# Bias

[3.3](/en/03-3-linear) guessed the price of a delivery with $\hat y = wx$. This time there are 8 orders, and we look only at the weight in jin. What should one jin cost?

<Demo name="linreg/pinned" />

Whatever you try, both ends are off. Is there too little data, or is this kind of line not up to it?

<Brief
  why="Without a bias, a model whose inputs are all 0 can only output 0."
  can="Add a bias to linear regression, derive its gradient, and fold it into the weights."
/>

## A line pinned to the origin {#钉在原点的线}

Put $x = 0$ into $\hat y = wx$ and you get 0. <mark>Whatever w is, the line starts at the origin. It can turn, but it can't move up or down</mark>.

But buying 0 jin still costs a delivery fee. The line should start near 6 yuan, and it can't. More data won't help, and neither will longer training.

What is missing is a number that lifts everything at once, called the **bias** $b$:

<Demo name="linreg/lift">

- $\hat y$ prediction
- $=$
- $w x$ paid for the jin
- $+$
- $b$ base fee

</Demo>

## The gradient of b {#b-的梯度}

One more parameter means one more partial derivative. The loss is the errors squared, then averaged:

$$L = \frac{1}{n}\sum_i r_i^2 \qquad r_i = w x_i + b - y_i$$

Differentiate with respect to $b$. Every term is a square, so differentiate by $r_i$ first, then multiply by the derivative of $r_i$ with respect to $b$:

$$\frac{\partial L}{\partial b} = \frac{1}{n}\sum_i 2 r_i \cdot \frac{\partial r_i}{\partial b}$$

Here $r_i = w x_i + b - y_i$, and the coefficient of $b$ is 1, so $\frac{\partial r_i}{\partial b} = 1$. Substitute, and pull the 2 outside:

<Demo name="linreg/level">

- $\dfrac{\partial L}{\partial b}$ slope of b
- $=$
- $\dfrac{2}{n}$ average, times 2
- $\displaystyle\sum_i r_i$ errors added up

</Demo>

Compare it with [the gradient of $w$](/en/03-3-linear#很多单-很多权重), which had $\sum_i r_i x_i$. Here there is no $x_i$. A 1 stands in its place.

## Hiding b inside w {#把-b-藏进-w}

<mark>b is just a weight whose feature is always 1</mark>. So really add a column of 1s to $X$, and $b$ becomes the last cell of $w$:

<Demo name="linreg/column">

- $\hat y_i$ prediction
- $=$
- $x_{i1} w_1$ jin
- $+$
- $x_{i2} w_2$ km
- $+$
- $1 \cdot b$ base fee

</Demo>

In code:

```python
ones = np.ones((X.shape[0], 1))
Xb = np.hstack((X, ones))   # (n, d) → (n, d + 1)
```

The prediction is a single `Xb @ w` again. [The loss and gradient from 3.3](/en/03-3-linear#写成代码) don't change by a single character: the last cell of $X^\top r$ is the column of 1s times the errors, added up, which is exactly the sum we just derived.

::: details More: why add 1 and not some other number

Add a column of $c$ and its weight has to be $b / c$, which multiplies back to $b$. So anything except 0 would do.

But if $c$ is large, that direction becomes very steep and the learning rate gets hard to choose. [5.4](/en/05-4-scaling) explains why. 1 is the least trouble.

:::

<Issui>

I fell into two traps in these two lines: `np.ones(n, 1)` raises an error, because the shape has to be one tuple, `(n, 1)`. And `np.hstack` takes only one thing, so the two blocks have to go into a tuple first.

</Issui>

<Hitomi>

Other features differ from sample to sample. The bias's feature is always 1, so it treats every sample alike.

</Hitomi>

A quick quiz:

<Demo name="linreg/quiz" />

<Def>
<Term name="bias">

The $b$ in $\hat y = Xw + b$. It lets the line move up and down, so it no longer has to pass through the origin.

</Term>
<Term name="bias trick">Add a column of 1s to X, so that b becomes the last cell of w.</Term>
</Def>

<Learned />

When you tapped "Best fit", w was 2.99 and b was 6.06. Where do these two numbers come from? Can they be computed in one step?
