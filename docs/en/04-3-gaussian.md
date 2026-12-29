---
title: The Gaussian distribution
description: "Continuous numbers have no probability, only density. Covering a pile of bananas with a bell."
pageClass: az-chapter
aside: false
goals:
  - "Say how density differs from probability, and why a density can exceed 1"
  - "Say what each piece of the Gaussian formula does"
  - "Derive the maximum likelihood estimates of μ and σ², and say when the variance is divided by n − 1"
prev:
  text: 4.2 Maximum likelihood estimation
  link: /en/04-2-mle
next:
  text: 4.4 Where loss functions come from
  link: /en/04-4-origin
---

<p class="az-kicker">4.3</p>

# The Gaussian distribution

A coin has only two results, each with a probability, so you just multiply. But the weight of a banana is continuous. What is the probability that a banana weighs exactly 150 grams?

<Demo name="gauss/shrink" />

It is 0, and so is every other weight. Multiply them and you still get 0, so there are no likelihoods to compare.

<Brief
  why="The Gaussian distribution is widely used to describe measurement error, and squared error is derived from it."
  can="Derive the estimates of the mean and variance of a set of data, and say when to divide by n − 1."
/>

## Density {#密度}

The probability vanished because the width vanished. So divide the width out, and see what is left:

<Demo name="gauss/height">

- $P$ prob.
- $=$
- $f(x)$ height
- $\cdot$
- $h$ width
- $+$
- $o(h)$ error

</Demo>

What is left is the height of the curve, called the **density** and written $f(x)$: how much probability falls on each gram. $o(h)$ divided by $h$ also goes to 0, so the smaller $h$ is, the closer probability divided by width gets to it.

When you compare different parameters, the width $h$ is the same for all, and cancelling it doesn't change which is larger. So <mark>for continuous numbers, the likelihood multiplies densities</mark>.

A density is not a probability, and it can be greater than 1. What must equal 1 is the total area under the curve.

## Building a bell {#搭一座钟}

Banana weights bunch up in the middle and thin out at both ends. We want a curve to match, so whatever is missing, we add:

1. High in the middle, falling off evenly on both sides: $e^{-x^2}$.
2. The peak should be movable: replace $x$ with $x - \mu$.
3. The width should be adjustable: divide by $2\sigma^2$.
4. The total area should be 1: divide by the area, $\sqrt{2\pi\sigma^2}$.

That is the **Gaussian distribution**. The exponent is crowded, so call it $u$ for now:

<Demo name="gauss/build">

- $f(x) =$
- $\dfrac{1}{\sqrt{2\pi\sigma^2}}$ makes area 1
- $\cdot$
- $e^{-u}$ a bell

---

- $u =$
- $(x-\mu)^2$ from the peak
- $\big/$
- $2\sigma^2$ width

</Demo>

<mark>μ is the mean, σ² is the variance</mark>. The 2 in $2\sigma^2$ is there so that the variance comes out as exactly $\sigma^2$.

::: details Going further: why 2σ², and why this shape

Take $\sigma = 1$ first, which gives $\frac{1}{\sqrt{2\pi}} e^{-t^2/2}$. Integration by parts gives its variance:

$$\frac{1}{\sqrt{2\pi}} \int t^2 e^{-t^2/2}\,dt = 1$$

Exactly 1. Stretch it sideways by a factor of $\sigma$ and the variance is $\sigma^2$. Without that 2 the variance would be $\sigma^2/2$, and σ² would not live up to its name.

As for the shape: add up many small unrelated effects, and whatever each one looks like, the total looks more and more like this bell. This is the **central limit theorem**. A banana's weight is shaped by many small effects such as sunlight, water and variety, which is why the bell is often used to describe it.

:::

## The best fit {#罩得最好}

We weighed 8 bananas. Each has a density, the yellow lines in the figure below, and multiplying them all gives the likelihood:

$$L = f(x_1)\, f(x_2) \cdots f(x_n)$$

Take the logarithm, and multiplication becomes addition. Look at one banana first, and split it into two terms:

$$\ln f(x_i) = \ln \frac{1}{\sqrt{2\pi\sigma^2}} - \frac{(x_i-\mu)^2}{2\sigma^2}$$

A square root is a power of one half, and being in the denominator adds a minus sign. Bring both to the front:

$$\ln f(x_i) = -\frac{1}{2}\ln(2\pi\sigma^2) - \frac{(x_i-\mu)^2}{2\sigma^2}$$

Add up all $n$ bananas. Write the sum of squares as $S = \sum_i (x_i - \mu)^2$:

<Demo name="gauss/fit">

- $\ln L$ maximize
- $= -$
- $\dfrac{n}{2}\ln(2\pi\sigma^2)$ too wide
- $-$
- $\dfrac{S}{2\sigma^2}$ too far

