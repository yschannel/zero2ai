---
title: Write softmax and cross-entropy yourself
description: Four functions. Now you write, and run the tests right here.
pageClass: az-chapter
aside: false
goals:
  - "Write softmax by shelf and cross-entropy without looking at the earlier code"
  - "Check your own code with a second version and random numbers"
prev:
  text: 2.7 Cross-entropy
  link: /en/02-7-cross-entropy
next:
  text: Chapter 3 Gradients
  link: /en/03-gradient
---

<p class="az-kicker">2.8</p>

# Write softmax and cross-entropy yourself

For seven sections, I wrote and you watched. Now we swap: **you write, and I check.**

There are four functions. You have seen the first three, so try writing them without turning back. Before you start, think again: <mark>after each step, what is the shape?</mark>

## How do you know it's right? {#怎么知道自己写对了}

The fourth one is new: write the softmax from task 1 again, this time with a loop.

Why write it twice? The version without loops is short, but when something is missing, it often raises no error. The loop version is clumsier. It works one number at a time, but every step is easy to follow. <mark>The two versions take different routes, so they are unlikely to go wrong in exactly the same way.</mark> Give both the same random scores, and if the results agree, you can be much more confident.

When comparing answers, don't use `==`. Computers store decimals with a tiny error, so `0.1 + 0.2 == 0.3` gives `False`. Use `np.allclose(a, b)` instead: if every cell differs only by a tiny amount, they count as the same.

## Write it {#动手写}

`np` and `math` are both ready. `math.exp` computes the same thing as `np.exp`, but only for one number at a time, so use it inside the loop.

<Demo name="practice/losses" />

The first run takes a moment, because Python has to be fetched into your browser first (a dozen or so MB, so take note if you are on mobile data).

<Issui>

While writing softmax, I once renamed a variable. `shifted` was already the result after subtracting the maximum, yet the next line still said `np.exp(z - shifted)`, which subtracted again. There was no error. Every probability simply came out equal, and only the tests caught it. So even if all you change is a name, run the tests again.

</Issui>

Did all four pass? Put them after the scoring from [2.4](/en/02-4-linear#一批图-一行代码), and this chapter becomes one continuous road:

```python
O = Q @ W.T + b             # scores
P = softmax_rows(O)         # probs
loss = cross_entropy(P, Y)  # how bad
```

<Def>
<Term name="np.allclose(a, b)">Checks in every cell whether |a − b| is at most 1e-8 + 1e-5 × |b|. It gives a single True only if all cells pass. The two tolerances can be changed with atol and rtol.</Term>
</Def>

<Learned />

That is the end of Chapter 2. Given a picture, I can score it, say how sure I am, and even say how bad my guess was. But `W` and `b` hold 1587 numbers. The loss only tells me "not good enough yet", not which numbers should go up and which should go down. How can I find out?
