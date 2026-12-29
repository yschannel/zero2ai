---
title: Logistic regression
description: Predicting a probability takes a different loss. Choose it well and the gradient keeps its shape.
pageClass: az-chapter
aside: false
goals:
  - "Say what logistic regression adds to linear regression, and why that step is needed"
  - "Explain why squared error after σ stops learning exactly when the guess is most wrong"
  - "Derive the gradient of the cross-entropy, and say where σ′ went"
prev:
  text: 3.3 Linear regression
  link: /en/03-3-linear
next:
  text: 3.5 Softmax regression
  link: /en/03-5-softmax
---

<p class="az-kicker">3.4</p>

# Logistic regression

Is this banana ripe? There are only two answers: 1 for ripe, 0 for unripe. Better still, say how sure you are, which means a probability.

First reuse [linear regression](/en/03-3-linear) as it is: treat 1 and 0 as numbers and fit a line. Then give it a new banana to guess:

<Demo name="saturate/line" />

In the middle it makes sense, but at both ends it goes out of bounds. A straight line has no limits, while a probability must lie between 0 and 1.

<Brief
  why="Logistic regression is the basic model for two classes, and also a neural network with a single neuron."
  can="Derive the gradient of the cross-entropy, and explain why classification doesn't use squared error."
/>

## From score to probability {#从得分到概率}

The number from the line is no longer the answer. It is only a **score** $z = Xw$: the larger, the riper it looks.

A score can be any number. How does it become a probability between 0 and 1? In three steps:

1. $e^{-z}$ is positive, whatever $z$ is.
2. Add 1, and it is always greater than 1.
3. Take the reciprocal, and it lands between 0 and 1.

This function is called **sigmoid**, written $\sigma$. We met it in [2.5](/en/02-5-softmax#预测用-argmax). The higher the score, the smaller $e^{-z}$, and the closer the probability is to 1:

<Demo name="saturate/sigma">

- $p$ prob.
- $=$
- $\sigma($
- $z$ score
- $)$
- $=$
- $1 \,\big/\, (1 +$
- $e^{-z}$ always > 0
- $)$

</Demo>

Linear regression followed by σ is **logistic regression**. The name says "regression", but it does classification.

And the loss?

## Reusing squared error {#照搬平方误差}

Suppose the right answer is 1. In linear regression the score is the prediction, and the loss is $(z-1)^2$. Logistic regression has the extra step σ, so the same loss becomes $(p-1)^2$.

Start both from the same badly wrong score, with the same learning rate and the same number of steps:

<Demo name="saturate/versus" />

On the left, the further away, the steeper the slope and the bigger the steps, so it soon reaches the bottom. The right does the opposite: <mark>the most wrong guess is the one that can't learn</mark>.

Why? How far a step goes depends on the slope of $\ell$ with respect to $z$. Linear regression has just one piece. The more wrong, the larger it is, without limit:

$$\frac{d\ell}{dz} = 2(z-1)$$

With σ, $z$ first moves $p$, and then $p$ moves $\ell$, so there are two pieces to multiply:

$$\frac{d\ell}{dz} = \frac{d\ell}{dp} \cdot \frac{dp}{dz}$$

The first is easy: $\ell = (p-1)^2$, so $\frac{d\ell}{dp} = 2(p-1)$.

For the second, $p = \sigma(z)$, so $\frac{dp}{dz} = \sigma'(z)$. In $\sigma(z) = \frac{1}{1+e^{-z}}$, call the denominator $u$. The derivative of $\frac{1}{u}$ is $-\frac{u'}{u^2}$, and $u' = -e^{-z}$, so the two minus signs cancel:

$$\sigma'(z) = \frac{e^{-z}}{(1+e^{-z})^2}$$

Split it into a product of two fractions:

$$\sigma'(z) = \frac{1}{1+e^{-z}} \cdot \frac{e^{-z}}{1+e^{-z}}$$

The first is $p$. The two fractions add up to exactly 1, so the second is $1 - p$:

<Demo name="saturate/bump">

- $\sigma'(z)$ slope of σ
- $=$
- $p$ ripe
- $\cdot$
- $(1-p)$ unripe

</Demo>

That is, $\frac{dp}{dz} = p(1-p)$, and towards either end one of the two is always close to 0. Put both pieces back:

<Demo name="saturate/stuck">

- $\dfrac{d\ell}{dz}$ total slope
- $=$
- $2(p-1)$ dℓ/dp
- $\cdot$
- $p(1-p)$ dp/dz

</Demo>

In the first piece, $p$ can't leave the range from 0 to 1, so it is −2 at most. In the second, the more wrong the guess, the closer $p$ is to 0, and the closer the whole piece is to 0. One has a ceiling, the other almost vanishes, and their product leaves nothing.

<Issui>

At first I thought it couldn't learn because σ flattens the left side. That is only half right: with another loss, σ is still there, but it isn't flat any more. What matters is how much is left after multiplying the two pieces.

</Issui>

## Cross-entropy {#交叉熵}

So use another loss. The requirement is clear: the closer $p$ is to 0, the steeper it must be, steep enough to make up for what σ throws away.

