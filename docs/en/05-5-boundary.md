---
title: The decision boundary
description: "One straight line that separates ripe from unripe."
pageClass: az-chapter
aside: false
goals:
  - "Go step by step from p ≥ 0.5 to z ≥ 0, and say why the boundary is straight"
  - "Say what changes and what doesn't when w is scaled up as a whole"
  - "Say why training watches the cross-entropy while reports quote the accuracy"
prev:
  text: 5.4 Feature scaling
  link: /en/05-4-scaling
next:
  text: 5.6 Training a model that knows a banana
  link: /en/05-6-train
---

<p class="az-kicker">5.5</p>

# The decision boundary

60 bananas: across is how yellow, up is how soft, both standardized. Yellow dots are ripe, purple ones aren't. Train the logistic regression of [3.4](/en/03-4-logistic) with [gradient descent](/en/05-3-descent):

<Demo name="logistic/field" />

Training gives three numbers, $w_1$, $w_2$ and $b$. So where does the line in the middle come from?

<Brief
  why="A classifier has to make a decision in the end, and the decision boundary is where the two decisions meet."
  can="Derive the decision boundary of logistic regression, and explain what the size of the weights means."
/>

## The dividing line {#分界线}

The model gives $p$, the probability of being ripe. The decision is natural: if $p \ge 0.5$, call it ripe. Write out $p = \sigma(z)$:

$$\frac{1}{1 + e^{-z}} \ge \frac{1}{2}$$

Both sides are positive. Take reciprocals, which flips the inequality:

$$1 + e^{-z} \le 2$$

Subtract 1 from both sides:

$$e^{-z} \le 1$$

Take logarithms, then multiply by −1, which flips it again:

$$z \ge 0$$

σ has vanished. <mark>The decision depends only on the sign of the score</mark>:

<Demo name="logistic/judge">

- $z$ score
- $=$
- $w_1 x_1$ how yellow
- $+$
- $w_2 x_2$ how soft
- $+$
- $b$ bias

</Demo>

At the border the score is exactly 0:

$$w_1 x_1 + w_2 x_2 + b = 0$$

$x_1$ and $x_2$ appear only to the first power, so this is a straight line, called the **decision boundary**. σ is curved, but it only turns scores into probabilities. It doesn't bend the line.

## How large the weights are {#权重有多大}

Multiply $w$ and $b$ by 10. Both sides of $w_1 x_1 + w_2 x_2 + b = 0$ are multiplied by 10, and it is still the same line. So what did change?

From school: the distance from a point to a line is $z$ divided by $\sqrt{w_1^2 + w_2^2}$. Keep the sign and call it $d$. The root is the length of $w$, written $\lVert w \rVert$. Move it across:

<Demo name="logistic/sure">

- $z$ score
- $=$
- $\lVert w \rVert$ size of weights
- $\cdot$
- $d$ distance to line

</Demo>

The line didn't move, so $d$ didn't change. With $\lVert w \rVert$ 10 times larger, $z$ is 10 times larger and $p$ is closer to 0 or 1. <mark>The direction decides which way the line faces, the size decides how sure the model is</mark>.

## Does it grow forever? {#会一直变大吗}

The surer the model, the smaller the loss on points it gets right. So if training goes on, does $w$ keep growing? It depends on whether the two classes can be separated:

<Demo name="logistic/grow" />

- If they separate completely, $w$ keeps growing. The loss gets ever closer to 0 but never reaches it, because $\sigma(z)$ is always less than 1.
- If they are mixed, being too sure is punished heavily by the points on the wrong side, and $w$ settles at a suitable size.

<Issui>

I used to think the line would slowly turn into place during training. In fact, starting from all zeros, the very first step already points the right way. After that, the model mostly grows surer.

</Issui>

## Accuracy {#准确率}

The share of correct decisions is called the **accuracy**:

```python
p = sigmoid(X @ w)
y_pred = (p >= 0.5).astype(int)
accuracy = (y_pred == y).mean()
```

High accuracy is what we want, so why not use it as the loss?

<Demo name="logistic/stair" />

Move the line a little and often no point changes sides, so the accuracy doesn't budge and its slope is 0. Cross-entropy has a slope everywhere. So <mark>watch the cross-entropy while training, and quote the accuracy when reporting</mark>.

<Hitomi>

σ only changes how sure the model is. It never changes which side of the line a point is on.

</Hitomi>

A quick quiz:

<Demo name="logistic/quiz" />

<Def>
<Term name="decision boundary">

Where $p = 0.5$, that is, $z = 0$. For logistic regression it is a straight line (a plane when there are more features), which is why it is called a linear classifier.

</Term>
<Term name="accuracy">The share of decisions that are correct.</Term>
</Def>

<Learned />

Swap two features for 528 and two classes for three, and we are back at the question we began with: recognising a banana.