</Demo>

A larger σ costs more in the first term, a smaller σ costs more in the second. The best is in between.

## The best μ {#最好的-μ}

μ appears only in $S$. There are two parameters, so use partial derivatives:

$$\frac{\partial \ln L}{\partial \mu} = -\frac{1}{2\sigma^2} \cdot \frac{\partial S}{\partial \mu}$$

Each term $(x_i-\mu)^2$ in $S$, differentiated with respect to μ, gives $-2(x_i-\mu)$:

$$\frac{\partial S}{\partial \mu} = -2\sum_i (x_i - \mu)$$

Substitute it back. −2 and 2 cancel, and so do the minus signs:

$$\frac{\partial \ln L}{\partial \mu} = \frac{1}{\sigma^2}\sum_i (x_i - \mu)$$

Set it to 0:

$$\sum_i x_i - n\mu = 0$$

$$\hat\mu = \frac{1}{n}\sum_i x_i$$

<mark>It is the mean</mark>. $S$ is a quadratic in μ that opens upwards, so $S$ is smallest here and $\ln L$ is largest.

## The best σ² {#最好的-σ2}

Treat $\sigma^2$ as a single thing and call it $v$, so that it doesn't get mixed up with a square:

$$\ln L = -\frac{n}{2}\ln(2\pi v) - \frac{S}{2v}$$

$\ln(2\pi v)$ is $\ln 2\pi + \ln v$, and the first half is a constant. The derivative of $\frac{1}{v}$ is $-\frac{1}{v^2}$. So:

$$\frac{\partial \ln L}{\partial v} = -\frac{n}{2v} + \frac{S}{2v^2}$$

Set it to 0 and multiply both sides by $2v^2$:

$$S = n v$$

For smaller $v$ the slope is positive, for larger $v$ negative, so this is a peak. Use the $\hat\mu$ we just found for μ, and divide by $n$:

$$\hat\sigma^2 = \frac{1}{n}\sum_i (x_i - \hat\mu)^2$$

<mark>It is the distance from the mean, squared, then averaged</mark>. Go back up and tap "Best fit": for the 8 bananas, μ is 141.5 and σ is 14.3.

<Issui>

At first I expanded all the squares and regrouped them. The algebra was right, but it told me nothing. Leave $(x_i - \mu)^2$ alone, and you see at once that it means "how far each point is from μ".

</Issui>

## Divide by n or n − 1 {#除以-n-还是-n-−-1}

Suppose the true variance of banana weights is 100, and each time we estimate it from just 5 bananas. One estimate being off is normal. But average many of them, and surely it comes out right?

<Demo name="gauss/bias" />

It is always too small, by a fifth. The culprit is $\hat\mu$: it was computed from these same 5 bananas, and the mean is exactly what makes the sum of squares smallest. With the true μ the sum of squares can't be smaller, and is usually a little larger. How much larger?

## The missing share {#少掉的一份}

The sum of squares around the true μ is still $S$, and $\hat S$ is the one around $\hat\mu$:

$$S = \sum_i (x_i - \mu)^2 \qquad \hat S = \sum_i (x_i - \hat\mu)^2$$

To go from μ to $x_i$, you can go to $\hat\mu$ first and then to $x_i$. Call the two legs $c$ and $a_i$:

$$c = \hat\mu - \mu \qquad a_i = x_i - \hat\mu$$

$$x_i - \mu = a_i + c$$

Square both sides:

$$(x_i - \mu)^2 = a_i^2 + 2c\,a_i + c^2$$

Add up all $n$ bananas. $c$ is the same for each one, so take it outside the sum:

$$S = \sum_i a_i^2 + 2c \sum_i a_i + n c^2$$

The first term is $\hat S$. The middle one is 0, because $\hat\mu$ is the mean and $\sum_i x_i = n\hat\mu$:

$$\sum_i a_i = \sum_i x_i - n\hat\mu = 0$$

Two terms remain:

<Demo name="gauss/split">

- $S$ from true μ
- $=$
- $\hat S$ from the mean
- $+$
- $n(\hat\mu - \mu)^2$ missing

</Demo>

In every single round it matches exactly. Now look at the average over many rounds: $S$ is 500, $\hat S$ is 400, and what is missing is 100, <mark>exactly one σ²</mark>. Why?

## Why exactly one σ² {#为什么正好是一个-σ2}

First, tell two variances apart. $\hat\sigma^2$, computed from the 5 bananas in hand, depends on those 5 and changes every round. The true $\sigma^2$ describes the whole big pile of bananas. It was settled before we drew any, and here it is 100.