$\frac{dp}{dz} = p(1-p)$ contains a $p$. To cancel it, $\frac{d\ell}{dp}$ must contain $\frac{1}{p}$. Whose derivative is $-\frac{1}{p}$? That of $-\ln p$, which is exactly [the cross-entropy from 2.7](/en/02-7-cross-entropy#只看正确答案):

<Demo name="saturate/rescue">

- $\dfrac{d\ell}{dz}$ total slope
- $=$
- $-\dfrac{1}{p}$ dℓ/dp
- $\cdot$
- $p(1-p)$ dp/dz

---

- $= -(1-p) =$
- $p - 1$ prob. − answer

</Demo>

For the same score, the slopes of the two losses differ this much:

| $z$ | $p$ | squared error | cross-entropy |
| --- | --- | --- | --- |
| 2 | 0.88 | −0.025 | −0.12 |
| 0 | 0.5 | −0.25 | −0.5 |
| −2 | 0.12 | −0.185 | −0.88 |
| −10 | 0.00005 | **−0.00009** | **−1.0** |

## Probability minus answer {#概率减答案}

So far the right answer was 1. When it is 0, the probability $p$ of being ripe should be as small as possible, and the loss becomes $-\ln(1-p)$. Write $y$ for the answer, and both cases fit into one line:

$$\ell = -y \ln p - (1-y)\ln(1-p)$$

When $y = 1$ the second term is 0, and when $y = 0$ the first term is 0. Only one survives each time.

$y$ is a fixed answer, and only $z$ can vary. We still want $\frac{d\ell}{dz}$, in the same two pieces:

$$\frac{d\ell}{dz} = \frac{d\ell}{dp} \cdot \frac{dp}{dz}$$

The second has nothing to do with the loss, so it stays as it was:

$$\frac{dp}{dz} = p(1-p)$$

The first belongs to a new loss, so compute it again, term by term:

$$\frac{d\ell}{dp} = -\frac{y}{p} + \frac{1-y}{1-p}$$

The second term has become positive, because differentiating $\ln(1-p)$ brings out a −1, which cancels the minus sign in front.

Substitute both pieces:

$$\frac{d\ell}{dz} = \left(-\frac{y}{p} + \frac{1-y}{1-p}\right) \cdot p(1-p)$$

Multiply it into the brackets. The first term cancels $p$, the second cancels $1-p$, leaving:

$$\frac{d\ell}{dz} = -y(1-p) + (1-y)\,p$$

Expand. One $yp$ is positive and the other negative, so they cancel:

$$\frac{d\ell}{dz} = -y + yp + p - yp$$

All that is left is <mark>probability minus answer</mark>:

<Demo name="saturate/minus">

- $\dfrac{d\ell}{dz}$ total slope
- $=$
- $p$ prob.
- $-$
- $y$ answer

</Demo>

<Issui>

When I derived $\frac{d\ell}{dp}$ by hand, I first wrote $\frac{-y^2}{p(1-p)}$. Checking is easy: put in $y = 1$, and it should give $-\frac{1}{p}$. If it doesn't, it's wrong. After that I split it into two terms and did them one at a time, and didn't go wrong again.

</Issui>

## On to the weights {#传到权重}

The remaining piece is $z = Xw$, from the weights to the score. It was in $r = Xw - y$ on the last page too, so [error × feature, added up](/en/03-3-linear#很多单-很多权重) carries over unchanged. Only the error is now $p - y$:

| | linear regression | logistic regression |
| --- | --- | --- |
| prediction | $\hat y = Xw$ | $p = \sigma(Xw)$ |
| loss | mean squared error | cross-entropy |
| gradient | $\frac{2}{n} X^\top (\hat y - y)$ | $\frac{1}{n} X^\top (p - y)$ |

The 2 came from the square. There is no square here, so there is no 2.

<Hitomi>

There is a σ in the prediction, but no σ′ in the gradient. Pair the right loss with it, and what remains is always prediction minus answer.

</Hitomi>

```python
p = sigmoid(X @ w)           # (n,)
grad = X.T @ (p - y) / n     # (d,)
```

::: details Going further: what about many layers of σ?

Cross-entropy can only make up for the σ′ of the last layer. If a network has many layers, each with a σ, the gradient on its way back is multiplied by a σ′ at every layer, and σ′ is at most 0.25:

<Demo name="saturate/layers" />

By the time it reaches the first layers, almost nothing is left. This is called the **vanishing gradient**. That is why the middle layers of today's networks mostly use ReLU, $\max(0, z)$. On its positive half the slope is 1, so nothing shrinks however many layers it passes.

:::

A quick quiz:

<Demo name="saturate/quiz" />

<Def>
<Term name="Logistic regression">

$p = \sigma(Xw)$, a model for two classes trained with cross-entropy. $\nabla L = \frac{1}{n} X^\top (\sigma(Xw) - y)$.

</Term>
<Term name="Derivative of σ">

$\sigma'(z) = \sigma(z)\,(1 - \sigma(z))$, largest at $z = 0$, where it is 0.25.

</Term>
<Term name="Saturation">

When the input is very large or very small, the function becomes flat and its slope is close to 0.

</Term>
</Def>

<Learned />

Ripe or not, one score is enough. But banana, apple and cherries are three answers. How can one score tell them apart?
