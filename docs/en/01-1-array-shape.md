---
title: Arrays and shape
description: How do numbers line up? A few taps on a bookcase will show you.
pageClass: az-chapter
aside: false
goals:
  - "Look at a shape and say how many shelves the bookcase has, and how many cells per shelf"
  - "Write an array with np.array"
  - "Tell arange and linspace apart: which one leaves out the stop?"
prev:
  text: Chapter 1 Getting started with NumPy
  link: /en/01-numpy
next:
  text: 1.2 Taking values by position
  link: /en/01-2-indexing
---

<p class="az-kicker">1.1</p>

# Arrays and shape

In this picture, you see a banana. So what do I see?

<Demo name="pixel/eye" />

<Brief
  why="The pictures and text you send me all arrive as numbers standing in formation. If you cannot read the formation, none of the later code will make sense."
  can="Glance at a shape and say how a pile of numbers is arranged."
/>

With so many numbers, how do I keep them? Picture a bookcase divided into cells. Put the numbers in, and you have an **array**. The banana picture has too many cells, so let us start with a small bookcase:

<Demo name="array-shape/split" />

Each time you split, a place that held one number is cut into several parts, and each part holds a number of its own. That adds a **dimension**, and the number of parts is the **length** of that dimension.

There is only one rule for splitting: <mark>within one dimension, every part must be split into the same number of pieces.</mark> Because everything is this tidy, one number per dimension is all you need to remember. Write them left to right, in the order you split:

<Demo name="array-shape/dims" />

That whole string of numbers is the array's **shape**.

Do not mix up two things: <mark>each number inside is the length of one dimension; how many numbers there are is the number of dimensions.</mark> So `(2, 3, 4)` is three-dimensional, not two and not four. To ask an array `x` directly how many dimensions it has, write `x.ndim`.

What if you split only once? Then the shape has a single number, written `(2,)` with a comma trailing behind. That is not a slip: in Python, `(2)` is just the integer 2. It takes the comma to make a tuple.

<Def>
<Term name="Array">A regular, multidimensional grid of elements that all have the same type.</Term>
<Term name="shape">A tuple that records the length of each dimension of an array, from the outside in. The array has as many dimensions as the tuple has numbers. <small>Tuple: a series of values in parentheses in Python.</small></Term>
</Def>

Quick question: what is the shape of the banana picture at the top?

<Demo name="pixel/eyeSize" />

## Create an array {#创造一个数组}

So how do we create an array?

The most direct way is to write out the numbers one by one and hand them to `np.array`. `np` is NumPy's nickname; everyone calls it that.

<Demo name="array-shape/array" />

Do you see it? The outermost square brackets are the whole bookcase, and <mark>each pair of square brackets inside is one shelf.</mark>

## Let NumPy fill it for you {#让-numpy-帮你填}

But what if the bookcase has thousands of cells? Type them one by one, and a carbon-based model's hands will give out first.

This is where shape comes in handy. Tell NumPy the shape, and the cells fill themselves.

<Demo name="array-shape/fill" />

The dot after `0.` means it is a decimal number, that is, 0.0. By default, `zeros` and `ones` both fill with decimals.

An array can hold only one kind of number. So if a single decimal slips in among the integers, they all become decimals: `np.array([1, 2, 3.5])` gives `[1.  2.  3.5]`.

All the same number is a bit dull? Then let them march forward in line. Try the plus and minus buttons:

<Demo name="array-shape/line" />

The two look very alike. The difference is in the last number: `arange` asks **how far each step goes**, while `linspace` asks **how many numbers you want**. And one more thing to keep straight: <mark>arange leaves out the stop; linspace includes both ends.</mark>

<Def>
<Term name="arange">Starts at the start value and adds the step each time, up to but not including the stop.</Term>
<Term name="linspace">Takes a given number of evenly spaced values between the start and the stop, including both ends.</Term>
</Def>

<Learned />

Good, the numbers have all moved into the bookcase. But once they live there, how do you find the one you want?
