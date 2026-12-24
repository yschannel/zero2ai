---
title: Computing along one direction
description: Press a whole line of numbers into one.
pageClass: az-chapter
aside: false
goals:
  - "See axis=0 or axis=1 and say which way it presses"
  - "Name the shape after pressing, without drawing anything"
  - "Explain what the 1 left by keepdims is for"
prev:
  text: 1.4 Reshaping arrays
  link: /en/01-4-reshape
next:
  text: 1.6 Broadcasting
  link: /en/01-6-broadcast
---

<p class="az-kicker">1.5</p>

# Computing along one direction

Squash the banana flat, and what is left? Is it the same whether you press down or press right?

<Demo name="reduce/squash" />

<Brief
  why="A picture has hundreds of numbers, too many to take in. A sum, a mean and a maximum all press a line of numbers into one."
  can="Glance at the code and know which way it presses, and what shape is left."
/>

## Which way to press? {#往哪边压}

Back to the small bookcase `m`, whose shape is `(3, 4)`. To squash it, you first have to tell me the direction, and that direction is called the **axis**:

<Demo name="reduce/press" />

The number after `axis` says which number in the shape it means. <mark>axis=0 presses away dimension 0, axis=1 presses away dimension 1. Whichever dimension you press away, its number disappears from the shape.</mark>

This is the easiest thing to get backward: `axis=0` does not mean “add up each shelf separately”. It means “press the shelves away”, and what is left is the sum of each column.

<Kagami>

I got the direction of `axis` backward three separate times. Then I stopped thinking about directions and looked only at the shape: if I want one number per column, the shelf count has to go, so it is `axis=0`. Once it is written, I check the shape of the result: is the number that disappeared the one I meant?

</Kagami>

## What about three dimensions? {#三维呢}

With a three-dimensional bookcase, it is hard to picture which way you are pressing. Luckily the rule has not changed: <mark>just look at the shape</mark>. Tap a number to press it away:

<Demo name="reduce/strike" />

## Not only sums {#不止能加}

Pressing into one number does not have to mean adding. Swap out `sum`, and the rule for `axis` is exactly the same:

<Demo name="reduce/kinds" />

The last one is used a lot. In [1.3](/en/01-3-masking#第一步-挨个问), asking `m > 6` gave a pile of True and False. <mark>Summing it counts how many are True</mark>.

<Def>
<Term name="axis">The number of a dimension, starting from 0; negative numbers count from the end. Summing along axis=k means holding all the other indices fixed, letting only the index of dimension k vary, and adding up those elements. The shape of the result no longer has dimension k.</Term>
<Term name="Reduction">An operation that turns a whole line of numbers into one, such as sum, mean, max or min. The result is a new array; it and the original do not affect each other. <small>The sum of integers is still an integer; the mean becomes a decimal.</small></Term>
</Def>

## Pressed, and now put it back {#压完-还想放回去}

Often you want to take the pressed result back and compute with the original bookcase. For example, to find what fraction of its shelf each number makes up, you divide `m` by the sum of each shelf.

But after pressing, only a line of numbers is left. Which shelf does each one face?

<Demo name="reduce/keep" />

That is what `keepdims=True` means: <mark>do not delete the dimension you pressed away; leave a 1 to hold its place.</mark> The numbers are the same few; only the shape is different.

Quick question, no drawing, just look at the shape:

<Demo name="reduce/quiz" />

<Def>
<Term name="keepdims">Whether a reduction keeps the dimensions that were pressed away. When it is True, their length becomes 1 instead of being removed from the shape. The values and order of the elements stay the same.</Term>
</Def>

Back to the banana at the top. To find how bright each row is, which one should you write?

<Demo name="reduce/which" />

<Learned />

Now the sums of the shelves are `(3, 1)`, and the bookcase is `(3, 4)`. They are clearly not the same size, so how can they be computed together?
