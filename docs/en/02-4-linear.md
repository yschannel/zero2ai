---
title: Linear layers
description: Instead of comparing with pictures I have seen, give every answer a score directly.
pageClass: az-chapter
aside: false
goals:
  - "Say what one shelf of the weights W and one number of the bias b stand for"
  - "Score a whole batch of pictures with Q @ W.T + b, and give the shape at every step"
  - "Tell which numbers are parameters and which are input"
prev:
  text: 2.3 Dot products and matrix multiplication
  link: /en/02-3-matmul
next: false
---

<p class="az-kicker">2.4</p>

# Linear layers

In the last section, each column of `X.T` in `Q @ X.T` was a picture I had seen. This time, you choose the numbers in that column.

On a cell you paint "plus", the brighter the picture is there, the higher the score. On a "minus" cell, the brighter it is, the more it loses. Try to give the banana the highest score:

<Demo name="linear/paint" />

No distances at all, and the banana still gets picked out. So what exactly did you paint?

<Brief
  why="It is the most common building block of neural networks. The vast majority of a model's parameters live in layers like this one."
  can="Explain what W and b each do, then give a whole batch of pictures all their scores with one line of code."
/>

## Weights {#权重}

Every cell you painted is a number: plus is 1, minus is −1, and unpainted is 0. Numbers like these are called **weights**. Multiply each cell of the picture by its weight, add everything up, and that is the score. It is the [dot product](/en/02-3-matmul#把平方拆开) again.

<mark>A weight says how much this cell matters</mark>. The larger it is, the more the cell matters. If it is negative, a bright cell costs points. If it is 0, the cell is ignored.

You painted only one set, for the banana. Banana, apple and cherries all need a score, so we need three sets, stacked into a bookcase called `W`. It is the same size as `X`, but it means something else: one shelf of `X` is a picture, while <mark>one shelf of `W` is the full set of weights for one answer</mark>.

To keep things easy to see, the pictures are shrunk to 4 cells again:

<Demo name="linear/score" />

## Bias {#偏置}

Where do the weights come from? The laziest way is to use the pictures I have seen as weights, `W = X`: wherever the known banana is bright, add points. Let's try it on the 6 new pictures from 2.2. Yellow marks the answer with the highest score:

<Demo name="linear/bias" />

The apple is the culprit. It has the most bright cells, so whatever picture comes in, a good part of it lines up with the apple, which collects points for nothing. So every answer gets one more number, to take those free points back. This number is called the **bias**, `b`. <mark>There is one per answer, and it does not depend on which picture comes in</mark>.

How much should we take off? The last section already worked it out. The squared distance has three terms:

```python
D2[i, j] = Q_sq[i] + X_sq[j] - 2 * G[i, j]
```

When one new picture is compared with the three answers, `Q_sq[i]` is the same every time, so ignore it. The smaller the remaining `X_sq[j] - 2 * G[i, j]`, the nearer. Flip it around: the larger `G[i, j] - X_sq[j] / 2`, the nearer. So:

```python
W = X
b = -X_sq / 2
```

So "find the nearest picture" from the earlier sections was a linear layer all along. Its `W` and `b` were simply copied from the pictures I had seen. A real model doesn't copy them. It learns them, which comes in later chapters.

## A whole batch, one line of code {#一批图-一行代码}

Replace the `X.T` of the last section with `W.T`, then add `b` at the end. The `W` and `b` here are the copied kind from just now:

<Demo name="linear/batch" />

`O[i, j]` is the score of new picture `i` on answer `j`. With the 6 real pictures:

```python
# W (3, 528), b (3,), Q (6, 528)
O = Q @ W.T + b     # (6, 3)
O.argmax(axis=1)    # (6,), the highest
```

`W` has 3 × 528 = 1584 numbers and `b` has 3, which makes 1587. <mark>These adjustable numbers are called parameters</mark>. The numbers in a picture are the input. They are whatever the picture is, so they are not parameters.

A quick quiz:

<Demo name="linear/quiz" />

<Def>
<Term name="Linear layer">

Multiply the input by a weight matrix, then add a bias: $o = Wx + b$. Strictly speaking, with the bias it is an affine transformation, but everyone calls it a linear layer.

</Term>
<Term name="Parameters">The adjustable numbers in a model. Here, they are W and b.</Term>
<Term name="logits">The raw scores that come straight out of a linear layer. They can be any real numbers, positive or negative, and need not add up to 1.</Term>
</Def>

<Learned />

Among those 6 pictures, picture 4 scored: banana 1133, apple −1561.5, cherries −332. I pick banana. But if you ask how sure I am, 1133 points is no answer. How do we turn scores into probabilities?
