---
title: Cross-entropy
description: One number that says how bad my guess was.
pageClass: az-chapter
aside: false
goals:
  - "Say which single probability cross-entropy looks at, and why it takes the negative logarithm"
  - "Compute the mean cross-entropy of a batch with one-hot vectors, and give the shape at every step"
  - "Explain why the zeros among the probabilities must be replaced before taking the logarithm"
prev:
  text: 2.6 Numerical stability
  link: /en/02-6-stability
next:
  text: 2.8 Write softmax and cross-entropy yourself
  link: /en/02-8-practice
---

<p class="az-kicker">2.7</p>

# Cross-entropy

Some right guesses are confident, others just lucky. Some wrong guesses are close, others are way off. Drag the slider to see these cases:

<Demo name="entropy/judge" />

"Right" and "wrong" alone can't tell them apart. Can one number say how bad my guess was?

<Brief
  why="That number is called the loss. Training a model means finding ways to make the loss smaller and smaller. For models that recognize pictures or chat, the most common loss is cross-entropy."
  can="Compute the cross-entropy of a batch of pictures, and explain why it only looks at the probability of the right answer."
/>

## Only the right answer counts {#只看正确答案}

The three probabilities add up to 1, so the more the right answer gets, the less is left for the others. To judge my guess, then, <mark>just look at how much probability the right answer got. Call it $p$</mark>.

Next, turn $p$ into "how bad". It should do three things:

- When $p$ is 1, the guess isn't bad at all, so the result should be 0.
- The smaller $p$ is, the larger the result.
- When $p$ is close to 0, I was confidently wrong, and that should be punished especially hard.

$-\ln p$ does all three. $\ln 1 = 0$. When $p$ is below 1, $\ln p$ is negative, and the minus sign makes it positive. And the closer $p$ gets to 0, the faster it shoots up:

<Demo name="entropy/curve" />

<mark>Take the probability of the right answer, take its logarithm, and add a minus sign. That is cross-entropy</mark>. For the cherries in the last section, I gave cherries a probability of 0.795, so the loss is 0.229.

Is that good or bad? Compare it with a blind guess: with 1/3 for each of the three answers, the loss is 1.099. So 0.229 is much better than guessing blindly.

`np.log` in NumPy is $\ln$, with base $e$, not base 10.

## One-hot vectors {#独热向量}

A batch has many pictures, each with its own right answer. How does the computer know which cell to look at on each shelf?

Write the answer as a shelf of three cells too: <mark>1 in the right cell, 0 everywhere else</mark>. For a picture of an apple, that is `[0, 1, 0]`. This is called a **one-hot vector**, because only one cell is "hot".

Multiply by it, and every cell we shouldn't look at becomes 0. Add up the shelf, and only the right answer is left:

<Demo name="entropy/steps" />

In code, now with 6 new pictures:

```python
# P and Y are both (6, 3)
losses = -(Y * np.log(P)).sum(axis=1)
loss = losses.mean()
```

When `Y[i, j]` is 1, answer `j` is the right one for picture `i`. `losses` is `(6,)`, one loss per picture. `loss` is `()`, a single number. We take the mean at the end, not the sum, so that losses can be compared however many pictures there are.

Try it on the 6 new pictures from 2.4, with the scores still divided by 500. [Adding `b` back then](/en/02-4-linear#偏置) took us from 5 right to 6 right, and the loss shows it too:

<Demo name="entropy/batch" />

## Picking directly by number {#按编号直接挑}

More often, answers are stored as numbers. For these 6 pictures they are `[0, 2, 1, 2, 0, 1]`: 0 is banana, 1 is apple, 2 is cherries. Then there is no need to build one-hot vectors. Just pick out those cells:

```python
answers = np.array([0, 2, 1, 2, 0, 1])
p = P[np.arange(6), answers]   # (6,)
loss = -np.log(p).mean()
```

[In 1.3 we gave one list of numbers](/en/01-3-masking#自己列一张单子) to pick cells out of a single row. This time it is a table, so there is a list on each side of the comma, and NumPy pairs them up: shelf 0 cell 0, shelf 1 cell 2, shelf 2 cell 1, and so on. Exactly one per shelf, and the result is the same as before.

::: details Going further: then why write it as a sum at all?

If only one number survives, why multiply everything and add it up? Because an answer isn't always all or nothing.

If even people aren't sure about a picture, say 70% apple and 30% cherries, the answer can be written as `[0, 0.7, 0.3]`. Now every cell counts. The sum still works, but picking a single cell doesn't.

On the other hand, there may be tens of thousands of answers, as when a chat AI picks one word out of its whole vocabulary. A one-hot vector would be almost entirely 0, which is wasteful. So in real training, picking by number is common.

:::

## Zeros inside the logarithm {#对数里的-0}

As [2.6](/en/02-6-stability#先减最大值) said, when scores are very far apart, a probability can become exactly 0. Let's see what happens. Guess first:

<Guess name="entropy/zero">

`np.log(0)` is negative infinity, written `-inf`. Cells 1 and 2 turn into `0 * -inf`, which the computer can't work out, so it gives [nan](/en/02-3-matmul#代价). With one `nan` in a cell, the sum is `nan`, then so is the mean, and the loss of the whole batch is `nan`.

<Kagami>

I guessed 0. In mathematics there is indeed a convention that 0 times log 0 counts as 0, but the computer doesn't know about it.

</Kagami>

</Guess>

So the safe way is to <mark>replace 0 with a very small number before taking the logarithm</mark>:

```python
def cross_entropy(P, Y):
    safe_P = np.clip(P, 1e-12, 1)
    logs = np.log(safe_P)
    losses = -(Y * logs).sum(axis=1)
    return losses.mean()
```

`np.clip(P, 1e-12, 1)` replaces anything smaller than $10^{-12}$ with $10^{-12}$ and leaves the rest alone. If the right answer really does get probability 0, the loss is 27.6: large, but still an ordinary number.

<Kagami>

I once wrote `max(EPS, math.log(prob))`, where `EPS` is `1e-12`. The protection was in the wrong place: what needs fixing is the probability going into the log, not the result coming out. For probabilities below 1 the log is negative, so that comparison turned every one of them into `1e-12`, and every picture's loss became `-1e-12`.

</Kagami>

A quick quiz:

<Demo name="entropy/quiz" />

<Def>
<Term name="Loss">A number that measures how bad a model's guesses are. The smaller, the better.</Term>
<Term name="Cross-entropy">

The loss of one picture is $-\sum_j y_j \ln p_j$, where $y_j$ is cell $j$ of the answer and $p_j$ is the probability of answer $j$. For a one-hot answer it equals $-\ln p$, with $p$ the probability of the right answer. For a batch, take the mean.

</Term>
<Term name="One-hot vector">As long as the number of answers, with 1 at the right answer and 0 everywhere else.</Term>
<Term name="np.clip(a, low, high)">Replaces values outside the range with the nearest boundary. It returns a new array and leaves the original unchanged.</Term>
</Def>

<Learned />

From the numbers of a picture to scores, to probabilities, and finally to one number that says how bad the guess was: that is the whole road. But understanding it and being able to write it are two different things. Could you write these functions yourself?
