---
title: Gradient checking
description: Mistakes that raise no error are the hardest to find. Check the formula against a numerical gradient.
pageClass: az-chapter
aside: false
goals:
  - "Write the relative error, and explain why the plain difference is not enough"
  - "Guess the kind of mistake from the size of the relative error"
  - "Say in what order to look when a check fails"
prev:
  text: 3.5 Softmax regression
  link: /en/03-5-softmax
next:
  text: 3.7 Write the gradients yourself
  link: /en/03-7-practice
---

<p class="az-kicker">3.6</p>

# Gradient checking

If you derive a formula wrongly, the program won't complain. Leave out an n or flip a sign, and the shapes still match and the code still runs.

A [numerical gradient](/en/03-2-numeric) is slow, but it doesn't rely on any derivation, which makes it perfect for checking. Here are five sheets of homework. On the left is the formula's result, on the right the measured one. Find what went wrong:

<Demo name="check/detective" />

The two columns always differ a little. How much is too much?

<Brief
  why="When a gradient is wrong, the program raises no error, and the loss may even keep falling."
  can="Check a gradient with the relative error, and tell what kind of mistake it is."
/>

## Relative error {#相对误差}

Guess first:

<Guess name="check/gap">

0.001 out of 1000 is no difference at all. 0.001 out of 0.001 means everything is wrong.

</Guess>

The difference alone means nothing. It has to be compared with the size of the gradient. Call the formula's result $a$ and the measured one $b$. Both are long lists of numbers, so compare them by length:

<Demo name="check/scale">

- $\text{rel}$ rel. error
- $=$
- $\lVert a - b \rVert$ difference
- $\Big/$
- $(\lVert a \rVert + \lVert b \rVert)$ their size

</Demo>

Both $a$ and $b$ are in the denominator, because we don't know yet which one is right.

<mark>Below 1e-7 you can relax; above 1e-2 something is almost certainly wrong</mark>.

In code, compare the denominator with `1e-12` and take the larger, so that when both sides are 0 you don't get `nan`.

## Reading the mistake from the number {#从数字猜错误}

Leave out an n, or multiply by an extra 2, and the whole gradient is off by one common factor. Call it $m$, so $a = m\,b$. Then $a - b = (m-1)\,b$, with length:

$$\lVert a - b \rVert = |m-1| \, \lVert b \rVert$$

The denominator is:

$$\lVert a \rVert + \lVert b \rVert = (|m|+1) \, \lVert b \rVert$$

Divide, and $\lVert b \rVert$ cancels:

$$\text{rel} = \frac{|m-1|}{|m|+1}$$

So the number itself gives a good hint:

| relative error | most likely |
| --- | --- |
| 1/3 | off by a factor of 2 |
| close to 1, but below 1 | forgot to divide by n |
| exactly 1 | the sign is flipped |

A flipped sign is the worst: gradient descent keeps walking uphill and the loss keeps growing.

<Hitomi>

When everything is off by a factor m, the relative error depends on m alone. How large the gradient is, and how many parameters there are, makes no difference.

</Hitomi>

## If it fails, what to check first {#没过-先查什么}

1. <mark>First check the numerical gradient itself</mark>. Run it on a function whose answer you know, such as `(w ** 2).sum()`, whose gradient is `2w`. Then see whether it uses `float64`, whether ε is reasonable, and whether `w[i]` is put back.
2. Then check the formula: coefficients, signs, transposes.
3. Finally, make sure the loss and the gradient are about the same thing. If one takes the mean and the other the sum, they won't match either.

<Issui>

When a self-check asked me "what do you do if it fails?", all I could think of was a wrong formula. I forgot that the checking tool itself can be wrong.

</Issui>

One more thing: <mark>check at the very start of training</mark>. A numerical gradient has an error of its own, about 1e-11. At the start the gradient is large and you don't notice. Near the lowest point the gradient is no bigger than that, and even a correct formula looks completely wrong.

A quick quiz:

<Demo name="check/quiz" />

<Def>
<Term name="Gradient checking">

Comparing the analytic gradient with the numerical one, to see whether the relative error is small enough.

</Term>
<Term name="Length of a vector">

$\lVert a \rVert = \sqrt{\sum_i a_i^2}$. In NumPy, `np.linalg.norm(a)`.

</Term>
</Def>

<Learned />

Measuring, deriving, checking: it is all here. Now it is your turn to write.
