---
title: Priors
description: "A little common sense, before looking at the data."
pageClass: az-chapter
aside: false
goals:
  - "Say what maximum likelihood uses and what Bayes uses"
  - "Say how the prior's role differs between a lot of data and a little"
  - "Say how regularization relates to a prior"
prev:
  text: 4.4 Where loss functions come from
  link: /en/04-4-origin
next:
  text: 4.6 Write the likelihoods yourself
  link: /en/04-6-practice
---

<p class="az-kicker">4.5</p>

# Priors

Take an ordinary coin out of your wallet and toss it three times: all heads. Maximum likelihood says $\hat p = 3 \div 3 = 1$, so it always lands heads. Do you believe that?

<Demo name="prior/believe" />

You don't, because you already know that most coins are fair. How do you write that common sense into the formula?

<Brief
  why="With limited data, a prior can keep the parameters in check. Regularization can be seen as one kind of prior."
  can="Explain how a prior acts differently with a lot of data and with a little."
/>

## Common sense as a formula {#把常识写成式子}

Maximum likelihood asks only one thing: if the parameter is $p$, how well does it explain the data? It doesn't care whether $p$ itself is plausible.

So give each $p$ one more score: how believable it is before seeing the data. This is the **prior**, written $P(p)$. Multiply the two scores and you get how believable each $p$ is after seeing the data, called the **posterior**. Write the data as $D$:

<Demo name="prior/tug">

- $P(p \mid D)$ posterior
- $\propto$
- $P(p)$ prior
- $\cdot$
- $P(D \mid p)$ likelihood

</Demo>

This is Bayes' formula. $\propto$ reads "is proportional to": the right side is still missing a factor that makes the total area 1. That factor has nothing to do with $p$, so it doesn't affect where the highest point is.

## A prior is like data already seen {#先验就像见过的数据}

What shape should the prior have? Try $p^5(1-p)^5$, which is highest at 0.5. Multiply by the likelihood of 3 heads, $p^3$:

$$p^5(1-p)^5 \cdot p^3 = p^8 (1-p)^5$$

