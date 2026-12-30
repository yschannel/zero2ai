---
title: Write the likelihoods yourself
description: "Four functions that turn this chapter into code."
pageClass: az-chapter
aside: false
goals:
  - "Write the log-likelihood yourself, and use it to find the best parameters"
  - "Write the negative log-likelihood of logistic regression, and guard against 0 and 1"
prev:
  text: 4.5 Priors
  link: /en/04-5-prior
next:
  text: Chapter 5 Training from scratch
  link: /en/05-regression
---

<p class="az-kicker">4.6</p>

# Write the likelihoods yourself

Four functions: two compute a log-likelihood, two find the best parameters. Before you start, think: <mark>after each step, what is the shape?</mark>

The tests for the first one hand it several $p$ at once. Think about it first: do you need to write anything extra for that?

<Demo name="practice/likelihood" />

The first run takes a moment, because Python has to be fetched into your browser first (a dozen or so MB, so take note if you are on mobile data).

<Issui>

The first time I wrote the last one, I put `log(p)` where the second half needs `log(1 - p)`, and I clamped the upper end only to 1 instead of `1 - eps`. Tests where every `y` is 1 can't catch either mistake. You need samples where `y` is 0.

</Issui>

<Learned />

All the parts are here: scores, probabilities, losses, gradients, and now where losses come from. In the last chapter we put them together and, starting from all zeros, train a model that knows a banana.