Draw one banana at random from the big pile. How much heavier it is than μ we write as $\delta_i = x_i - \mu$, negative if it is lighter. In a single draw, $\delta_i^2$ might be 25 or it might be 196. The average over many, many draws is called the **expectation**, written $E$:

$$E[\delta_i] = 0 \qquad E[\delta_i^2] = \sigma^2$$

The one on the right is the definition of the variance: <mark>draw one at random, square its distance from μ, and see what that is on average</mark>. The 1st banana was drawn this way and so was the 5th, so it is the same for every one.

$S$ is the squares of $n$ bananas added up:

$$S = \delta_1^2 + \delta_2^2 + \cdots + \delta_n^2$$

The average of a sum equals the sum of the averages, so we can go one banana at a time:

$$E[S] = E[\delta_1^2] + E[\delta_2^2] + \cdots + E[\delta_n^2]$$

Each one gives $\sigma^2$, and there are $n$ of them:

$$E[S] = \underbrace{\sigma^2 + \sigma^2 + \cdots + \sigma^2}_{n\ \text{of them}} = n\sigma^2$$

Now the missing share. $\hat\mu - \mu$ is the mean of these $\delta_i$:

$$\hat\mu - \mu = \frac{1}{n}\sum_i \delta_i$$

Square both sides:

$$(\hat\mu - \mu)^2 = \frac{1}{n^2}\Big(\sum_i \delta_i\Big)^2$$

Expand the square on the right, and every δ gets multiplied by every δ. With 5 bananas that is a 5 × 5 table: row 1, column 2 is $\delta_1\delta_2$, the deviation of the 1st banana times that of the 2nd.

<Demo name="gauss/cross" />

In one round almost no cell is 0. Yet on average only the diagonal survives. Why?

Take the simplest case: each banana is either 10 grams heavy or 10 grams light, with equal chances. Two bananas give four cases, all equally likely:

| $\delta_1$ | $\delta_2$ | $\delta_1\delta_2$ | $\delta_1\delta_1$ |
| --- | --- | --- | --- |
| +10 | +10 | +100 | 100 |
| +10 | −10 | −100 | 100 |
| −10 | +10 | −100 | 100 |
| −10 | −10 | +100 | 100 |
| average | | **0** | **100** |

<mark>Two different bananas have the same sign half the time and opposite signs the other half, so they cancel. A banana times itself is never negative, so nothing cancels</mark>.

The general case works the same way. Fix the 1st banana, whatever $\delta_1$ is. The 2nd is not affected by it, so the average of $\delta_2$ is still 0, and multiplied by $\delta_1$ it is still 0:

$$E[\delta_1\delta_2] = E[\delta_1]\,E[\delta_2] = 0$$

On the diagonal are $\delta_1^2$, $\delta_2^2$ and so on, each with expectation $\sigma^2$.

Of the $n^2$ cells only $n$ are left, and they add up to $n\sigma^2$:

$$E\big[(\hat\mu - \mu)^2\big] = \frac{1}{n^2} \cdot n\sigma^2 = \frac{\sigma^2}{n}$$

Multiply by $n$, and the missing share is one $\sigma^2$. Take it away from $E[S]$:

$$E[\hat S] = n\sigma^2 - \sigma^2 = (n-1)\,\sigma^2$$

Divide by $n$ to get the maximum likelihood variance:

$$E\Big[\frac{\hat S}{n}\Big] = \frac{n-1}{n}\,\sigma^2$$

<mark>To get exactly σ² on average, divide by n − 1</mark>. Nothing here used the bell shape. The numbers only need to be independent and come from the same distribution.

When training a model, $n$ easily reaches tens of thousands, so the difference is negligible and people mostly divide by $n$. NumPy's `np.var` also divides by $n$ by default. To divide by $n-1$, write `ddof=1`.

<Hitomi>

The mean is the number with the smallest sum of squares to everyone. So measure distances from it, and you always come up a little short.

</Hitomi>

A quick quiz:

<Demo name="gauss/quiz" />

<Def>
<Term name="Probability density">

A function $f$ with $P(a \le X \le b) = \int_a^b f(x)\,dx$ and total area 1.

</Term>
<Term name="Gaussian distribution">

Also called the normal distribution, written $N(\mu, \sigma^2)$. μ is the mean, σ² the variance, σ the standard deviation. About 68% of the numbers fall within μ ± σ, and 95% within μ ± 2σ.

</Term>
<Term name="Unbiased estimate">Averaged over many estimates, it equals the true value exactly. The variance divided by n − 1 is unbiased. Divided by n, it is too small.</Term>
</Def>

<Learned />

We have the coin and the bell. The coin handles "is it or isn't it", the bell handles "how much". Isn't that just classification and predicting a price?
