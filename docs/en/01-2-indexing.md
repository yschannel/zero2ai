---
title: Taking values by position
description: Give an address to find one number; make two cuts to take a patch.
pageClass: az-chapter
aside: false
goals:
  - "Use indices to find any number in the bookcase"
  - "Read m[1:2, 2:] and see which patch it cuts out"
  - "Explain the difference between m[:2, 1] and m[:2][1]"
prev:
  text: 1.1 Arrays and shape
  link: /en/01-1-array-shape
next:
  text: 1.3 Filtering and changing
  link: /en/01-3-masking
---

<p class="az-kicker">1.2</p>

# Taking values by position

A picture has so many cells, and I want just one part of it. How do I take it out?

<Demo name="pixel/cut" />

<Brief
  why="Cropping a picture or pulling a few records out of a big pile of data both come down to giving positions."
  can="Take any cell, any shelf or any patch out of an array."
/>

To crop a patch, you first need to find a single cell. Back at the small bookcase, just give the address: first which shelf, then which cell. I do have one habit when I count, though: <mark>I start from 0</mark>. Tap any cell to see:

<Demo name="indexing/find" />

The numbers in the square brackets are called **indices**. To count from the end, use negative numbers: <mark>-1 is the last one</mark>, with no need to count how many there are first.

<Def>
<Term name="Index">The position of an element along one dimension, starting from 0. It takes as many indices as the array has dimensions to pin down one element.</Term>
</Def>

What if you give only the shelf and not the cell? Tap a shelf number on the left of the bookcase, and you get **the whole shelf**.

## One pair of brackets is one step {#一对方括号-就是一步}

The shelf you took out is an array too. So you can go on searching inside it:

<Demo name="indexing/steps" />

<mark>Each pair of square brackets is one step, and the next step works on the result of the one before.</mark> So `m[1][2]` is two steps, while `m[1, 2]` gets there in one. This time they give the same result, but remember the difference. You will need it very soon.

## Take a stretch at a time {#一次拿一片}

You can take a cell, and you can take a shelf. What about a stretch in the middle? Try it on a single line of numbers first:

<Demo name="indexing/slice" />

This is called a **slice**, written `start:stop:step`. It has the same temperament as `arange`: <mark>it leaves out the stop</mark>.

You can skip whatever you do not feel like writing: no start means from the beginning, no stop means to the very end, no step means one after another. If only a `:` is left, it means everything.

## A bookcase takes two cuts {#书柜要切两刀}

One line of numbers needed only one cut. A bookcase has two dimensions, so make two cuts with a comma between them: <mark>left of the comma cuts shelves, right of it cuts cells</mark>. Each cut is written exactly as before.

<Demo name="indexing/two" />

Now you do the cutting. Press on one cell, drag to another, and watch what the two cuts become:

<Demo name="indexing/drag" />

Notice the shape: <mark>give a single number and that dimension is gone; give a range and it stays.</mark>

## One comma apart {#差一个逗号}

Now look back at the two ways of writing from earlier. With slices, they are no longer the same thing:

<Demo name="indexing/comma" />

The left one is a single step: from the first two shelves, take cell 1 of each. The right one is two steps: take the first two shelves, then take shelf 1 from **what you just took out**.

<Def>
<Term name="Slice"><code>start:stop:step</code>. Along one dimension, takes an element every step, beginning at the start and ending before the stop, which is not included.</Term>
<Term name="Chained brackets"><code>m[a][b]</code> first computes <code>m[a]</code>, then takes <code>[b]</code> of that result. Every pair of square brackets starts counting again from dimension 0 of the current array.</Term>
</Def>

Quick question: what is the shape of the banana stem cropped at the top?

<Demo name="pixel/cutSize" />

<Learned />

That is all there is to taking values by position. But what if you do not know where something is, only what it looks like?
