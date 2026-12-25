---
title: softmax
description: A score can't say how sure I am. softmax turns scores into probabilities.
pageClass: az-chapter
aside: false
goals:
  - "Name the two steps of softmax and say what each is for"
  - "Tell whether the probabilities change when every score gets the same number added, or multiplied"
  - "Say when you can skip softmax and use argmax directly"
prev:
  text: 2.4 Linear layers
  link: /en/02-4-linear
next:
  text: 2.6 Numerical stability
  link: /en/02-6-stability
---

<p class="az-kicker">2.5</p>

# softmax

The scores in [2.4](/en/02-4-linear#偏置) easily ran into the thousands, which is awkward to look at. I divided both `W` and `b` by 500, so the scores are divided by 500 too. The ranking stays the same.

Drag the slider to turn the banana slowly into an apple, and watch the three scores:

<Demo name="softmax/blend" />

In the middle, two scores are about equal, and I'm not sure either. But "not sure" is how sure, exactly?

<Brief
  why="In models that recognize pictures, it is almost always the last step. Chat AIs are the same: for every word they write, they first score all the candidates, then use it to turn the scores into probabilities."
  can="Write softmax yourself, and explain which changes to the scores change the probabilities and which don't."
/>

## From scores to probabilities {#从得分到概率}

Probabilities have two rules: none can be negative, and together they add up to exactly 1. And of course, a higher score should mean a higher probability.

Take some scores that are easy to work with: banana 2, apple −1, cherries 0.5. Can we just divide by the total? The total is 1.5, so banana gets 1.33 and apple gets −0.67. There are no such probabilities.

The trouble is the negative number. We first need to make every score positive, and whatever was higher must stay higher, so the ranking is kept.

The exponential function $e^x$ does exactly that: whatever $x$ is, $e^x$ is positive, and the larger $x$ is, the larger $e^x$ is. In NumPy it is written `np.exp`.

So there are two steps: take `exp` of every score, then share out in proportion:

<Demo name="softmax/steps" />

<mark>Make them positive, then share in proportion. That is softmax</mark>:

```python
o = np.array([2, -1, 0.5])   # scores
e = np.exp(o)     # [7.389, 0.368, 1.649]
p = e / e.sum()   # [0.786, 0.039, 0.175]
```

`np.exp` works on each cell separately, so the output has the same shape as the input.

Back to the picture from the start. Now I can say how sure I am:

<Demo name="softmax/sure" />

But <mark>this percentage is not my accuracy</mark>. When I say 90%, I have only given 90% of the probability to that answer. It doesn't mean I get nine out of ten such pictures right. To find out how far to trust the number, you have to check many pictures against the right answers.

## Shifting and scaling {#平移和缩放}

Another set of scores: banana 1, apple 2, cherries 3. Guess first:

<Guess name="softmax/guess">

Because $e^{o+100} = e^o \cdot e^{100}$. Every number is multiplied by an extra $e^{100}$, and so is the total, so the division cancels it.

So <mark>softmax only looks at the differences between scores, not at how large the scores are</mark>.

</Guess>

What if every score is multiplied by 2? Try it:

<Demo name="softmax/shift" />

Multiply by 2 and the differences double too, so I lean further towards the highest one. The same thing happened at the start: dividing the scores by 500 kept the ranking but made me less sure.

A difference in score corresponds to a ratio of probabilities. Comparing answer $i$ with answer $j$:

$$\frac{p_i}{p_j} = e^{\,o_i - o_j}$$

With a difference of 0, the probabilities are equal. With a difference of 1, one is about 2.7 times the other.

<Kagami>

When I worked out `softmax([5, 5 + ln 2])`, I answered `[1/2, 1/2]`. The right answer is `[1/3, 2/3]`. A score that is ln 2 higher has twice the probability. Only a difference of 0 gives equal probabilities.

</Kagami>

## Predicting with argmax {#预测用-argmax}

softmax keeps the ranking: the highest score also gets the highest probability.

```python
o.argmax()   # 0, banana
p.argmax()   # 0, the same
```

So <mark>if you only want to know which answer it is, `argmax` on the scores is enough. No softmax needed</mark>. You need probabilities to say how sure you are, or, during training, to work out how bad a guess was.

::: details Going further: when there are only two answers

With just two answers, softmax can be written more briefly. Divide top and bottom by $e^{o_0}$:

$$p_0 = \frac{e^{o_0}}{e^{o_0} + e^{o_1}} = \frac{1}{1 + e^{-(o_0 - o_1)}}$$

Only one number matters now: the difference between the two scores, $t = o_0 - o_1$. This function has its own name, **sigmoid**, written $\sigma(t)$. For example, 2 points higher gives $\sigma(2) \approx 0.881$, and 2 points lower gives $\sigma(-2) \approx 0.119$. Together they make exactly 1.

It also works backwards. From the probability $p$ you can get the difference in score: $t = \ln\frac{p}{1-p}$. This function is called the **logit**, and that is where the name logits in [2.4](/en/02-4-linear#一批图-一行代码) comes from.

Logistic regression, later on, uses exactly this sigmoid.

:::

A quick quiz:

<Demo name="softmax/quiz" />

<Def>
<Term name="softmax">

Turns a set of scores into a set of probabilities: $p_i = \dfrac{e^{o_i}}{\sum_j e^{o_j}}$. Each is greater than 0, and they add up to 1.

</Term>
<Term name="Shift invariance">Adding the same number to every score does not change the result of softmax.</Term>
<Term name="np.exp(o)">Computes e to the power of each cell. The output has the same shape as the input, and its values are floats.</Term>
</Def>

<Learned />

One last experiment. The scores at the start had been divided by 500. What if we don't divide, and use the scores of picture 4 from the 6 pictures in [2.4](/en/02-4-linear#一批图-一行代码) as they are?

```python
o = np.array([1133, -1561.5, -332])
e = np.exp(o)
e / e.sum()   # [nan, 0., 0.]
```

The banana, the one I was surest of, has turned into [nan](/en/02-3-matmul#代价). Which step went wrong?
