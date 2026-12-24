---
title: Euclidean distance
description: How far apart two pictures are is something you can compute.
pageClass: az-chapter
aside: false
goals:
  - "Explain why the differences between two pictures are squared before they are added up"
  - "See a picture as a point, and say what the distance between two pictures means"
  - "Compute the distances from one picture to many in one line of code, and give the shape at every step"
prev:
  text: Getting started with image classification
  link: /en/02-vectorize
next: false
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

## Compare them cell by cell {#差多少-一格一格比}

A picture is numbers. So subtract the two numbers in the same position and see how much they differ. Let's try it on tiny pictures with only 4 cells.

Now we have the difference in every cell. Add them up, and that is how far apart the pictures are, right? Guess first:

<Guess name="nearest/cancel">

It is 0. The extra and the missing cancel out exactly. The two pictures are clearly different, yet the result says they are identical. The minus signs cause the trouble.

</Guess>

The safe way takes two more steps: <mark>square first, then add</mark>, and take the square root at the end:

<Demo name="nearest/pair" />

## Why square, then take the root? {#为什么是平方-再开方}

There is more than one way to get rid of minus signs. Absolute values would work too. We square and take the root because the result is something you already know.

Shrink the picture until only two cells are left. Let cell 0 be the horizontal coordinate and cell 1 the vertical one, and <mark>a picture becomes a point on a plane</mark>. Drag `b` and see:

<Demo name="nearest/plane" />

This is the Pythagorean theorem, and what it gives is exactly the **distance** between the two points.

A picture with 4 cells, or 528, can no longer be drawn this way, but the computation does not change at all. You can still think of them as points: <mark>the closer the numbers in every cell, the closer the two points.</mark>

<Def>
<Term name="Euclidean distance">

For two arrays of the same shape, add up the squared differences of matching elements, then take the square root: $d(a, b) = \sqrt{\sum_k (a_k - b_k)^2}$. It is never negative, and it is 0 only when the two arrays are identical.

</Term>
</Def>

## Compare with all three at once {#和三张图一起比}

I have seen three pictures, so there are three comparisons to make. Write a loop? No need.

First [lay each picture out as one row](/en/01-4-reshape). Stack the three rows and you get a bookcase `X`, with **one picture per shelf**. The new picture becomes a row too, called `x`. Everything after that is an old friend from Chapter 1:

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
