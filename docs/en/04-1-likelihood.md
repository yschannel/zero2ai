---
title: Likelihood
description: "The data is known, the parameters are not. The same formula, read the other way round."
pageClass: az-chapter
aside: false
goals:
  - "Tell probability from likelihood: what each one holds fixed, and what varies"
  - "Write down the likelihood of a set of independent data"
  - "Say why likelihoods don't have to add up to 1"
prev:
  text: Chapter 4 Maximum likelihood
  link: /en/04-mle
next:
  text: 4.2 Maximum likelihood estimation
  link: /en/04-2-mle
---

<p class="az-kicker">4.1</p>

# Likelihood

During training, the data is in your hands and the parameters are unknown. How do you compare two sets of parameters and say which is better?

Start with the simplest case, a single parameter. A coin has been tampered with. It lands heads with probability $p$, and nobody knows what that is. Three tosses gave heads, heads, tails. Which $p$ makes the most sense?

<Demo name="likelihood/suspects" />

Trying every $p$ gave a curve. What is it?

<Brief
  why="During training the data is known and the parameters are not. Likelihood measures how well a set of parameters explains the data."
  can="Tell probability from likelihood, and write down the likelihood of a set of independent data."
/>

## The probability of heads, heads, tails {#正正反的概率}

Pretend for now that $p$ is known. Heads has probability $p$, tails $1-p$, and the three tosses don't affect one another, so multiply:

<Demo name="likelihood/once">

- $P$ HHT
- $=$
- $p$ heads
- $\cdot$
- $p$ heads
- $\cdot$
- $(1-p)$ tails

---

- $=$
- $p^2(1-p)$ together

</Demo>

## Reading it backwards {#反过来读}

But now it is the other way round: the result is in front of us, and $p$ is unknown.

The formula stays. Write it out in full, and read the bar as "if": if the parameter is $p$, the probability of tossing HHT. There are two things in it, and <mark>which one you hold fixed gives two ways to read it</mark>:

<Demo name="likelihood/twins">

- $P($
- $\text{HHT}$ result
- $\mid$
- $p$ parameter
- $)$

</Demo>

Hold $p$ fixed and let the result vary, and what you read is a **probability**. Hold the result fixed and let $p$ vary, and it is called the **likelihood**, written $L(p)$. The curve at the start was the likelihood.

## It doesn't have to add up to 1 {#加起来不用是-1}

Work it out for every $p$ and every result, and arrange it all in a table:

<Demo name="likelihood/table" />

Rows add up to 1, columns don't. Nothing is wrong: $p$ is not random. There is just this one coin, and $p$ is a fixed number that nobody knows. What is random is how the tosses come out. So <mark>the likelihood only scores each $p$, it is not the probability of $p$</mark>.

"2 heads" can come in three orders, HHT, HTH and THH, so that column is $3p^2(1-p)$. The extra 3 scales the whole column together, the highest cell stays where it is, and from now on we can leave it out.

<Issui>

At first I thought $p$ was the random one. Backwards: the data is what's random.

</Issui>

## All the data together {#所有数据一起算}

Toss two more rounds, nine in all. Every toss is evidence and none affects another, so multiply them all:

$$L(p) = P(x_1 \mid p) \cdot P(x_2 \mid p) \cdots P(x_n \mid p)$$

$x_i$ is the result of toss $i$. Heads contributes a $p$, tails a $1-p$. Count how many of each:

<Demo name="likelihood/rounds">

- $L(p)$ likelihood
- $=$
- $p^6$ 6 heads
- $\cdot$
- $(1-p)^3$ 3 tails

</Demo>

<mark>Don't pick the most typical round. Use all the data together</mark>.

<Hitomi>

Probability asks about the data, likelihood asks about the parameters. It is the same formula. All that changes is which one is held fixed.

</Hitomi>

A quick quiz:

<Demo name="likelihood/quiz" />

<Def>
<Term name="Likelihood">

The observed data held fixed, seen as a function of the parameters: $L(\theta) = P(\text{data} \mid \theta)$. It scores each candidate parameter. It is not a probability distribution over the parameters.

</Term>
<Term name="Bernoulli distribution">

A random variable that takes only 1 and 0: 1 with probability $p$, 0 with probability $1-p$. A single coin toss is one.

</Term>
</Def>

<Learned />

A slider can find the highest point. But the banana model has 1587 parameters, and you can't drag them one at a time. Can the highest point be calculated directly?
