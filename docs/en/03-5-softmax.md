---
title: Softmax regression
description: Three answers now. The gradient formula is the same, only one column has become a table.
pageClass: az-chapter
aside: false
goals:
  - "Say that the gradient of the loss with respect to each score is probability minus answer"
  - "Write (P − Y).T @ X / n, and give the shape at every step"
  - "Explain why X.T @ E and E.T @ X are both right"
prev:
  text: 3.4 Logistic regression
  link: /en/03-4-logistic
next:
  text: 3.6 Gradient checking
  link: /en/03-6-check
---

<p class="az-kicker">3.5</p>

# Softmax regression

Back to the banana model. For each picture it must choose between banana, apple and cherries. Each answer has a score, and [softmax](/en/02-5-softmax#从得分到概率) turns the scores into three probabilities.

Here are the probabilities the model from Chapter 2 gives to new pictures:

<Demo name="blame/look" />

On the last page there was one score. Now there are three. How hard should each one be pushed?

<Brief
  why="The last layer of an image classifier, and a large language model predicting the next word, both use softmax regression."
  can="Compute all 1587 partial derivatives of the banana model with one line of matrix multiplication."
/>

## From two answers to many {#从两个答案到多个}

Number the three answers $k = 1, 2, 3$. Answer $k$ has score $o_k$ and probability $p_k$. Write 1 for the right one and 0 for the others and call that $y_k$: this is the [one-hot vector](/en/02-7-cross-entropy#独热向量).

On the last page the gradient was probability minus answer. Is it still, with three scores? Let's derive it. Say the right answer is number $c$. The loss is still the cross-entropy:

$$\ell = -\ln p_c$$

Call the denominator of softmax $S$. It is exp of each of the three scores, added up:

$$S = e^{o_1} + e^{o_2} + e^{o_3}$$

Substitute softmax:

$$\ell = -\ln \frac{e^{o_c}}{S}$$

The logarithm of a quotient is a difference:

$$\ell = -\ln e^{o_c} + \ln S$$

$\ln$ and $e$ cancel:

$$\ell = -o_c + \ln S$$

Now differentiate with respect to $o_k$. The second term first:

$$\frac{\partial \ln S}{\partial o_k} = \frac{1}{S} \cdot \frac{\partial S}{\partial o_k}$$

In $S$, only $e^{o_k}$ contains $o_k$, and its derivative is itself:

$$\frac{\partial \ln S}{\partial o_k} = \frac{e^{o_k}}{S} = p_k$$

Then the first term, $-o_c$. If $k$ is $c$, the derivative is −1; otherwise it is 0. That is exactly $-y_k$. Add the two, and it is still <mark>probability minus answer</mark>:

<Demo name="blame/shove">

- $\dfrac{\partial \ell}{\partial o_k}$ push
- $=$
- $p_k$ prob.
- $-$
- $y_k$ answer

</Demo>

With only two answers, the two probabilities add up to 1, so one of them is enough. That is the logistic regression of the last page.

## Errors in a table {#误差排成一张表}

In [linear regression](/en/03-3-linear#很多单-很多权重) each order had one error, written $r_i$, and one subscript was enough. Now each picture has three errors. To say which one you mean, you need two numbers: which picture, and which answer.

So the errors form a table $E$. <mark>$i$ goes down, to another picture; $k$ goes right, to another answer</mark>. Here are 4 of the pictures the model at the top has looked at:

<Demo name="blame/table">

- $E_{ik}$ error
- $=$
- $p_{ik}$ prob.
- $-$
- $y_{ik}$ answer

</Demo>

## One set of weights per answer {#每个答案一套权重}

One cell of a picture is one feature. The banana model has 528 features and 3 answers, and [every answer has a weight for every feature](/en/02-4-linear#权重):

<Demo name="blame/weight" />

To point at one of these weights, you say two things: which answer it belongs to, and which feature it looks after. So it is written $W_{kj}$, and it means that <mark>when feature $j$ grows by 1, score $k$ grows by $W_{kj}$</mark>.

| | what it counts | in the banana model |
| --- | --- | --- |
| $i$ | pictures | $n$ of them |
| $j$ | features | 528 of them |
| $k$ | answers | 3 of them |

$i$ and $j$ are the same as in linear regression. $k$ is new.

## Moving one weight {#动一个权重}

We want $\frac{\partial L}{\partial W_{kj}}$: move this one weight only, and how much does the loss change?

A weight touches the score first. Score $k$ of picture $i$ is row $k$ of $W$ times that picture (the bias contains no $W$, so leave it out for now):

<Demo name="blame/score">

- $o_{ik}$ score
- $=$
- $\displaystyle\sum_j$ add up
- $W_{kj}$ weight
- $X_{ij}$ feature

</Demo>

Add 1 to $W_{kj}$, and <mark>score $k$ grows by exactly $X_{ij}$</mark>, while the other scores don't move:

$$\frac{\partial o_{ik}}{\partial W_{kj}} = X_{ij}$$

<Issui>

Whoa, that is so clever!

</Issui>

<Hitomi chat>

A score is a sum of products, and $W_{kj}$ is in only one of them. The derivatives of all the others are 0, and this one leaves just the $X_{ij}$ it is multiplied by.

</Hitomi>

The score then moves the loss, so multiply the two pieces:

$$\frac{\partial \ell_i}{\partial W_{kj}} = \frac{\partial \ell_i}{\partial o_{ik}} \cdot \frac{\partial o_{ik}}{\partial W_{kj}}$$

Here $\frac{\partial \ell_i}{\partial o_{ik}}$ is probability minus answer, the $E_{ik}$ from the error table. Substitute it:

<Demo name="blame/share">

- $\dfrac{\partial \ell_i}{\partial W_{kj}}$ one picture
- $=$
- $E_{ik}$ error
- $\cdot$
- $X_{ij}$ feature

</Demo>

That is only one picture. Take the mean over $n$ pictures:

$$\frac{\partial L}{\partial W_{kj}} = \frac{1}{n}\sum_i E_{ik} X_{ij}$$

Error × feature, added up, once again.

## The gradient of one set of weights {#一套权重的梯度}

That was the gradient of one weight. A set has 528. How do we compute them together?

Back in the banana model, pick one answer first, say apple, $k = 2$. <mark>$k$ only says which answer to look at; the errors are column $k$ of $E$</mark>: how far each of the 4 pictures is too high or too low for apple.

In the weights for apple, the gradient of number $j$ is these 4 errors, each times feature $j$ of its own picture, added up and averaged. Let $j$ run through all 528 features and you get 528 numbers, which fit exactly into a picture.

Write $x_i$ for all 528 features of picture $i$ together, and the 528 formulas become one:

<Demo name="blame/mixer">

- $\nabla L_k$ set k
- $=$
- $\dfrac{1}{n}\displaystyle\sum_i$ mean
- $E_{ik}$ error
- $x_i$ picture i

</Demo>

In the yellow cells the gradient is positive and the weight should go down. In the purple ones it is negative and the weight should go up.

Taken together: if a picture was rated too low, its error is negative, and the weights grow a little more like it. If it was rated too high, they move away from it.

::: details Issui retells it from the start

<Issui>

Feed in four pictures. Each of the three sets of weights gives a score, and softmax turns the scores into probabilities.

The probability of apple minus the answer gives the error of each picture.

Watch a single feature. Each picture multiplies its own error by its own feature value. Add the four products and take the mean: that is the gradient of the matching weight in the set for apple.

Take a small step in the opposite direction, and that is one adjustment.

</Issui>

:::

## Upright or lying down {#竖着放-横着放}

To compute all three sets at once, $k$ has to move as well. Each cell of the gradient (not yet divided by $n$) is:

$$\sum_i X_{ij}\, E_{ik}$$

In both, $i$ goes down, so this is column $j$ of $X$ dotted with column $k$ of $E$. [As in linear regression](/en/03-3-linear#转置从哪来), turn $X$ over and it is one matrix multiplication:

<Demo name="blame/layouts">

- $G$ gradient
- $=$
- $X^\top$ pictures
- $E$ errors

</Demo>

$X^\top E$ comes out with one **column** per answer. But [W in the banana model](/en/02-4-linear#权重) has one **row** per answer, so that a row is exactly the size of a picture. The gradient must match $W$, so turn the whole table over:

$$(X^\top E)^\top = E^\top X$$

<mark>Both forms are right. They differ only in whether $W$ stands upright or lies down</mark>.

## In code {#写成代码}

```python
E = P - Y                 # (n, 3)
grad_W = E.T @ X / n      # (3, 528)
grad_b = E.mean(axis=0)   # (3,)
```

`b` is added directly to the score. Its feature is always 1, so its gradient is the mean of the errors.

[Measuring one by one in 3.2](/en/03-2-numeric#代价) took 3174 losses. Now one matrix multiplication is enough:

<Demo name="blame/speed" />

<Hitomi>

Linear, logistic and softmax regression share one formula: feature × (prediction − answer).

</Hitomi>

A quick quiz:

<Demo name="blame/quiz" />

<Def>
<Term name="Softmax regression">

$P = \text{softmax}(XW^\top + b)$, computed row by row: a model for many classes, trained with cross-entropy. $W$ is (number of answers, number of features).

</Term>
<Term name="Its gradient">

$\nabla_W L = \frac{1}{n}(P - Y)^\top X$, $\nabla_b L = \frac{1}{n}\sum_i (p_i - y_i)$. When $W$ stands upright, write $\frac{1}{n} X^\top (P - Y)$.

</Term>
</Def>

<Learned />

We have the formula, and the code runs without errors. But what if an n is missing, or a sign is flipped? The shapes still match and the program still runs. How do you know it is right?
