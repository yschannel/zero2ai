---
title: Training a model that knows a banana
description: "Starting from all zeros, with no library."
pageClass: az-chapter
aside: false
goals:
  - "Write the complete training loop, and give the shape at every step"
  - "Say what the test set is for"
  - "Tell from two loss curves whether a model has learned or only memorised"
prev:
  text: 5.5 The decision boundary
  link: /en/05-5-boundary
next:
  text: 5.7 Write the training yourself
  link: /en/05-7-practice
---

<p class="az-kicker">5.6</p>

# Training a model that knows a banana

The `W` of chapter 2 was [copied straight from pictures](/en/02-4-linear). This time `W` and `b` start from all zeros and train themselves:

<Demo name="train/run" />

All 240 correct. But it practised on these 240 pictures 300 times over. <mark>If it gets every practised question right, has it learned?</mark>

<Brief
  why="Larger models have more complex structures, but the same training loop."
  can="Train an image classifier, and evaluate it with a test set."
/>

## The training loop {#训练循环}

First, how it trains. You have seen every step before. After the last row, go back to the first:

| | formula | shape |
| --- | --- | --- |
| score | $O = XW^\top + b$ | `(n, 3)` |
| probability | $P = \text{softmax}(O)$ | `(n, 3)` |
| error | $E = P - Y$ | `(n, 3)` |
| gradient | $G = \frac{1}{n} E^\top X$ | `(3, 528)` |
| update | $W \leftarrow W - \text{lr}\, G$ | `(3, 528)` |

```python
W, b = np.zeros((3, 528)), np.zeros(3)
for step in range(300):
    P = softmax_rows(X @ W.T + b)
    loss = cross_entropy(P, Y)   # to watch
    E = P - Y
    W = W - lr * E.T @ X / n
    b = b - lr * E.mean(axis=0)
```

`X` was divided by 9 beforehand so that every cell lies between 0 and 1, for the same reason as [feature scaling](/en/05-4-scaling).

Before running it, check the loss at step 0. All weights are 0, so all scores are 0, each of the three $e^0$ is 1, and every answer gets:

$$p = \frac{1}{1 + 1 + 1} = \frac{1}{3}$$

Every picture has the same loss:

$$L = -\ln\frac{1}{3} = \ln 3$$

A calculator says 1.0986. <mark>If the first number printed isn't this one, don't train any further</mark>. Find the mistake first.

## Testing it on unseen pictures {#拿没见过的图考它}

To know whether it can do it, test it on what it hasn't practised. So set some pictures aside that it never sees during training, called the **test set**. The ones it practises on are the **training set**.

Now train two more models, one on just 6 pictures and one on 240. Guess first:

<Guess name="train/cram">

It gets all its training pictures right but only a bit over 40% of the unseen ones, hardly better than guessing.

</Guess>

You don't have to wait until training ends. After any step you can pause, test with the weights of that moment, and note the loss:

```python
for step in range(300):
    ...  # train: update W, b
    P = softmax_rows(X_test @ W.T + b)
    test_loss = cross_entropy(P, Y_test)
```

<mark>A test only computes the loss. It computes no gradient and changes no weight</mark>. The 150 pictures are always the same, so when the loss differs from test to test, it is because the weights have changed. Joined up, the losses give the curves below:

<Demo name="train/versus" />

With 6 pictures there are only 18 numbers to get right (3 probabilities each), but there are 1587 parameters. It doesn't need to understand what a banana is. Memorising the 6 is enough. This is called **overfitting**.

Why does the loss on unseen pictures go up? The loss doesn't count correct answers. It looks at [the probability given to the right answer](/en/02-7-cross-entropy#只看正确答案). Take one unseen banana and ask both models again after every stretch of training:

<Demo name="train/one" />

The model with 6 pictures got all 6 right long ago. When it trains on, its training loss still falls because [the weights grow and it becomes surer](/en/05-5-boundary#会一直变大吗). But it took this banana for an apple to begin with, and it becomes surer of that too. The probability of banana drops from 29% to 5%, and $-\ln p$ climbs from 1.24 to 3.08.

Of the 150, it always gets a bit over 40% right, and that hardly changes. <mark>The loss goes up because the wrong answers are given with more and more certainty</mark>.

So to see whether a model is learning or memorising, draw both losses together:

- Both fall together: it is learning.
- One approaches 0 while the other climbs: it is memorising.

<Hitomi>

The weights start at 0, and every step only adds or subtracts multiples of training pictures. So they are always a mix of training pictures, noise included.

</Hitomi>

The best remedy is more pictures. Each has different noise, which fades when they are added together, and <mark>what remains is the look they share</mark>.

## Draw one to test it {#画一张考考它}

<Demo name="train/draw" />

It has weak spots. Each answer has just one picture of weights, so a drawing that is off-centre, too big or turned may be misread. Nor can it say "I don't know": draw a fish, and it still picks one of the three.

A quick quiz:

<Demo name="train/quiz" />

## The road so far {#走过的路}

The whole of stage zero is in this circle. Tap a link to see where it came from:

<Demo name="train/loop" />

<Def>
<Term name="training set, test set">The training set is used to compute gradients and change parameters. The test set is only for checking and takes no part in training.</Term>
<Term name="overfitting">The loss is small on the training set but large on unseen data.</Term>
<Term name="generalization">Doing well on unseen data too.</Term>
</Def>

<Learned />

The model is trained, but I wrote the code. For the last time, it is your turn.
