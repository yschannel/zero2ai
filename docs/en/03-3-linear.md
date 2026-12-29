---
title: Linear regression
description: "Derive from the simplest model: the gradient is error times feature, added up."
pageClass: az-chapter
aside: false
goals:
  - "Tell the variables from the fixed numbers, and give the shape of every quantity"
  - "Derive the gradient of the mean squared error: error × feature, added up"
  - "Explain where Xᵀ comes from, beyond \"the shapes match\""
prev:
  text: 3.2 Numerical gradients
  link: /en/03-2-numeric
next:
  text: 3.4 Logistic regression
  link: /en/03-4-logistic
---

<p class="az-kicker">3.3</p>

# Linear regression

Measuring one by one is too slow. Can we derive a formula that gives every partial derivative at once?

The banana model has 1587 parameters. Set it aside for now and start with the simplest model: guessing the price of a banana delivery. There are just two weights, the price per jin (500 g) and the price per kilometre. Adjust them until both orders are right:

<Demo name="residual/guess" />

Two weights can be tuned by hand. 1587 can't. We need to know which way each weight should move, and how far.

<Brief
  why="Linear regression is the simplest model that can be trained, and later models reuse its gradient formula."
  can="Derive the gradient of the mean squared error with respect to the weights, and write it in matrix form."
/>

## Mean squared error {#均方误差}

The predicted price is every feature times its own weight, added up: $\hat y = Xw$. Subtract the real price and you get the **error** $r = Xw - y$.

Errors can be positive or negative and would cancel when added, so square them first, then take the mean. This loss is called the **mean squared error**:

$$L = \frac{1}{n}\sum_{i=1}^{n} r_i^2$$

For every quantity you write, ask: is it one number, n numbers, or d numbers? Here there are n orders and d features:

| quantity | what it is | shape |
| --- | --- | --- |
| $X$ | one row per order, one column per feature | (n, d) |
| $w$ | one weight per feature | (d,) |
| $y$, $r$ | one per order | (n,) |
| $L$ | a single number | () |

The orders have already happened, so $X$ and $y$ can't change. <mark>Only $w$ can vary, so $L$ is a function of $w$</mark>.

<Issui>

At first I read $w_1$ and $w_2$ as "w equals 1 and 2". The subscripts are really names: they are two different weights.

</Issui>

## One order, one weight {#一单-一个权重}

Keep just one order and one weight: $r = wx - y$, $L = r^2$.

$w$ doesn't touch $L$ directly. It changes the error, and the error changes the loss. With a layer in between, use the chain rule and multiply the two slopes:

<Demo name="residual/pass">

- $\dfrac{dL}{dw}$ wanted
- $=$
- $\dfrac{dL}{dr}$ error → loss
- $\cdot$
- $\dfrac{dr}{dw}$ w → error

---

- $=$
- $2r$ twice the error
- $\cdot$
- $x$ feature

</Demo>

Apart from the 2, it is <mark>error × feature</mark>.

## Many orders, many weights {#很多单-很多权重}

Take a larger example: 4 orders with 3 features each, so 3 weights. Spread $r = Xw - y$ out.

<mark>$i$ counts orders and picks a row of $X$; $j$ counts features and picks a column of $X$</mark>:

<Demo name="residual/expand">

- $r_i$ error i
- $=$
- $\displaystyle\sum_j$ along a row
- $X_{ij}$ feature
- $w_j$ weight
- $-$
- $y_i$ price

</Demo>

Move only one $w_j$. In order $i$ it appears only in the term $X_{ij} w_j$, and the other terms stay still:

$$\frac{\partial r_i}{\partial w_j} = X_{ij}$$

But $w_j$ is in every order, so when it moves, all $n$ errors move. The loss is the mean of the $r_i^2$, so differentiate order by order and take the mean. Each order is the same product of two slopes as before:

$$\frac{\partial L}{\partial w_j} = \frac{1}{n}\sum_{i=1}^{n} 2r_i \cdot X_{ij}$$

Move the 2 to the front. <mark>$j$ stays, $i$ goes from 1 to $n$, one term per order</mark>:

<Demo name="residual/add">

- $\dfrac{\partial L}{\partial w_j}$ wanted
- $=$
- $\dfrac{2}{n}$ square, mean
- $\displaystyle\sum_i$ per order
- $r_i$ error
- $X_{ij}$ feature

</Demo>

## Where the transpose comes from {#转置从哪来}

That was a single $j$. With $j$ fixed and $i$ going down, $X_{ij}$ runs along **column** $j$ of $X$. So each cell of the gradient is a column of $X$ dotted with $r$.

But `@` only takes [a row from the left](/en/02-3-matmul#一行碰一列). So lay every column on its side and make it a row:

$$\begin{bmatrix} X_{11} & X_{21} & \cdots & X_{n1} \\ X_{12} & X_{22} & \cdots & X_{n2} \\ \vdots & \vdots & & \vdots \\ X_{1d} & X_{2d} & \cdots & X_{nd} \end{bmatrix} \begin{bmatrix} r_1 \\ r_2 \\ \vdots \\ r_n \end{bmatrix}$$

Look at the subscripts: within a row, the first number $i$ changes and the second number $j$ stays. That is exactly $\sum_i X_{ij}\, r_i$. $X$ laid on its side is $X^\top$:

<Demo name="residual/turn">

- $\nabla L$ all of them
- $=$
- $\dfrac{2}{n}$ square, mean
- $X^\top$ columns → rows
- $r$ error

</Demo>

<Issui>

"Why is there a transpose?" I got it wrong twice in one day. First I said "it looks nicer", then "the shapes don't match without it". The real reason: the cell we want is a column of $X$ dotted with the errors.

</Issui>

<Hitomi>

When the gradient is 0, the error is perpendicular to every column of features. However you adjust w, the loss can't go any lower.

</Hitomi>

## In code {#写成代码}

```python
r = X @ w - y            # (n,)
loss = (r ** 2).mean()   # ()
grad = 2 / n * X.T @ r   # (d,)
```

However many weights there are, one matrix multiplication computes them all.

A quick quiz:

<Demo name="residual/quiz" />

<Def>
<Term name="Linear regression">

Predicts a number with $\hat y = Xw$, usually with the mean squared error as the loss. The constant term (the bias) is added in [5.1](/en/05-1-bias).

</Term>
<Term name="Mean squared error">

$L(w) = \frac{1}{n}\lVert Xw - y \rVert^2$, with gradient $\nabla L = \frac{2}{n} X^\top (Xw - y)$, the same shape as $w$.

</Term>
<Term name="Chain rule">

When $L$ depends on $w_j$ through $r_1, \dots, r_n$, $\frac{\partial L}{\partial w_j} = \sum_i \frac{\partial L}{\partial r_i} \frac{\partial r_i}{\partial w_j}$.

</Term>
</Def>

<Learned />

A price can be any number. But if the question is "is this banana ripe?", there are only two answers. Can we still guess like this?
