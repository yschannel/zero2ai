---
title: Write the gradients yourself
description: "Five functions: measuring one by one, three formulas, and the relative error to check them."
pageClass: az-chapter
aside: false
goals:
  - "Write numerical_grad and the gradients of the three regressions without looking at the earlier code"
  - "Check your own gradients with the relative error"
prev:
  text: 3.6 Gradient checking
  link: /en/03-6-check
next:
  text: Chapter 4 Maximum likelihood
  link: /en/04-mle
---

<p class="az-kicker">3.7</p>

# Write the gradients yourself

Five functions: one measures cell by cell, three use a formula, and one does the checking. Before you start, think: <mark>after each step, what is the shape?</mark>

The first one is a little special, because its argument `f` is itself a function. Writing `f(w)` inside asks it to compute the loss once.

<Demo name="practice/gradient" />

The first run takes a moment, because Python has to be fetched into your browser first (a dozen or so MB, so take note if you are on mobile data).

<Issui>

What I got wrong most often here were the brackets. `X.shape(0)` should be `X.shape[0]`, and `(...).sum` was missing its `()`. To remember: attributes take no brackets, doing something takes round ones, picking a value takes square ones.

</Issui>

## Check your own formulas {#核对自己的公式}

Once all five pass, use the measured gradient to check the formulas:

```python
def loss(w):                     # X, y fixed, only w is left
    return ((X @ w - y) ** 2).mean()

mine = mse_grad(w, X, y)
slow = numerical_grad(loss, w)
rel_error(mine, slow)            # should be below 1e-7
```

For logistic regression, just swap both the loss and the gradient.

<Learned />

That is the end of Chapter 3. One thing is still open, though: linear regression uses squares, classification uses cross-entropy. We chose cross-entropy in order to cancel σ′. Was that really just a coincidence?
