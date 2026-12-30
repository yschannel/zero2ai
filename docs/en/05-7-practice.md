---
title: Write the training yourself
description: "Four functions that make up a training kit of your own."
pageClass: az-chapter
aside: false
goals:
  - "Write standardization, gradient descent and prediction yourself, and assemble them into a complete training run"
  - "Without notes, explain the whole way from \"answers are tossed\" to \"update the parameters\""
prev:
  text: 5.6 Training a model that knows a banana
  link: /en/05-6-train
next: false
---

<p class="az-kicker">5.7</p>

# Write the training yourself

Four functions. The first three, together with `mse_grad` from [3.7](/en/03-7-practice), train linear regression from scratch. The last one makes decisions for logistic regression.

<Demo name="practice/training" />

The first run takes a moment, because Python has to be fetched into your browser first (a dozen or so MB, so take note if you are on mobile data).

Once they all pass, put them together: standardize, add the 1s, then walk down.

```python
Xb = add_bias(standardize(X))
grad = lambda w: mse_grad(w, Xb, y)
w0 = np.zeros(Xb.shape[1])
w = gradient_descent(grad, w0, 0.1, 500)
```

Check the result with [the normal equation](/en/05-2-normal-equation#写成代码). Two roads, the same bottom:

```python
A, c = Xb.T @ Xb, Xb.T @ y
np.allclose(w, np.linalg.solve(A, c))   # True
```

## Explain it to someone {#讲给别人听}

Being able to write it isn't enough. You should also be able to explain it. Training logistic regression takes seven sentences from start to finish. Close the page, say them aloud with the reason for each, and tap back only when you are stuck:

1. Each answer [is tossed](/en/04-4-origin#答案是抛出来的) with probability $p$.
2. The samples don't affect one another, so [multiply](/en/04-1-likelihood#所有数据一起算) the probabilities: that is the likelihood.
3. [Take the logarithm](/en/04-2-mle#取对数), and products become sums.
4. Add a minus sign, and "larger is better" becomes "smaller is better".
5. Divide by $n$: that is the [cross-entropy](/en/04-4-origin#推出交叉熵).
6. The loss says how bad things are. To know how to change $w$ for the better, look at the gradient. $w$ changes the score, then the probability, then the loss, so three slopes multiply. [The σ part cancels](/en/03-4-logistic#概率减答案), leaving [error times feature](/en/03-4-logistic#传到权重). Then average.
7. Take [a small step](/en/05-3-descent#写成代码) the opposite way, and go round again.

<Issui>

I stumbled in several places when I explained it myself: I said the update subtracts the learning rate times the **loss**, when it should be the gradient. And in the likelihood I left out the samples whose answer is 0. Where the explanation stumbles is where you don't understand yet.

</Issui>

<Learned />

That is the end of stage zero. You have a model trained from scratch, but each answer has only one picture of weights, so turn the banana on its side and it may not know it. What if we put a few more layers in between, so that it first learns to see edges and curves, and only then bananas? The gradient would have to pass through many layers, and deriving each by hand is too tiring. In the next stage we write a little engine that differentiates by itself.