This is exactly the likelihood of 8 heads and 5 tails. By [the result in 4.2](/en/04-2-mle#换成-n-次、k-次), the highest point is $8 \div 13$. So <mark>this prior acts as if you had already seen 5 heads and 5 tails before you began</mark>.

Keep the prior at 5 heads and 5 tails, and let the data grow:

| Data | Data only | With the prior |
| --- | --- | --- |
| 3 heads, 0 tails | 1 | 0.615 |
| 7 heads, 3 tails | 0.7 | 0.600 |
| 70 heads, 30 tails | 0.7 | 0.682 |
| 700 heads, 300 tails | 0.7 | 0.698 |

<mark>With little data the prior decides. With a lot of data it hardly gets a word in</mark>.

<Issui>

I thought you did maximum likelihood first, and the posterior then corrected it. No, they are two parallel roads. Maximum likelihood looks only at the likelihood and finds one highest point. Bayes multiplies the prior by the likelihood and gets a whole curve.

</Issui>

<Hitomi>

The prior is multiplied in only once, the likelihood once more for every new piece of data. So with enough data, the data always wins.

</Hitomi>

## Regularization {#正则化}

Now the weights of a model. What common sense is there? <mark>Weights usually aren't very large</mark>. Close to 0 is most believable, further away is less so, and plus and minus are alike. [The bell from 4.3](/en/04-3-gaussian#搭一座钟) has just this shape. Put its centre at 0 and write its variance as $\tau^2$:

$$P(w) = \frac{1}{\sqrt{2\pi\tau^2}}\, e^{-w^2/(2\tau^2)}$$

Now every $w$ has two scores: the likelihood $L$, how well it explains the data, and the prior $P(w)$, how believable it is by itself. We want the $w$ that makes the product of the two largest:

$$L \cdot P(w)$$

But training wants a loss, where smaller is better. The trick from [4.4](/en/04-4-origin#推出交叉熵) was to take the logarithm and add a minus sign. Do the same here, and the product becomes two terms:

$$-\ln\big(L \cdot P(w)\big) = -\ln L - \ln P(w)$$

The first is the loss we had, the second is new. So <mark>the prior is not a loss. Its negative logarithm is an extra term in the loss</mark>. What does it look like? First take the logarithm of the bell. The bell is a product of two numbers, so multiplication becomes addition:

$$\ln P(w) = \ln\frac{1}{\sqrt{2\pi\tau^2}} + \ln e^{-w^2/(2\tau^2)}$$

$\ln$ and $e$ undo each other, and the exponent drops straight down:

$$\ln P(w) = \ln\frac{1}{\sqrt{2\pi\tau^2}} - \frac{w^2}{2\tau^2}$$

Add a minus sign, and both terms change sign. The first contains no $w$, so call it $C$:

$$C = -\ln\frac{1}{\sqrt{2\pi\tau^2}} = \ln\sqrt{2\pi\tau^2}$$

<Demo name="prior/flip">

- $-\ln P(w)$ the extra term
- $=$
- $C$ no w
- $+$
- $\dfrac{w^2}{2\tau^2}$ grows away from 0

</Demo>

The further $w$ is from 0, the less believable it is, the lower the prior and the higher its negative logarithm: the heavier the penalty.

## Rolled into one λ {#合成一个-λ}

Work it out for [buying bananas](/en/04-4-origin#误差是钟形的). There we found that $-\ln L$, without the constant that has no $w$, leaves $\frac{S}{2\sigma^2}$. Add the two terms:

$$\frac{S}{2\sigma^2} + \frac{w^2}{2\tau^2}$$

Multiply by $\frac{2\sigma^2}{n}$. It is positive, so the lowest point doesn't move:

$$\frac{S}{n} + \frac{\sigma^2}{n\tau^2}\, w^2$$

$\frac{S}{n}$ is the mean squared error. Call the coefficient of $w^2$ $\lambda$:

<Demo name="prior/pull">

- $\text{total}$ make it small
- $=$
- $\text{MSE}$ hears the data
- $+$
- $\lambda w^2$ don't grow

</Demo>

$\lambda = \frac{\sigma^2}{n\tau^2}$ has $n$ in the denominator, so more data means a smaller λ. Did the prior get weaker? No. What people choose is τ, and that hasn't changed. What changed is its opponent. Say σ and τ are both 1, w is 3, and the squared error of every order is 1:

| | 5 orders | 500 orders |
| --- | --- | --- |
| data: $\frac{S}{2\sigma^2}$ | 2.5 | 250 |
| prior: $\frac{w^2}{2\tau^2}$ | 4.5 | 4.5 |
| λ | 0.2 | 0.002 |

<mark>Every extra order adds a term for the data, while the prior only ever has one</mark>. Averaging divides both sides by $n$. The data side is still the average per order, but the prior side is spread thin, and that is λ getting smaller.

In real training neither σ nor τ is known, so people usually skip this formula and simply try out a value of λ.

With many weights it becomes $\lambda \lVert w \rVert^2$, with the square of every weight added in. This is called **regularization**. [5.6](/en/05-6-train) will show how a model with no restraint learns the answers by heart.

A quick quiz:

<Demo name="prior/quiz" />

<Def>
<Term name="Prior">The probability distribution of the parameters before seeing the data.</Term>
<Term name="Posterior">

The probability distribution of the parameters after seeing the data:

$$P(\theta \mid D) = \frac{P(D \mid \theta)\,P(\theta)}{P(D)}$$

</Term>
<Term name="Regularization">An extra term in the loss that limits the size of the parameters and reduces overfitting. Adding the sum of squares is called L2 regularization.</Term>
</Def>

<Learned />

Coins, bells, losses, priors: that is all the theory. Written as code, each takes only two or three lines.
