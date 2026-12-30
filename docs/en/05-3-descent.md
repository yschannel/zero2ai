---
title: Gradient descent
description: "Steps too small never arrive. Steps too big fly off."
pageClass: az-chapter
aside: false
goals:
  - "Derive the number that the distance to the bottom is multiplied by at each step"
  - "Compute the limit on the learning rate from the steepness, and say whether it still holds for logistic regression"
  - "Write gradient_descent yourself"
  - "Say what to check first, and what next, when the loss goes up"
prev:
  text: 5.2 The normal equation
  link: /en/05-2-normal-equation
next:
  text: 5.4 Feature scaling
  link: /en/05-4-scaling
---

<p class="az-kicker">5.3</p>

# Gradient descent

When you can't solve it, walk. [3.1](/en/03-1-gradient#梯度下降) showed how: subtract the learning rate times the gradient. But what should the learning rate be?

<Demo name="descent/versus" />

0.9 and 1.1 are close, yet one arrives and the other flies off. Where is the border?

<Brief
  why="When training doesn't converge, an unsuitable learning rate is a common cause."
  can="Derive the limit on the learning rate, and tell from the loss curve whether it is too large or too small."
/>

## What each step multiplies by {#每一步乘上几}

Start with the simplest valley. The loss is $(w-3)^2$ and its derivative is $2(w-3)$. Take one step:

$$w_{\text{new}} = w - \text{lr} \cdot 2(w-3)$$

We care about the distance to the bottom, so subtract 3 from both sides:

$$w_{\text{new}} - 3 = (w-3) - \text{lr} \cdot 2(w-3)$$

Both terms on the right contain $(w-3)$. Factor it out:

<Demo name="descent/ratio">

- $w_{\text{new}} - 3$ distance after
- $=$
- $(1 - 2\,\text{lr})$ multiplier
- $\cdot$
- $(w - 3)$ distance now

</Demo>

<mark>Every step multiplies the distance to the bottom by the same number</mark>. At 0.9 it is −0.8, at 1.1 it is −1.2. The minus sign only says you jumped to the other side. Whether you arrive depends on whether the absolute value exceeds 1.

## The limit on the learning rate {#学习率的上限}

Is $(w-3)^2$ too special? Try linear regression, keeping just one weight. [3.3](/en/03-3-linear) derived its slope:

$$L'(w) = \frac{2}{n}\sum_i (w x_i - y_i)\, x_i$$

Expand the bracket and pull $w$ out:

$$L'(w) = \frac{2}{n}\sum_i x_i^2 \cdot w - \frac{2}{n}\sum_i x_i y_i$$

Both sums depend only on the data. Call the first one $s$ and the second one $c$:

$$L'(w) = s\,w - c$$

To get the distance to the bottom, the bottom $w^*$ has to appear. The slope there is 0, so put $w^*$ in:

$$s\,w^* - c = 0$$

Move a term across, $c = s\,w^*$, and put it back:

$$L'(w) = s\,w - s\,w^*$$

Factor out $s$:

$$L'(w) = s\,(w - w^*)$$

<mark>The slope of a squared error always looks like this</mark>. $(w-3)^2$ is just the one with $s = 2$ and $w^* = 3$. $s$ is the second derivative. It says how steep the valley is, so call it the steepness. The derivation is the same with 2 replaced by $s$. Write $q$ for the number each step multiplies by:

<Demo name="descent/limit">

- $q$ multiplier
- $= 1 -$
- $\text{lr}$ learning rate
- $\cdot$
- $s$ steepness

</Demo>

To get closer and closer, the absolute value of $q$ must be less than 1:

$$-1 < 1 - \text{lr} \cdot s < 1$$

Subtract 1 from all three sides:

$$-2 < -\text{lr} \cdot s < 0$$

Multiply by −1, which flips the inequalities, then divide by $s$:

$$0 < \text{lr} < \frac{2}{s}$$

<mark>The limit on the learning rate is 2 ÷ steepness</mark>. The valley at the start has steepness 2, so its limit is exactly 1, between 0.9 and 1.1.

## Switching to logistic regression {#换成逻辑回归}

