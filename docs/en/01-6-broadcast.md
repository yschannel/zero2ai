---
title: Broadcasting
description: Different formations can still be computed together.
pageClass: az-chapter
aside: false
goals:
  - "Say which way a row spreads, and which way a column spreads"
  - "Look at two shapes and judge whether they can broadcast"
  - "Subtract its own mean from each shelf without falling into the square trap"
prev:
  text: 1.5 Computing along one direction
  link: /en/01-5-axis
next:
  text: 1.7 Write six little tools yourself
  link: /en/01-7-practice
---

<p class="az-kicker">1.6</p>

# Broadcasting

When you adjust a photo's brightness on your phone, one drag lights up the whole picture. For me, that is a single line of addition:

<Demo name="broadcast/bright" />

Wait. The brightness is just **one** number, and the picture has 528. How do you add one number to 528?

<Brief
  why="When the same thing has to be done to hundreds of shelves, you need no loop. The smaller one spreads itself out."
  can="Look at two shapes and know whether they can be computed together. You can also subtract its own mean from each shelf."
/>

## The smaller one spreads itself out {#小的会自己铺开}

Computing with two arrays normally requires the same shape, cell against cell. If one of them is smaller, it first spreads itself out to the same size, and then they are computed:

<Demo name="broadcast/spread" />

<mark>A row spreads down; a column spreads right.</mark> This is called **broadcasting**.

Spreading is only a way to picture it. I do not really copy that row many times. For each shelf, I just go back and read the same row.

## Whether it can spread: look at the shapes {#能不能铺-看-shape-就知道}

Not everything can spread. There are only three steps to check:

<Demo name="broadcast/align" />

The rule in the third step is: <mark>in every place, the two are equal, or one of them is 1.</mark> The one that is 1 spreads to the length of the other.

Multiples such as 2 and 4 do not work either. I will not guess for you how to spread them.

Quick question: can these two be computed together?

<Demo name="broadcast/quiz" />

<Def>
<Term name="Broadcasting">The rule for element-by-element operations on arrays of different shapes. First align the two shapes on the right, filling in 1s on the left of the one with fewer dimensions. In each dimension the lengths must be equal, or one of them must be 1; otherwise there is an error. In each dimension, the result takes the length that is not 1.</Term>
</Def>

## Subtract its own mean from each shelf {#每一层减去自己的平均值}

Still the small bookcase `m`, 3 shelves of 4 cells. First compute the mean of each shelf, 3 in all, then subtract from each shelf its own. Can you just subtract? Guess first:

<Guess name="broadcast/guess">

Each shelf has 4 cells, but there are only 3 means, so they do not match. A row matches **cells**, not **shelves**.

</Guess>

What we want is a column, with each mean facing its own shelf. [`keepdims` from the last page](/en/01-5-axis#压完-还想放回去) comes in handy: the 1 it leaves is exactly what spreads right.

<Demo name="broadcast/center" />

## No error does not mean correct {#不报错-不等于对}

When we forgot `keepdims` just now, at least there was an error. But if the bookcase is a **square**, with as many shelves as cells, nothing will warn you:

<Demo name="broadcast/trap" />

`(2, 2)` and `(2,)`: 2 against 2. By the rules there is nothing wrong, so it quietly gives the wrong answer.

<Kagami>

This is where I tripped when testing myself. `x` was `(5, 5)`. I saw only that it could be computed, and missed that it was subtracting the means of other rows. Now I always ask one more question: does the small one spread row by row, or column by column?

</Kagami>

So remember: <mark>if you compute by shelf and want to put it back, always add keepdims.</mark> When you compute by column you can leave it out, because the row that is left spreads down anyway.

## Make it brighter toward the bottom {#让它越往下越亮}

Back to the banana at the top. To brighten the whole picture together, add one number. What if you want it to get brighter toward the bottom?

The picture has 22 rows, so prepare 22 numbers, small at the top and large at the bottom, one to add to each row. This line of numbers is called `light`. How do you add it?

<Demo name="broadcast/which" />

<Learned />

That is all six lessons. But all along I have been computing while you watched. What if it were your turn to write?
