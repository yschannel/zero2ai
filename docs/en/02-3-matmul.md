---
title: Dot products and matrix multiplication
description: You can compute the whole distance table without building that huge array in between.
pageClass: az-chapter
aside: false
goals:
  - "Say which two pictures each number in Q @ X.T is the dot product of"
  - "Look at two shapes and tell whether @ works, and what shape comes out"
  - "Build the distance matrix without diff, and say what this way costs"
prev:
  text: 2.2 Distance matrices
  link: /en/02-2-distance-matrix
next:
  text: 2.4 Linear layers
  link: /en/02-4-linear
---

<p class="az-kicker">2.3</p>

# Dot products and matrix multiplication

In the last section, to find out how far apart two pictures are, we subtracted cell by cell. This time, multiply cell by cell and add everything up:

<Demo name="matmul/overlap" />

Only one number is left. Can it tell me how far apart the two pictures are?

<Brief
  why="Most of the computation inside a model is matrix multiplication. It is also extremely fast, because NumPy hands it to code written specially for it."
  can="Understand what @ computes, then use it to get the whole distance table without building a 4 GB diff."
/>

## Expand the square {#把平方拆开}

The squared distance adds up $(a_k - b_k)^2$ over all the cells. Expand it with the formula from school, then add up each part:

$$\begin{aligned} \sum_k (a_k - b_k)^2 &= \sum_k a_k^2 + \sum_k b_k^2 \\ &\quad - 2\sum_k a_k b_k \end{aligned}$$

Look at the three terms on the right:

- $\sum_k a_k^2$ involves only `a`. Compute it once per picture.
- $\sum_k b_k^2$ involves only `b`. Also once per picture.
- $\sum_k a_k b_k$ is the only one where two pictures meet. It is the "multiply, then add up" from the start.

So yes, it can. <mark>Once you know each picture's own sum of squares and the dot product of every pair, you have all the distances</mark>.

<Def>
<Term name="Dot product">

For two 1-D arrays of the same length, multiply matching elements and add everything up: $a \cdot b = \sum_k a_k b_k$. In code, that is `a @ b`, or `(a * b).sum()`.

</Term>
</Def>

## A row meets a column {#一行碰一列}

2 new pictures and 3 known ones make 6 dot products. Write a loop? No need. This is exactly what matrix multiplication does, and Python writes it as `@`.

Its rule: take a **row** from the first and a **column** from the second. A row of `Q` is already one picture. But in `X`, too, each row is a picture, so `X` has to be turned first, to make each column one picture. The turned `X` is written `X.T`:

<Demo name="matmul/multiply" />

<mark>`G[i, j]` is the dot product of new picture `i` and known picture `j`.</mark>

Quick quiz:

<Demo name="matmul/quiz" />

## Read the shapes {#看-shape}

One look at the shapes also tells you whether `@` works. <mark>The two numbers in the middle must be equal. They disappear, and the two at the ends remain</mark>:

<Demo name="matmul/shapes" />

Don't confuse it with `*`. With `*`, two numbers in the same position are multiplied, and the shape stays the same. With `@`, every row meets every column, and the products are added up as well.

<Kagami>

When computing `diff` in the last section, each strip had to be added up after squaring. My first idea was `@`. But `diff @ diff` simply raises an error. Then it clicked: `@` makes different rows and columns meet each other. When each strip only deals with itself, squaring and `sum` is enough.

</Kagami>

<Def>
<Term name="Matrix multiplication @">Multiplying an (n, k) matrix by a (k, m) matrix gives an (n, m) matrix. Row i, column j is the dot product of row i of the first and column j of the second.</Term>
<Term name="Transpose .T">Swaps the rows and columns of a 2-D array, so (n, d) becomes (d, n). It is a window and moves no data.</Term>
</Def>

## Put the distance matrix together {#拼出距离矩阵}

Expanding gave us three terms. The one where two pictures meet is `G`, and we already have it. The first two are still missing: <mark>each picture's own sum of squares</mark>.

It has nothing to do with the other pictures, so one number per picture is enough. Call it `Q_sq` for `Q` and `X_sq` for `X`, where sq stands for square:

<Demo name="matmul/norms" />

Now all three terms are there. For new picture `i` and known picture `j`, the squared distance is:

```python
D2[i, j] = Q_sq[i] + X_sq[j] - 2 * G[i, j]
```

Do this for every cell. It works like [a column minus a row](/en/02-2-distance-matrix#一列减一排) in the last section: one side becomes a column, the other a row:

<Demo name="matmul/assemble" />

With the 6 real pictures, the whole table takes these lines:

```python
# each picture's sum of squares
Q_sq = (Q ** 2).sum(axis=1)    # (6,)
X_sq = (X ** 2).sum(axis=1)    # (3,)

# dot product of every pair
G = Q @ X.T                    # (6, 3)

# squared distances
D2 = Q_sq[:, None] + X_sq[None, :] - 2 * G

# distances
D = np.sqrt(np.maximum(D2, 0))
```

The last line has an extra `np.maximum(D2, 0)`. Hold on a moment, and you will see why it is there.

## How much faster, how much smaller? {#快多少-省多少}

<Demo name="matmul/race" />

It saves even more memory. For 1000 pictures of 528 cells, every pair compared, `diff` takes 4.2 GB. Now the largest table is `G`, `(1000, 1000)`, which is only 8 MB.

## The price {#代价}

The formula is right, but a computer only keeps a dozen or so digits and drops the rest. Usually that is fine. When two pictures are **very much alike**, it becomes a problem:

<Demo name="matmul/precision" />

The sums of squares are in the thousands, while the real difference is tiny. <mark>When two large, nearly equal numbers are subtracted, the leading digits all cancel, and what is left is exactly the small error from the dropped digits.</mark>

That last `nan` stands for "not a number". A negative number has no square root, yet NumPy does not stop with an error. It only gives a warning, puts `nan` in that cell, and carries on.

The trouble is that it spreads: <mark>add, subtract, multiply, divide or sum, and if a single `nan` is involved, the result is `nan`</mark>. One bad cell spoils everything that uses it later.

Now you know what `np.maximum(D2, 0)` does. It turns cells that came out negative into 0 before the square root, so `nan` never gets a chance to appear.

<Kagami>

I got this version right on the first try, yet the test failed. The two ways differed by about 0.0000001. The code was fine. It was rounding error, and the test was too strict. So when you compare two decimals, don't demand that they be identical. Allow a tiny difference.

</Kagami>

So both ways are useful. With many pictures, use `@`. With few, or when very small distances matter, subtract first and then square, as in the last section.

<Def>
<Term name="Cancellation">When two nearly equal numbers are subtracted, most of their significant digits cancel, so a rounding error that was tiny becomes a large part of the result.</Term>
<Term name="nan">A special floating-point value meaning that no meaningful result exists, as with the square root of a negative number or 0 divided by 0. It is not equal to anything, not even itself.</Term>
<Term name="np.maximum(a, b)">Takes the larger of the two at every position, so the result is as big as the original. np.max is different: it presses a whole row of numbers into one.</Term>
</Def>

<Learned />

Right now, `Q @ X.T` makes the new pictures meet every picture I have seen. But `@` does not care whether that column is a real picture. What if I could choose the numbers in it freely?
