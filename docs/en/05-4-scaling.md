---
title: Feature scaling
description: "The same orders, with km changed to metres, and training falls apart."
pageClass: az-chapter
aside: false
goals:
  - "Prove that when a feature's numbers are k times larger, that direction is k² times steeper"
  - "Write standardization, and say which direction each step runs along"
  - "Say why every feature has steepness 2 after standardization"
prev:
  text: 5.3 Gradient descent
  link: /en/05-3-descent
next:
  text: 5.5 The decision boundary
  link: /en/05-5-boundary
---

<p class="az-kicker">5.4</p>

# Feature scaling

The price also depends on the distance, so add it as a feature. In km it runs from 0.6 to 4.8. Switch to a smaller unit and the numbers grow, though the route is the same:

<Demo name="scale/squash" />

In metres the numbers are 1000 times larger, and it takes <mark>2.42 million steps</mark>. In km it takes 21. The same orders, so why?

<Brief
  why="Features of real data often differ hugely in scale, which makes gradient descent very slow."
  can="Standardize features, and prove why this speeds up training."
/>

## k² times steeper {#陡了-k2-倍}

[The last section](/en/05-3-descent#学习率的上限) said that the steepness sets the limit on the learning rate. So see how the steepness changes.

With a single feature, we have already worked it out:

$$s = \frac{2}{n}\sum_i x_i^2$$

The steepness depends only on how large the feature's numbers are. Replace every $x_i$ by $k x_i$:

$$s_{\text{new}} = \frac{2}{n}\sum_i (k x_i)^2$$

Open the square. Every term has a $k^2$, so pull it outside:

<Demo name="scale/steep">

- $s_{\text{new}}$ new
- $=$
- $k^2$ factor
- $\cdot$
- $s$ old

</Demo>

In metres $k$ is 1000, so this direction is a million times steeper and the learning rate has to be a million times smaller. But the jin direction didn't get steeper, and <mark>for it, steps that small are as good as standing still</mark>: each step shrinks the distance to the bottom by only two parts in a million.

So the numbers of every feature should be about the same size.

## Standardization {#标准化}

One column is a few jin, the other a few thousand metres. How do we put them on the same ruler? Tap through the steps:

<Demo name="scale/ruler" />

First subtract the mean to line up the middles. Then divide by how spread out they are to match the widths. We met that spread in [4.3](/en/04-3-gaussian#搭一座钟): it is the standard deviation $\sigma$. Take each number's distance from the mean, square it, average, then take the root.

This is called **standardization**:

<Demo name="scale/zscore">

- $z$ standardized
- $=$
- $(x - \bar x)$ from the mean
- $\big/$
- $\sigma$ std

</Demo>

Now $z = 1$ always means the same thing: <mark>one standard deviation above the mean</mark>, whether it started out in jin or in metres.

## Steepness is always 2 {#陡度都是-2}

What is the steepness after standardization? Put $z_i$ into the formula above:

$$s = \frac{2}{n}\sum_i z_i^2 = \frac{2}{n}\sum_i \frac{(x_i - \bar x)^2}{\sigma^2}$$

$\sigma^2$ is the same in every term, so pull it outside:

$$s = \frac{2}{\sigma^2} \cdot \frac{1}{n}\sum_i (x_i - \bar x)^2$$

What remains is exactly the definition of the variance $\sigma^2$, and it cancels the one in front:

$$s = 2$$

<mark>Whatever the original unit, after standardization every feature has steepness 2</mark>. One learning rate now suits every feature:

<Demo name="scale/after" />

The bowl on the right isn't perfectly round either. Jin and distance are slightly related, so it is still a little squashed at an angle. But units no longer matter.

## In code {#写成代码}

```python
mean = X.mean(axis=0)   # (d,), one per feature
std = X.std(axis=0)     # (d,)
Xs = (X - mean) / std   # (n, d)
```

A column is a feature, so squash down along [axis=0](/en/01-5-axis). `(d,)` acts as a row and is [broadcast](/en/01-6-broadcast) to every order.

Two things to remember:

- Standardize first, then [add the column of 1s](/en/05-1-bias#把-b-藏进-w). That column is all the same, its standard deviation is 0, and dividing by it gives `nan`.
- New data must also use the `mean` and `std` from training. Don't compute new ones for it.

<Hitomi>

Units are chosen by people, so the prices at the bottom shouldn't change with them. Standardization divides the unit away.

</Hitomi>

A quick quiz:

<Demo name="scale/quiz" />

<Def>
<Term name="standard deviation">

$\sigma = \sqrt{\frac{1}{n}\sum_i (x_i - \bar x)^2}$, the square root of the variance. In NumPy it is `x.std()`.

</Term>
<Term name="standardization">Subtract the mean, then divide by the standard deviation. The result has mean 0 and standard deviation 1.</Term>
</Def>

<Learned />

The tools for predicting prices are complete. But recognising a banana needs a yes or a no. [3.4](/en/03-4-logistic) gave us a probability. How does a probability become a decision?
