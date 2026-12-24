---
title: Distance matrices
description: Two batches of pictures, every pair compared, one whole table computed at once.
pageClass: az-chapter
aside: false
goals:
  - "Say which way an array spreads, given where None was inserted"
  - "Compute the distance matrix between two batches of pictures without a loop, and give the shape at every step"
  - "Estimate how much memory the in-between array needs before running the code"
prev:
  text: 2.1 Euclidean distance
  link: /en/02-1-nearest
next:
  text: 2.3 Dot products and matrix multiplication
  link: /en/02-3-matmul
---

<p class="az-kicker">2.2</p>

# Distance matrices

This time 6 new pictures arrive at once, and each has to be compared with the 3 I have seen. That makes 18 distances, just right for a table:

<Demo name="pairs/table" />

<Brief
  why="What you compare is usually a whole batch. Computing the whole table at once is dozens of times faster than a loop."
  can="Compute the distances between every pair from two batches without a loop, and see in advance whether you have enough memory."
/>

## The loop version {#循环版}

Stack the 6 new pictures into `Q`, with shape `(6, 528)`: 6 shelves for 6 pictures, and 528 numbers per shelf, which are all the cells of one picture. The 3 known ones are still `X`, with shape `(3, 528)`.

The most direct way is three nested loops:

```python
D = np.zeros((6, 3))
for i in range(6):            # new
    for j in range(3):        # known
        total = 0.0
        for k in range(528):  # cells
            total += (Q[i, k] - X[j, k]) ** 2
        D[i, j] = np.sqrt(total)
```

It is correct, but the innermost line runs 6 × 3 × 528 = 9504 times. With more pictures, you will be waiting a long time.

What about writing `Q - X`, as in the last section? No good. In `(6, 528)` and `(3, 528)`, the 6 and the 3 [do not match](/en/01-6-broadcast#能不能铺-看-shape-就知道).

## A column minus a row {#一列减一排}

Start simpler: <mark>every picture has just 1 cell, so one number is one picture</mark>. `q` has 3 numbers, 3 new pictures. `x` has 4 numbers, 4 known pictures.

Every new picture has to subtract every known one, like filling in a multiplication table. At first they are just two unrelated rows of numbers. Use [`None`](/en/01-4-reshape#一排数-是横的还是竖的) to turn `q` into a column, and the rest follows. Tap to go one step at a time, or drag to move back and forth:

<Demo name="pairs/spread" />

In most of the broadcasting so far, only one side was spreading. This time <mark>both sides spread: the column to the right, the row downwards, and together they make a table</mark>.

## Put a whole picture in every cell {#每一格换成一张图}

Now swap each number back for a picture. Before moving anything, get to know the two bookcases: <mark>one shelf is one picture, and the numbers of all its cells sit on that shelf</mark>.

To keep things readable, each picture is still shrunk to 4 cells. `Q` is `(2, 4)`: 2 shelves, 2 new pictures. `X` is `(3, 4)`: 3 shelves, 3 known pictures.

So whatever happens next, each shelf moves as one strip and never comes apart. The moves are the same as before: one side becomes a column, the other a row. There is just one more axis at the end, for the cells of a picture. After subtracting, <mark>each cell of the table holds a whole strip of differences, not one number</mark>. Press each strip into one number, and that is the distance:

<Demo name="pairs/steps" />

To take out one strip of differences, write `diff[i, j]`: <mark>`i` says which new picture, `j` says which known picture</mark>.

<Kagami>

`diff[1, 2]` is the difference between new picture 1 and known picture 2. But which one is subtracted from which? I got it backwards the first time. This is how I finally made sense of it: wherever `None` is inserted, the index of that axis has no effect.

In `Q[:, None, :]` the `None` is at axis 1, so `j` has no effect. It only looks at `i`, which gives new picture `i`, `Q[i]`. In `X[None, :, :]` the `None` is at axis 0, so `i` has no effect. It only looks at `j`, which gives known picture `j`, `X[j]`. So `diff[i, j]` is `Q[i] - X[j]`, new minus known.

</Kagami>

Back to the 6 pictures at the start. The whole table takes just these lines:

```python
# (6, 3, 528)
diff = Q[:, None, :] - X[None, :, :]

# (6, 3)
D = np.sqrt((diff ** 2).sum(axis=2))

# (6,), the best match for each new picture
D.argmin(axis=1)
```

Quick quiz:

<Demo name="pairs/quiz" />

<Def>
<Term name="Distance matrix">The matrix whose row i, column j is the distance between sample i and sample j. For two batches with m and n samples, its shape is (m, n).</Term>
<Term name="Vectorization">Replacing a loop over single elements with an operation on whole arrays. The loop has not disappeared. It now runs in compiled code inside NumPy.</Term>
</Def>

## Compare with itself {#和自己比}

The two batches do not have to be different. To compare `X` with itself, just put `X` in place of `Q`. The table then tells you <mark>how far apart the pictures I have seen are from each other</mark>.

<Demo name="pairs/self" />

The banana and the apple are farthest apart, the banana and the cherries closest. The closer two pictures are, the easier it is for me to mix them up.

The same table also helps you check your code:

- **The diagonal is all 0**: a picture does not differ from itself.
- **It is symmetric about the diagonal**: banana against apple and apple against banana are the same pair. `a - b` and `b - a` differ only in sign, and squaring removes it.

## How much faster? {#快多少}

<Guess name="pairs/race">

About 33 times. Both sides do the same number of subtractions and squarings, 8 million of each. The difference is that every pass through a Python loop has to work out again what type the numbers are, then create a new object for the result. NumPy works it out once and hands the rest to compiled C code, which runs straight through.

Then why not 1000 times? Because it first has to build a very large `diff`, and just moving those numbers around in memory takes a good share of the time.

</Guess>

## How much memory? {#占多少内存}

How big is `diff`? <mark>Multiply all the numbers in its shape, then multiply by 8</mark>, because one float64 takes 8 bytes:

<Demo name="pairs/memory" />

<Kagami>

For 1000 points with 8 numbers each, I guessed that `diff` takes 8 MB. It was 64 MB. I had only multiplied 1000 × 1000 and forgot that every cell of the table still holds 8 numbers.

</Kagami>

<Learned />

When 1000 pictures are compared with each other, the `D` we want is only 8 MB. Yet on the way we build a `diff` of over 4 GB and throw it away. Can we compute `D` directly, without ever building it?