Linear regression with squared error is equally steep everywhere. [Logistic regression with cross-entropy](/en/03-4-logistic#交叉熵) isn't: its valley is steep on one side and flat on the other. Does the derivation still work?

Go through it from the start. Write the distance to the bottom as $\delta = w - w^*$. Take a step and subtract $w^*$ from both sides:

$$\delta_{\text{new}} = \delta - \text{lr} \cdot L'(w)$$

To factor out $\delta$, we need to know how many times $\delta$ the slope $L'(w)$ is. Divide:

$$\bar s = \frac{L'(w)}{\delta}$$

The slope at the bottom, $L'(w^*)$, is 0, so subtracting it from the numerator changes nothing. Write $\delta$ out as well:

$$\bar s = \frac{L'(w) - L'(w^*)}{w - w^*}$$

How much the slope changed, divided by how far we went: this is the **average steepness** from the bottom to $w$. Put $L'(w) = \bar s\,\delta$ back in and factor out $\delta$:

<Demo name="descent/other">

- $\delta_{\text{new}}$ distance after
- $=$
- $(1 - \text{lr}\,\bar s)$ multiplier
- $\cdot$
- $\delta$ distance now

</Demo>

<mark>The same formula as before, with no approximation anywhere</mark>. Only the average steepness changes and has to be worked out again at each step. So far nothing depends on what the model looks like, so it holds for others too.

How do we set the limit, then? By the mean value theorem, the average steepness equals the steepness at some point $\xi$ along the way:

$$\bar s = L''(\xi)$$

So $\bar s$ can't exceed $s_{\max}$, the steepness at the steepest point. <mark>When the learning rate is below $2 / s_{\max}$, every step gets closer</mark>.

How steep is the steepest point? That depends on the model. Here it is logistic regression with one weight:

$$z_i = w x_i, \quad p_i = \sigma(z_i)$$

The slope of the cross-entropy is [error times feature, then averaged](/en/03-4-logistic#传到权重):

$$L'(w) = \frac{1}{n}\sum_i (p_i - y_i)\, x_i$$

Differentiate once more. $y_i$ and $x_i$ are data. Only $p_i$ changes with $w$:

$$L''(w) = \frac{1}{n}\sum_i \frac{dp_i}{dw}\, x_i$$

$w$ changes $z_i$ first, and $z_i$ then changes $p_i$:

$$\frac{dp_i}{dw} = \frac{dp_i}{dz_i} \cdot \frac{dz_i}{dw}$$

Here $\frac{dp_i}{dz_i}$ is [the derivative of σ](/en/03-4-logistic#照搬平方误差), which equals $p_i(1 - p_i)$, and $\frac{dz_i}{dw}$ is $x_i$, because $z_i = w x_i$ and $x_i$ [is a constant](/en/03-3-linear#一单-一个权重). Substitute, and the two $x_i$ multiply into a square:

$$L''(w) = \frac{1}{n}\sum_i p_i(1 - p_i)\, x_i^2$$

$p_i$ and $1 - p_i$ add up to 1, so their product is at most $\frac{1}{4}$, reached at $p_i = \frac{1}{2}$:

$$s_{\max} = \frac{1}{4n}\sum_i x_i^2$$

For the 60 bananas in the figure it is 0.464, so the limit is 2 ÷ 0.464, about 4.31. Now look at the four learning rates again:

- 1 and 4 are below the limit, and every step gets closer.
- 10 is above it, and the first step ends up further away. Later it reaches flatter ground and arrives after all.
- 40 keeps jumping from one side of the bottom to the other. It never stops, and never flies off.

A parabola above its limit always flies off. For other losses, as long as there is a bottom and the steepness is positive everywhere, <mark>below the limit you are sure to arrive, and above it there is no guarantee</mark>.

::: details More: if every step gets closer, are you sure to arrive?

Getting closer isn't enough. You might slow down more and more and stop halfway.

Since every step gets closer, $w$ is never further from the bottom than the start was. It stays within that distance on either side. Inside that range the steepness is always positive. Let its smallest value be $s_{\min}$. Then the absolute value of each multiplier is at most the larger of these two, which we call $\rho$:

$$|1 - \text{lr}\, s_{\min}|, \quad |1 - \text{lr}\, s_{\max}|$$

With the learning rate between 0 and $2/s_{\max}$, both are less than 1, so $\rho < 1$. After $k$ steps the distance is at most $\rho^k$ times the original, which goes to 0.

:::

There is a place where this really fails: over the top of a hill. There $\bar s$ is negative, the multiplier is greater than 1, and you move away. The loss of a neural network has many bottoms and hilltops, and <mark>this analysis covers only the neighbourhood of one bottom</mark>.

## In code {#写成代码}

```python
def gradient_descent(grad, w0, lr, steps):
    w = w0.copy()
    for i in range(steps):
        w = w - lr * grad(w)
    return w
```

`grad` is a function: give it `w` and it returns the gradient. Swap in another `grad` and the same code works for other models.

If the update were written `w -= lr * grad(w)`, could the `.copy()` on the first line be left out? Guess first:

<Guess name="descent/alias">

`w = w0` makes no copy. It only gives the same array a second name. And `-=` [changes it in place](/en/01-3-masking#改了取出来的-原来的会变吗), so `w0` changes with it.

</Guess>

## The real bowl {#真的那只碗}

So far there was only one weight. Now take the 8 deliveries with two parameters, still with squared error. Seen from straight above, the bowl isn't round: in one direction it is steepest, steepness 19.8, and in one it is flattest, steepness 0.45. <mark>Each direction has its own multiplier</mark>:

<Demo name="descent/bowl">

- $1 - 19.8\,\text{lr}$ steepest
- $\quad$
- $1 - 0.45\,\text{lr}$ flattest

</Demo>

There is only one learning rate, so the steepest direction sets the limit: 2 ÷ 19.8, about 0.101. 0.093 and 0.105 sit on either side of it.

0.093 is larger, yet it starts more slowly: after 5 steps its loss is still 40, while 0.05 is already down to 4.9. In the steep direction it multiplies by −0.84 each step, wasting its effort jumping back and forth. <mark>A larger learning rate isn't necessarily faster</mark>.

The loss ends at 0.46, not 0. The points never lay on one line, so no number of steps will bring it lower.

::: details More: why the two directions don't interfere

Write the offset from the bottom as $e = w - w^*$. The gradient is $\frac{2}{n}X^\top X e$. Call the square matrix in front $H$ and take a step:

$$e_{\text{new}} = e - \text{lr}\, H e$$

The steepest and flattest directions are special: when $e$ lies along one of them, $He$ still points the same way, just multiplied by the steepness, $He = s\,e$. Substitute:

$$e_{\text{new}} = (1 - \text{lr}\, s)\, e$$

The direction doesn't change. It is only multiplied by a number. Such a direction is called an eigenvector of $H$, and $s$ is its eigenvalue. Any $e$ splits into two parts along these two directions, and each goes its own way.

:::

<Issui>

My own experiment used a different set of data, with a limit of about 0.596. Before running 0.62, I guessed it would be "fast, ending slightly below the best value". The loss shot up to a hundred million. It was over the limit. Besides, no learning rate can push the loss below the bottom.

</Issui>

## When the loss goes up {#损失在往上涨}

It isn't always the learning rate. The gradient may be wrong. <mark>Run a [gradient check](/en/03-6-check) in the first few steps</mark>. If it fails, look at the formula. If it passes, lower the learning rate.

When training diverges, the gradient check can still pass, because the formula is right and the step is what's wrong.

<Hitomi>

The learning rate doesn't change where the bottom is. It only decides whether you get there.

</Hitomi>

A quick quiz:

<Demo name="descent/quiz" />

<Def>
<Term name="converge">To get closer to some value step by step, until almost nothing moves.</Term>
<Term name="diverge">To move further and further away while the loss keeps growing.</Term>
<Term name="limit on the learning rate">

When the loss is quadratic, the steepness is the second derivative (with several parameters, the largest eigenvalue of the matrix of second derivatives) $\lambda_{\max}$, and convergence requires $\text{lr} < 2 / \lambda_{\max}$. For other losses that have a bottom and whose steepness is positive everywhere, use the largest steepness instead: below the limit it is sure to converge, above it it doesn't necessarily diverge.

</Term>
</Def>

<Learned />

Steepest 19.8, flattest 0.45, and already it jumps back and forth. What if they differed not forty-fold but a million-fold? Changing a unit is all it takes.
