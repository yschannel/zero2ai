---
title: Where loss functions come from
description: "Cross-entropy and squared error are two answers to the same question."
pageClass: az-chapter
aside: false
goals:
  - "Get from maximum likelihood to cross-entropy, step by step"
  - "Say what squared error assumes behind the scenes"
  - "Explain why you can train with squared error without knowing how large the errors are"
prev:
  text: 4.3 The Gaussian distribution
  link: /en/04-3-gaussian
next:
  text: 4.5 Priors
  link: /en/04-5-prior
---

<p class="az-kicker">4.4</p>

# Where loss functions come from

We chose [squared error](/en/03-3-linear#均方误差) so that plus and minus wouldn't cancel. We chose [cross-entropy](/en/03-4-logistic#交叉熵) in order to cancel $\sigma'$. Both times it felt improvised. Was it really just a coincidence?

Look again at the two models from Chapter 2, this time through the eyes of maximum likelihood:

<Demo name="origin/judge" />

When one goes up, the other goes down. How are they related?

<Brief
  why="Loss functions are derived from assumptions about the data, not pieced together by experience."
  can="Derive cross-entropy and squared error from maximum likelihood, and choose a loss for a new task."
/>

## Answers are tossed {#答案是抛出来的}

Likelihood needs random data. But whether a banana is ripe is settled. Where is the randomness?

Two bananas look equally yellow. One is ripe, the other isn't. From the colour alone, you can't be sure. So the model doesn't give an answer, it gives the probability $p$ of being ripe. Each answer is then as if tossed with this $p$: ripe is heads, $y = 1$, and unripe is tails, $y = 0$.

Both cases in one formula:

<Demo name="origin/either">

- $P(y)$ this answer
- $=$
- $p^{\,y}$ ripe
- $\cdot$
- $(1-p)^{1-y}$ unripe

</Demo>

The half with exponent 0 becomes 1 and has no effect. <mark>The exponent works as a switch here</mark>.

There is just one difference from the coin. A coin has a single $p$ throughout. Here each banana has its own $p_i$, all computed from the same weights $w$. What we estimate is $w$.

## Deriving cross-entropy {#推出交叉熵}

The $n$ bananas don't affect one another. Multiply them, and you have the likelihood of $w$:

$$L = P(y_1)\, P(y_2) \cdots P(y_n)$$

Take the logarithm, and multiplication becomes addition:

$$\ln L = \sum_i \ln P(y_i)$$

In each term, bring the exponents down in front:

$$\ln P(y_i) = y_i \ln p_i + (1-y_i)\ln(1-p_i)$$

Look familiar? Add a minus sign, and it is [the loss from 3.4](/en/03-4-logistic#概率减答案):

$$\ell_i = -y_i \ln p_i - (1-y_i)\ln(1-p_i)$$

Then take the average, so that it can be compared whatever the amount of data. So:

<Demo name="origin/sticks">

- $\text{CE}$ minimize
- $=$
- $-\dfrac{1}{n}$ flip, average
- $\ln$ log
- $L$ maximize

</Demo>

The logarithm doesn't change which is larger, and the minus sign turns the order around. So <mark>making the cross-entropy smallest is the same as making the likelihood largest</mark>.

It is the same with three answers: take the probability of the right answer for each picture and multiply. That is what the two bars at the start were about.

## Errors shaped like a bell {#误差是钟形的}

Now predicting a number. You buy bananas at a stall. $x$ jin (500 g each) should cost $\hat y = wx$, but what you really pay, $y$, is always off by a bit, a little more or a little less.

This time the random part is that little bit. Suppose it follows a Gaussian distribution with mean 0 and variance $\sigma^2$. Then $y$ is Gaussian too, with its peak right at the prediction $\hat y$:

$$y_i \sim N(\hat y_i, \sigma^2)$$

We derived the likelihood of a bell in [the last section](/en/04-3-gaussian#罩得最好), where $S$ is the sum of squares:

$$\ln L = -\frac{n}{2}\ln(2\pi\sigma^2) - \frac{S}{2\sigma^2}$$

We can reuse it, but the letters have changed roles:

| | 4.3 Weighing bananas | Here: buying bananas |
| --- | --- | --- |
| random data | $x_i$, the weight | $y_i$, what was really paid |
| peak | $\mu$, just one | $\hat y_i = w x_i$, one per order |
| to be found | $\mu$ and $\sigma^2$ | $w$ |

<mark>Here $x_i$ is how many jin were bought. It is known, not random data</mark>. So in the sum of squares, $x_i$ becomes $y_i$ and μ becomes $\hat y_i$:

$$S = \sum_i (y_i - \hat y_i)^2$$

<Issui>

The first time I derived this, I still treated $x_i$ as the data, as in 4.3, and forgot to change it to $y_i$. What was really paid disappeared from the formula. That is a good alarm: if the answers aren't in the loss, the model has nothing to learn from.

</Issui>

Substitute, and add a minus sign:

<Demo name="origin/bells">

- $-\ln L$ loss
- $=$
- $C$ no w
- $+$
- $\dfrac{1}{2\sigma^2}$ flattens
- $S$ squared errors

</Demo>

$C = \frac{n}{2}\ln(2\pi\sigma^2)$ contains no $w$, so it doesn't affect where the lowest point is. $\frac{1}{2\sigma^2}$ is a positive number that only flattens or stretches the curve, so it doesn't either. Only $S$ is left to matter, and divided by $n$ it is the mean squared error.

So <mark>if the errors are assumed to be bell-shaped, making the mean squared error smallest is the same as making the likelihood largest</mark>. It doesn't matter that we don't know σ.

## Not a coincidence {#不是凑巧}

| Task | How answers are assumed to arise | Loss derived |
| --- | --- | --- |
| Pick one of several answers | tossed according to a probability | cross-entropy |
| Predict a number | the prediction plus a Gaussian error | mean squared error |

Now look again at why [reusing squared error in 3.4](/en/03-4-logistic#照搬平方误差) was wrong: it assumes bell-shaped errors, but the answers are only 0 and 1, and they are tossed. The assumption was wrong.

<Hitomi>

Choosing a loss means choosing an assumption: where the answers come from.

</Hitomi>

A quick quiz:

<Demo name="origin/quiz" />

<Def>
<Term name="Negative log-likelihood">

$-\ln L(\theta)$, abbreviated NLL. Making it smallest is maximum likelihood. Averaged, for classification, it is the cross-entropy.

</Term>
<Term name="Mean squared error">

$\frac{1}{n}\sum_i (\hat y_i - y_i)^2$, abbreviated MSE. If the errors are assumed Gaussian with a fixed variance, its lowest point is the same as that of the negative log-likelihood.

</Term>
</Def>

<Learned />

Maximum likelihood believes whatever the data says. But in 4.2 it saw 5 tails and concluded that heads doesn't exist. Could we give it a little common sense first?
