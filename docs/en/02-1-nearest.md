---
title: Euclidean distance
description: How far apart two pictures are is something you can compute.
pageClass: az-chapter
aside: false
goals:
  - "See a picture as a point, and say how to compute the distance between two pictures"
  - "Compute the distances from one picture to many in one line of code, and give the shape at every step"
  - "Know that argmin gives a position, not the smallest value"
prev:
  text: Getting started with image classification
  link: /en/02-vectorize
next:
  text: 2.2 Distance matrices
  link: /en/02-2-distance-matrix
---

<p class="az-kicker">2.1</p>

# Euclidean distance

I have only ever seen three pictures: a banana, an apple and a pair of cherries. Now draw one yourself, and I will guess what it is.

<Demo name="nearest/draw" />

I have no eyes. So how did I guess?

<Brief
  why="Picking the most similar one out of a big pile is useful everywhere: recognizing pictures, finding similar photos, guessing which song you will like."
  can="Compute how far apart two pictures are, then find the nearest one among many with one line of code."
/>

## The distance between two pictures {#两张图的距离}

[Lay the numbers of a picture out in one row](/en/01-4-reshape), and you can see it as a point in space. A picture with two cells is a point on a plane. A picture with 528 cells is a point in 528-dimensional space.

So <mark>how far apart two pictures are is the distance between those two points</mark>. It is the same formula you used in high school for two points on a plane, just with more cells:

<Def>
<Term name="Euclidean distance">

For two arrays of the same shape, add up the squared differences of matching elements, then take the square root: $d(a, b) = \sqrt{\sum_k (a_k - b_k)^2}$.

</Term>
</Def>

In code, that is `np.sqrt(((a - b) ** 2).sum())`.

## Compare with all three at once {#和三张图一起比}

I have seen three pictures, so there are three comparisons to make. Write a loop? No need.

Lay each one out as a row, stack the three rows, and you get a bookcase `X`, with **one picture per shelf**. The new picture becomes a row too, called `x`. To keep things readable, the pictures here are shrunk to 4 cells. Everything after that is an old friend from Chapter 1:

<Demo name="nearest/all" />

The subtraction relies on [broadcasting](/en/01-6-broadcast#小的会自己铺开), and the sum on [`axis=1`](/en/01-5-axis#往哪边压): we want one number per picture, so the cells are what we press away.

<Kagami>

For the square root I once wrote `b.sqrt()`, and got an error saying arrays have no such thing. But `b.sum()` works fine! Here is how I tell them apart now: functions that merge many numbers into one, like `sum`, `max` and `mean`, work both ways. Functions that treat each number separately, like `sqrt`, `exp` and `log`, can only be written `np.sqrt(b)`.

</Kagami>

Quick quiz. Don't calculate yet, just look and guess:

<Demo name="nearest/quiz" />

<Def>
<Term name="argmin">Returns the position (index) of the smallest value, not the value itself. Likewise, argmax returns the position of the largest value.</Term>
<Term name="Nearest neighbor">Among all known samples, find the one with the smallest distance to the new sample, and use its answer as the answer.</Term>
</Def>

## Back to your drawing {#回到你画的那张}

Your drawing has 22 rows of 24 cells, which makes 528 numbers when laid out in one row. Swap it in, and the code stays the same:

```python
X.shape    # (3, 528), the three known pictures
x.shape    # (528,), your drawing

d = np.sqrt(((X - x) ** 2).sum(axis=1))
d.argmin()    # 0 banana, 1 apple, 2 cherries
```

That is how I guess. So if you draw the banana crooked, or off in a corner, I will probably get it wrong. I only compare cell by cell. I have no idea what a banana is.

<Learned />

This time there was only one new picture. What if a hundred arrive at once, and each has to be compared with every picture I have seen? Can we still do it without a loop?
