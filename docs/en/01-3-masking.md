---
title: Filtering and changing
description: You do not know where the numbers are, only what they look like.
pageClass: az-chapter
aside: false
goals:
  - "Pick out the numbers you want with a condition"
  - "Tell apart m[condition], which gives numbers, and nonzero, which gives positions"
  - "Judge whether changing what you took out also changes the original"
prev:
  text: 1.2 Taking values by position
  link: /en/01-2-indexing
next:
  text: 1.4 Reshaping arrays
  link: /en/01-4-reshape
---

<p class="az-kicker">1.3</p>

# Filtering and changing

To crop a picture on the last page, you had to give positions. This time you do not know which cells hold the banana, only that it is brighter than the background. Can you still cut it out?

<Demo name="pixel/pick" />

<Brief
  why="Often you cannot say where the numbers you want are, only what they are like. Cutting out a picture, selecting data and fixing bad values all work this way."
  can="Pick and change numbers with a condition, and judge whether you might change the original array by accident."
/>

It is easier to see on the small bookcase. For example, let us find everything greater than 6, in two steps.

## Step 1: ask every cell {#第一步-挨个问}

<Demo name="masking/ask" />

`m > 6` looks like one question, but it is really 12: every cell answers for itself. So the answer is not a single one either. <mark>It is an array too, with the same shape as m, only it holds True and False instead of numbers</mark>.

Since it is an array, you can give it a name and keep it. People usually call it `mask`, and that is the term for it: a **mask**.

## Step 2: lay it on top {#第二步-盖上去}

Put `mask` in the square brackets, and it is like laying it over the bookcase: <mark>only the cells marked True stay</mark>.

<Demo name="masking/cover" />

You can also write both steps on one line: `m[m > 6]`. Read it as before, inside first, then outside.

Why do you get a line, and not a bookcase? Because the cells that stay are scattered here and there, and each shelf often keeps a different number of them. They cannot form a tidy bookcase, so they line up instead.

## More than one condition {#不止一个条件}

What if you want “greater than 3 and also less than 9”? Ask each condition separately, then combine them:

<Demo name="masking/combine" />

`&` means both must hold, `|` means either is enough, and `~` flips the answer. One thing is easy to get wrong: <mark>every condition needs its own parentheses</mark>, or you get an error. Python's usual `and` and `or` do not work here either.

Try it yourself. Tap every cell that will be taken out:

<Demo name="masking/quiz" />

## Where do they live? {#它们住在哪}

What you just got were the numbers themselves. To learn their addresses, ask `nonzero`:

<Demo name="masking/where" />

What it actually hands you is a tuple like this:

```python
(array([0, 1, 2]), array([2, 0, 2]))
```

Why two arrays? Because the bookcase has two dimensions: the first holds all the shelf numbers, the second all the cell numbers. <mark>There are as many arrays as there are dimensions</mark>. To get the addresses back, read them in pairs, top and bottom: (0, 2), (1, 0), (2, 2).

You can use these addresses directly to take values: `m[np.nonzero(m > 8)]` brings back exactly 12, 9 and 11. So keep them straight: <mark>m[condition] gives numbers, nonzero gives positions.</mark>

## Write your own list {#自己列一张单子}

If positions can be used to take values, can I skip the condition and write a list of positions myself? Yes. Start again with one line of numbers, and tap the cells you want, in order:

<Demo name="masking/list" />

Two layers of square brackets, each with its own job: <mark>the outer one still means “take”, and the inner one is a list</mark> of the cells you want.

A slice can only take values at equal distances, but a list is up to you: go backward, or ask for the same cell twice.

<Def>
<Term name="Boolean indexing">Taking values with an array of True and False (a mask) of the same shape. Elements at all True positions are taken in order from the outside in, and the result is a one-dimensional array.</Term>
<Term name="nonzero">Returns a tuple with one array per dimension, each recording the indices of the True values along that dimension, in order.</Term>
<Term name="Fancy indexing">Taking values with a list of integer indices. Elements come out in the order given, and the same index may appear more than once.</Term>
</Def>

## Changing numbers {#改数}

Found them. How do you change them? There is nothing new to learn: <mark>put the expression that takes the values on the left of the equals sign, and it changes them</mark>. Tap a line to try it:

<Demo name="masking/edit" />

The banana that lit up all at once at the top used the third way: pick out the banana with a condition, then set it all to 9.

## Change what you took out: does the original change? {#改了取出来的-原来的会变吗}

Just now you edited the bookcase directly. What if you first take a piece out, give it a name, and then change that? Will `m` change along with it? Guess first, then run:

<Guess name="masking/view-guess">

It changes. A slice **does not move the numbers away**. It only opens a window onto the bookcase, and what you see through the window is still those same cells. An array like this is called a **view**.

</Guess>

What about values taken by condition?

<Guess name="masking/copy-guess">

This time it does not change. The cells that stay are scattered, so there is no tidy window to open, and NumPy has to **copy them out** for you. You changed the copy; the bookcase was not touched. This is called a **copy**.

</Guess>

Taking values with a list also makes a copy. So there is nothing to memorize; just look at what is written in the square brackets:

<Demo name="masking/rules" />

<mark>Slices open a window; conditions and lists make a copy.</mark> If you do not want the original to change, add `.copy()` at the end to make an explicit copy.

<Kagami>

I fell into this one twice. I wrote `c = x[x > 9]` and then set all of `c` to 0, thinking `x` would change too. It did not budge. To change `x` itself, do it in one step: `x[x > 9] = 0`.

</Kagami>

One last question: will `m` change?

<Demo name="masking/change" />

<Def>
<Term name="View">An array that shares the same data as the original. Change either one and the other changes too. A slice gives you a view.</Term>
<Term name="Copy">An array with its own separate data; it and the original do not affect each other. Boolean indexing and fancy indexing give you copies.</Term>
</Def>

<Learned />

Not one number was moved, and yet a new array appeared. That window is quite something. So could we also leave the numbers where they are and just give them a new formation?
