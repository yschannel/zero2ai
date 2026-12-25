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
next:
  text: 2.5 softmax
  link: /en/02-5-softmax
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

In a real model, `W` is not copied and nobody works out `b` by hand. The model learns both, which comes in later chapters. The three values of `b` in the figure above come from a special method. If you are curious, open this:

::: details Going further: where the `b` in the figure comes from

To be clear, this method covers one case only: `W` is copied straight from the pictures I have seen, and we want "highest score" to mean "nearest".

[The last section](/en/02-3-matmul#把平方拆开) split the squared distance into three terms. For new picture `i` and known picture `j`:

```python
D2[i, j] = (Q_sq[i] + X_sq[j]
            - 2 * G[i, j])
```

- `Q_sq[i]` is the new picture's own sum of squares. For one new picture it is the same whichever answer you compare with, so it doesn't affect which is nearest.
- The smaller the remaining `X_sq[j] - 2 * G[i, j]`, the nearer. Divide by −2 and the direction flips: the larger `G[i, j] - X_sq[j] / 2`, the nearer.

`G[i, j]` is the dot product, which is the score before adding `b`. So the number to add is:

```python
b = -X_sq / 2
```

Let's check with the 4-cell pictures. `x` is a new picture, and the three shelves of `W` are the three known pictures. The comments give each sum of squares:

```python
x = [4, 2, 4, 2]      # new, 40
W = [[8, 3, 6, 4],    # banana, 125
     [4, 1, 4, 2],    # apple, 37
     [9, 5, 3, 3]]    # cherries, 124
```

| Answer | Dot | `b` | Score | Distance² |
| --- | --- | --- | --- | --- |
| banana | 70 | −62.5 | 7.5 | 25 |
| apple | 38 | −18.5 | **19.5** | **1** |
| cherries | 64 | −62 | 2 | 36 |

The score is exactly `(40 - squared distance) / 2`: the nearer, the higher. The dot product alone would pick banana. With `b`, we get apple, which is right.

So "find the nearest picture" from [2.1](/en/02-1-nearest) is a linear layer written another way. This way of classifying has a name: the **minimum distance classifier**.

:::

## A whole batch, one line of code {#一批图-一行代码}

Replace the `X.T` of the last section with `W.T`, then add `b` at the end. The pictures are 4 cells again, `W` is the three known pictures, and `b` is already worked out:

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
