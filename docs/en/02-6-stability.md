---
title: Numerical stability
description: The formula is right, yet the computer gives nan. What goes wrong, and how to rewrite it safely.
pageClass: az-chapter
aside: false
goals:
  - "Say what the computer gives when the number inside np.exp is too large or too small"
  - "Explain why subtracting the maximum first keeps the probabilities the same, and why it never overflows"
  - "Compute softmax shelf by shelf for a batch of pictures, and give the shape at every step"
prev:
  text: 2.5 softmax
  link: /en/02-5-softmax
next:
  text: 2.7 Cross-entropy
  link: /en/02-7-cross-entropy
---

<p class="az-kicker">2.6</p>

# Numerical stability

At the end of the last section, the banana I was surest of got a probability of `nan`. Here is that picture again. Drag the slider to bring the scores slowly back from "divided by 500" to their original size, and see where it breaks:

<Demo name="stable/grow" />

Not a character of the formula changed. The numbers got just a little larger, and the calculation failed. Why?

<Brief
  why="nan spreads. When training a model, a single nan often turns the whole model into nan within a few steps, and softmax is one of the likeliest places for it to start."
  can="Spot where nan can appear, and write a softmax that never overflows and handles a whole batch of pictures at once."
/>

## Overflow {#溢出}

$e^x$ grows extremely fast. In mathematics it can be as large as it likes. In a computer, a number takes up only 8 bytes, and the largest it can hold is about $1.8 \times 10^{308}$.

Anything larger doesn't fit, and NumPy writes it as `inf`, short for infinity. Drag to see how large is too large:

<Demo name="stable/limit" />

So this is where the `nan` came from:

```python
o = np.array([1133, -1561.5, -332])
e = np.exp(o)    # [inf, 0., 6.52e-145]
e.sum()          # inf
e / e.sum()      # [nan, 0., 0.]
```

`inf` only says "too large to fit". It doesn't remember how large. So `inf / inf` can't be worked out, and the result can only be [nan](/en/02-3-matmul#代价).

Another one. Guess first:

<Guess name="stable/guess">

All three scores are too large. After `exp` they are all `inf`, and after the division they are all `nan`.

<Kagami>

My answer was `[0.090, 0.245, 0.665]`. That is the mathematical answer, but the question was what the computer gives. So ask one more thing: is there a step in between where a number gets too large or too small to fit?

</Kagami>

</Guess>

## Subtract the maximum first {#先减最大值}

Things break because the scores are too large, so make them smaller. The last section showed exactly how: [subtract the same number from every score and the probabilities don't change](/en/02-5-softmax#平移和缩放).

Which number? <mark>The largest one</mark>. Why not the smallest? Try it:

<Demo name="stable/slide" />

Once the largest is subtracted:

- The largest becomes 0 and all the others are negative. $e^x$ is at most 1, so it never becomes `inf`.
- For the largest one, $e^0$ is exactly 1. The total is at least 1, so 0 ÷ 0 never happens.

Scores very far below the largest still become 0. That is fine: their probabilities were too small to matter anyway.

```python
def softmax(o):
    shifted = o - o.max()   # new
    e = np.exp(shifted)
    return e / e.sum()

softmax(o)   # [1., 0., 0.]
```

The banana from the start, with its 1133 points, now works.

## softmax shelf by shelf {#按层算-softmax}

Scoring a batch of pictures in [2.4](/en/02-4-linear#一批图-一行代码) gave a table `O`: <mark>one shelf is one new picture, and one cell is its score on one answer</mark>. Each picture needs its own probabilities, so finding the maximum and summing are both done shelf by shelf.

Each shelf gives one number, which then has to go back and meet every cell of that shelf. So [keepdims](/en/01-6-broadcast#每一层减去自己的平均值) is a must:

<Demo name="stable/rows" />

In code, now with 6 new pictures:

```python
row_max = O.max(axis=1, keepdims=True)
e = np.exp(O - row_max)
row_sum = e.sum(axis=1, keepdims=True)
P = e / row_sum
```

`O` is `(6, 3)`. `row_max` and `row_sum`, with one number left per shelf, are `(6, 1)`. `e` and `P` are still `(6, 3)`.

`P[i, j]` is the probability I give to new picture `i` being answer `j`.

<Kagami>

I once wrote the shape of `O - row_max` as `(n, 1)`. It is `(n, k)`. Only operations that press a direction away, like `max` and `sum`, make the shape smaller. In a subtraction the smaller one spreads out, and the result keeps the full size.

</Kagami>

::: details Going further: don't wait for a warning

When `inf` or `nan` appears, NumPy gives a warning, but you can't rely on it:

- By default, Python shows the same warning from the same place only once. If it happens again, it stays silent.
- When a number is so small that it becomes 0, there is no warning at all.

It is safer to check for yourself:

```python
assert np.isfinite(P).all()
```

`np.isfinite` checks every cell: an ordinary number gives `True`, while `inf` or `nan` gives `False`. If even one cell is bad, `assert` raises an error on the spot.

:::

A quick quiz:

<Demo name="stable/quiz" />

<Def>
<Term name="Overflow">The result is too large for a floating-point number and becomes inf. The largest float64 is about 1.8 × 10³⁰⁸, so np.exp overflows once its input reaches 710.</Term>
<Term name="Underflow">The result is so close to 0 that it can't be represented, and becomes 0.</Term>
<Term name="Numerically stable">Two forms that are equal in mathematics may not give the same result on a computer. A form that doesn't overflow along the way or magnify errors is called numerically stable.</Term>
</Def>

<Learned />

Now the probabilities can be worked out for every picture. Take new picture 3, which shows cherries. With the scores still divided by 500, I give cherries a probability of 0.795. Is that a good guess or a bad one? Can one number say it clearly?
