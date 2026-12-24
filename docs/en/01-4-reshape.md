---
title: Reshaping arrays
description: Give the numbers a new formation without moving a single one.
pageClass: az-chapter
aside: false
goals:
  - "Give a pile of numbers a new shape, and use -1 to let NumPy do the math"
  - "Tell (4,), (1, 4) and (4, 1) apart"
  - "Explain why reshape does not need to move any numbers"
prev:
  text: 1.3 Filtering and changing
  link: /en/01-3-masking
next:
  text: 1.5 Computing along one direction
  link: /en/01-5-axis
---

<p class="az-kicker">1.4</p>

# Reshaping arrays

Someone scrambled the banana. Not one number is missing, and the order has not changed; only the cuts are in the wrong places. Can you put it back together?

<Demo name="reshape/fix" />

<Brief
  why="A picture is a table, but many models accept only one long line of numbers. Before you feed it in, you have to flatten the picture."
  can="Give a pile of numbers a new shape, and know why not a single one has to move."
/>

## A new shape {#换个-shape}

Back to the small bookcase. Whatever its formation was, `reshape` always takes just three steps: <mark>line up, cut evenly, stack into a new bookcase.</mark>

<Demo name="reshape/cut" />

Do you see it? Only the second step really differs. <mark>The shape says how to cut</mark>.

The cuts must be even and must use up the line exactly, so the total count cannot change. That total is called the **size**, and you get it by multiplying all the numbers in the shape. The size of `(3, 4)` is 12, so it can be cut again into `(2, 6)`, but not into `(5, 2)`.

## Too lazy to count? Write -1 {#懒得算-就写-1}

With 12 in total and 3 pieces agreed on, the number in each piece is settled. Leave that work to NumPy: <mark>write -1 for the dimension you do not want to work out</mark>.

<Demo name="reshape/hole" />

Quick question: will these cuts work?

<Demo name="reshape/quiz" />

<Def>
<Term name="reshape">Reads the elements out in order, with the last dimension changing fastest, and fills them into the new shape in the same order. The product of the lengths in the new shape must equal the total number of elements. At most one dimension may be written as -1, to be worked out from the others.</Term>
<Term name="size">The total number of elements in an array, equal to the product of the lengths in its shape.</Term>
</Def>

## Is a line of numbers horizontal or vertical? {#一排数-是横的还是竖的}

Take 4 numbers out of `x` and call them `v`. Is it a row or a column?

<Demo name="reshape/direction" />

Neither. <mark>A one-dimensional array has no direction</mark>. It takes one more dimension to tell horizontal from vertical.

`None` is what adds that dimension: wherever you write it, a dimension of length 1 appears. In other people's code you will also see `np.newaxis`, which is the same thing as `None`.

You can add one to a bookcase too. The shape has three gaps; tap one:

<Demo name="reshape/insert" />

There is an extra 1 but not a single extra number, so what is it for? Keep it in mind for now: broadcasting in 1.6 depends on it entirely.

<Def>
<Term name="Row vector, column vector">Two-dimensional arrays of shape (1, n) and (n, 1). A one-dimensional array of shape (n,) is neither.</Term>
<Term name="None">Interchangeable with <code>np.newaxis</code>. Written inside square brackets, it inserts a dimension of length 1 at that position. <code>np.expand_dims</code> does the same thing, using axis to say where to insert it.</Term>
</Def>

## Why no numbers have to move {#为什么不用搬数字}

[The last page](/en/01-3-masking#改了取出来的-原来的会变吗) said a slice opens a window onto the bookcase. What about `reshape`? If you change the reshaped `b`, what happens to the original `x`?

<Guess name="reshape/share">

`x` changed too, so the two are using the same numbers. But `x` is still one line, which means <mark>the numbers are shared, while each has its own shape</mark>.

</Guess>

<Kagami>

I guessed this one wrong. I thought that once `b` had become several shelves, `x` would become several shelves too. In fact, `reshape` does not touch the shape of `x`. What it gives you is a new way to read it.

</Kagami>

Remember the first of the three steps? In truth, `x` never needs lining up. <mark>In memory, it is one long line already</mark>. The bookcase of `b` is only how it looks.

So here is the question: memory has no shelves and no cells. If you want shelf 1, cell 2 of `b`, where do I look? I jump:

<Demo name="reshape/jump" />

Each shelf has 4 cells, so going down one shelf means jumping over 4 numbers; going right one cell means jumping just 1.

Now switch to `(2, 6)` and tap around. <mark>The line of numbers at the bottom does not move at all. Only the way of jumping changes.</mark> That is why `reshape` does not have to move any numbers.

Every array carries its own way of jumping, called its **strides**: <mark>when you take one step in a direction, how many numbers do you jump?</mark> `(3, 4)` has two directions, down and right, so it has two strides, 4 and 1.

A single line has only one direction, so it has only one stride. The last number in a slice in [1.2](/en/01-2-indexing#一次拿一片), the step, is exactly this: the stride of `x[::2]` is 2, and the stride of `x[::-1]` is -1.

<Demo name="reshape/hop" />

Why does [taking values by condition, on the last page](/en/01-3-masking#改了取出来的-原来的会变吗), have to make a copy? Because the numbers that stay are scattered and may not follow any fixed jump, NumPy simply copies every time.

<Def>
<Term name="Inside an array">A block of memory holding the elements (the buffer), plus a description of how to read it, including shape, dtype and strides. <small>dtype is the type of the elements, such as int64. It decides how many bytes one number takes.</small></Term>
<Term name="strides">A tuple recording, for each dimension, how many bytes to jump in memory when you move forward one step along it. <small>The text above counts in numbers; NumPy prints bytes. Here one number takes 8 bytes, so strides of 4 and 1 show as (32, 8), 2 shows as (16,), and -1 as (-8,).</small></Term>
<Term name="reshape and views">As long as the result can be read with new strides, reshape returns a view. Only when it cannot does it make a copy.</Term>
</Def>

Finally, back to the banana. To flatten it into one long line and feed it to a model, what should you write?

<Demo name="reshape/flat" />

<Learned />

Now you can change formation at will. But so far, the numbers are still the same ones. What if you want to turn a whole shelf of numbers into one, such as the sum of each shelf?
