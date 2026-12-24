---
title: Write six little tools yourself
description: banana has done all the computing so far. Now you write, and run the tests right here.
pageClass: az-chapter
aside: false
goals:
  - "Name the shape of the result before you start writing"
  - "When a test fails, understand what it is telling you"
prev:
  text: 1.6 Broadcasting
  link: /en/01-6-broadcast
next:
  text: "Extra: Small but useful things"
  link: /en/01-8-extra
---

<p class="az-kicker">1.7</p>

# Write six little tools yourself

For six sections, I computed and you watched. Now we swap: **you write, and I check.**

There are six little tools, and each fits on a single line. Before you start, think: <mark>what shape does it start from, and what should it become?</mark>

`np` is ready for you. Just continue after `return`.

<Demo name="practice/workshop" />

Mistakes are fine. This runs real Python, and it will tell you what is wrong. The first run takes a moment, because Python has to be fetched into your browser first (a dozen or so MB, so take note if you are on mobile data).

<Kagami>

I once wrote a function much like the last task. It should have worked shelf by shelf, but I forgot `axis`, and the first test passed anyway. That test had only one shelf, so computing everything and computing by shelf gave the same result. With two shelves, it was exposed at once. So now, when I write tests, I use at least two shelves.

</Kagami>

Did all six pass? This is the first NumPy code you have written yourself. Copy it and keep it safe.

<Learned />

That is the end of Chapter 1. Given a picture, you can now crop it, cut things out, change its formation, squash it and brighten it. But how do you tell, from a pile of numbers, that this is a banana?
