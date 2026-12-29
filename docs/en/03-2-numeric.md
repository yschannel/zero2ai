---
title: Numerical gradients
description: Approximate derivatives with differences. The step can't be too large, or too small.
pageClass: az-chapter
aside: false
goals:
  - "Write the central difference, and explain why it is more accurate than moving to one side only"
  - "Say what goes wrong when ε is too large, and when it is too small"
  - "Write numerical_grad yourself, and say how many losses one run takes"
prev:
  text: 3.1 Gradients
  link: /en/03-1-gradient
next:
  text: 3.3 Linear regression
  link: /en/03-3-linear
---

<p class="az-kicker">3.2</p>

# Numerical gradients

To walk along $-\nabla L$, we first need $\nabla L$, that is, the slope for every parameter.

The most direct way is to **approximate**: take a second point nearby, and use the slope of the line through the two points instead of the slope underfoot. The closer the points, the closer the slopes:

<Demo name="numeric/approach" />

But the two points can't coincide, because 0 ÷ 0 has no value. So the result is always an approximation.

<Brief
  why="Numerical gradients are slow, but they don't depend on any derivation, so they can verify a formula."
  can="Approximate the gradient of any function you can evaluate, and explain where the error comes from."
/>

## Forward difference {#前向差分}

Move a little to the right, by $\varepsilon$. The slope of the line through the two points is the **forward difference**:

$$D_+ = \frac{L(w+\varepsilon) - L(w)}{\varepsilon}$$

How far is it from the true slope? Expand $L(w + \varepsilon)$ as a Taylor series and substitute it ($L'$ and $L''$ are both taken at $w$):

<Demo name="numeric/forward">

- $D_+$ measured
- $=$
- $L'$ true slope
- $+$
- $\frac{1}{2} L''\varepsilon$ bending
- $+$
- $o(\varepsilon)$ the rest

</Demo>

The curve bends, so the line is off. The error is roughly proportional to $\varepsilon$.

## Backward difference {#后向差分}

Move to the left instead, and you get the **backward difference**:

$$D_- = \frac{L(w) - L(w-\varepsilon)}{\varepsilon}$$

<Demo name="numeric/backward">

- $D_-$ measured
- $=$
- $L'$ true slope
- $-$
- $\frac{1}{2} L''\varepsilon$ bending
- $+$
- $o(\varepsilon)$ the rest

</Demo>

The bending term has the same size and the opposite sign. So what if we average the two?

## Central difference {#中心差分}

One plus and one minus cancel exactly, and the $L(w)$ in the middle disappears too. What remains is the line through the left and right points, the **central difference**:

$$D = \frac{D_+ + D_-}{2}$$

$$D = \frac{L(w+\varepsilon) - L(w-\varepsilon)}{2\varepsilon}$$

<Demo name="numeric/central">

- $D$ measured
- $=$
- $L'$ true slope
- $+$
- $O(\varepsilon^2)$ the rest

</Demo>

<mark>Its error is proportional to $\varepsilon^2$</mark>, so it shrinks much faster:

| ε | forward difference error | central difference error |
| --- | --- | --- |
| 0.1 | 0.61 | 0.01 |
| 0.01 | 0.0601 | 0.0001 |

<Hitomi>

The bending term lifts both ends by the same amount. The line only shifts; its slope doesn't change.

</Hitomi>

## How small should ε be? {#ε-取多大}

The smaller $\varepsilon$, the smaller the error. So take the smallest possible? Try it on the banana model from Chapter 2, moving just one of its weights:

<Demo name="numeric/digits" />

Too small makes it worse, and the subtraction is to blame. A computer keeps only about 16 significant digits of a decimal. When two losses are almost the same, the leading digits cancel and only the last few are left, and those were never accurate in the first place. [The cancellation in 2.3](/en/02-3-matmul#代价) was the same thing.

So neither too large nor too small will do:

| ε | what goes wrong | its name |
| --- | --- | --- |
| too large | the line doesn't hug the tangent | truncation error |
| too small | few digits survive the subtraction | rounding error |

<mark>Use `float64`, with ε around 1e-5</mark>.

## In code {#写成代码}

If you can measure one parameter, you can measure 1587: move one at a time, keep the rest still, and what you measure is a [partial derivative](/en/03-1-gradient#从偏导数到梯度).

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
        w[i] = old          # put it back!
        grad[i] = (up - down) / 2e-5
    return grad
```

`f` is a function: hand it the whole `w` and it returns one number. The first line makes a copy, so that the caller's `w` is left alone.

Here `w` must be a single row of numbers. `W` is a `(3, 528)` table, so [flatten](/en/01-4-reshape#懒得算-就写-1) it to `(1584,)` before passing it in, and inside `f` turn it back into `(3, 528)` before computing the loss. Passing the table directly raises no error, but the result is wrong.

<Issui>

I once left out `w[i] = old`, and all five tests still passed. In those functions every cell minds its own business, so a cell that wasn't restored went unnoticed. It only showed up when I switched to `w[0]**2 + 3*w[0]*w[1]`, where two cells are tangled together, and tightened the tolerance to 1e-9.

</Issui>

## The cost {#代价}

Guess first:

<Guess name="numeric/count">

One parameter, one loss on each side. 1587 × 2 = 3174.

</Guess>

Now really measure it. [The three pictures in 3.1](/en/03-1-gradient#梯度的-shape) come out like this, one cell at a time:

<Demo name="numeric/sweep" />

All those losses pay for a single step. A model with hundreds of billions of parameters would need hundreds of billions of losses per step. So <mark>numerical gradients are for checking, not for training</mark>.

A quick quiz:

<Demo name="numeric/quiz" />

<Def>
<Term name="Numerical gradient">

A gradient put together from partial derivatives measured one by one with differences. One computed from a formula is called an analytic gradient.

</Term>
<Term name="Forward difference">

$\frac{L(w+\varepsilon) - L(w)}{\varepsilon}$. If $L$ is twice differentiable, the error is $\frac{1}{2} L''(w)\,\varepsilon + o(\varepsilon)$.

</Term>
<Term name="Central difference">

$\frac{L(w+\varepsilon) - L(w-\varepsilon)}{2\varepsilon}$. If $L$ is three times differentiable, the error is $\frac{1}{6} L'''(w)\,\varepsilon^2 + o(\varepsilon^2)$.

</Term>
<Term name="Truncation error">

The error from $\varepsilon$ not really reaching 0, which is the error in the two entries above. It shrinks with $\varepsilon$.

</Term>
<Term name="Rounding error">

The error from storing only a limited number of digits. The smaller $\varepsilon$, the more it is magnified by dividing by $\varepsilon$.

</Term>
</Def>

<Learned />

To move fast, all 1587 partial derivatives must be computed at once. That can't be done by measuring; it has to be derived. Where do we start? With the simplest model.
