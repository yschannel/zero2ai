---
title: Gradients
description: How to make the loss smaller? Ask what each parameter does, then combine the answers into one direction.
pageClass: az-chapter
aside: false
goals:
  - "Say what problem the gradient solves, and how it comes from partial derivatives"
  - "Say what decides a directional derivative, and use it to explain why the loss grows fastest along the gradient"
  - "Explain why the loss falls along −∇L, and why the learning rate can't be too large"
prev:
  text: Chapter 3 Gradients
  link: /en/03-gradient
next:
  text: 3.2 Numerical gradients
  link: /en/03-2-numeric
---

<p class="az-kicker">3.1</p>

# Gradients

The model guessed wrong and the loss is large. How do we bring it down?

The pictures and the answers can't change. Only the parameters can. Start with a single parameter $w$. You can't see the whole curve. All you can do is nudge $w$ and watch $L$:

<Demo name="gradient/nudge" />

<Brief
  why="Training makes the loss smaller. The gradient tells which way to adjust each parameter, and how strongly it matters."
  can="Write the gradient from partial derivatives, explain its direction, and update the parameters with a learning rate."
/>

<Hitomi chat>

There will be formulas from here on. Don't worry: each one appears only because a question needs it.

</Hitomi>

## From partial derivatives to the gradient {#从偏导数到梯度}

To find the direction, we need to know how $w$ affects $L$. When $w$ moves a little, how much does $L$ move with it? The ratio of the two is the **slope**. <mark>If the slope is negative, $w$ should go up; if it is positive, $w$ should go down</mark>.

With two parameters the curve becomes a valley. So move only one at a time, keep the other still, and measure each effect separately. A slope measured this way is called a **partial derivative**:

<Demo name="gradient/legs">

- $\dfrac{\partial L}{\partial w_0}$ only w₀ moves
- $\dfrac{\partial L}{\partial w_1}$ only w₁ moves

---

- $\nabla L$ gradient
- $= \Big($
- $\dfrac{\partial L}{\partial w_0}$ right
- $,$
- $\dfrac{\partial L}{\partial w_1}$ up
- $\Big)$

</Demo>

A partial derivative looks after one parameter. Pack them into a vector and you have the **gradient**, written $\nabla L$.

Our model has 1587 parameters. Write $\theta$ for all of them. The brackets get longer, the meaning stays the same:

$$\nabla L(\theta) = \left(\frac{\partial L}{\partial \theta_1}, \frac{\partial L}{\partial \theta_2}, \dots, \frac{\partial L}{\partial \theta_d}\right)$$

So far we have measured only two directions: moving $w_0$ alone, and moving $w_1$ alone. What if both move together?

## Directional derivatives {#方向导数}

When both parameters move, the ball can go in any direction. Take a small step in one direction. How fast does $L$ change in total?

Cut the valley open along that direction and you get a curve again. The slope underfoot is the answer. It is called the **directional derivative**. Turn around and find the steepest direction:

<Demo name="gradient/heading" />

So partial derivatives are a special case, with the direction exactly along $w_0$ or $w_1$.

We found that one by trial. Can the steepest direction be computed directly?

## The direction of fastest growth {#增长最快的方向}

First, what decides a directional derivative? Describe the direction with an arrow $u$ of length 1, and split it into $u_0$ to the right and $u_1$ upwards. The partial derivatives have already measured the effect of each part. Add them up and you have the total rate of change:

<Demo name="gradient/rose">

- $D_u L$ dir. derivative
- $=$
- $\dfrac{\partial L}{\partial w_0} u_0$ right part
- $+$
- $\dfrac{\partial L}{\partial w_1} u_1$ up part

---

- $=$
- $\nabla L \cdot u$ gradient dot direction

---

- $=$
- $\lVert \nabla L \rVert$ its length
- $\cos\varphi$ angle between ∇L and u

</Demo>

Written as a dot product, the gradient appears by itself. Open it further: as long as we stand still, the length of the gradient is fixed, and only the angle $\varphi$ can change:

| $u$ and $\nabla L$ | $\cos\varphi$ | directional derivative |
| --- | --- | --- |
| same direction | 1 | largest, $\lVert \nabla L \rVert$ |
| perpendicular | 0 | 0, neither up nor down |
| opposite | −1 | smallest, $-\lVert \nabla L \rVert$ |

So <mark>the gradient points in the direction of fastest growth, and its length is the rate of growth in that direction</mark>. Go the opposite way and the loss falls fastest.

Keep choosing the direction that goes neither up nor down, and your path is a **contour line**: the loss is the same everywhere on it. The gradient is always perpendicular to it.

<Hitomi>

There are infinitely many directions, yet all their directional derivatives are projections of one single arrow.

</Hitomi>

## The shape of the gradient {#梯度的-shape}

One partial derivative per parameter, so the gradient has the same shape as the parameters: $\frac{\partial L}{\partial W}$ is `(3, 528)`, and $\frac{\partial L}{\partial b}$ is `(3,)`.

With `W` all 0, $\frac{\partial L}{\partial W}$ looks like this. Each cell is one partial derivative:

<Demo name="gradient/map" />

In every row, 234 cells always stay 0. All three pictures are dark there, so however those weights change, the scores don't.

## Learning rate {#学习率}

We have a direction. How far do we go? The gradient measures only the slope underfoot and says nothing about the size of the step. So a person picks a number and multiplies the gradient by it. That is the **learning rate** lr:

$$\Delta\theta = -\,\text{lr}\,\nabla L$$

Try it. How large should it be?

<Demo name="gradient/stride" />

Too small and little happens; too large and you shoot past the bottom. How can we be sure to go down?

First, how far did we go? The step is $-\,\text{lr}\,\nabla L$, which is an arrow too: the gradient turned around and scaled by lr. The length of the arrow is the distance travelled. Call it $d$:

$$d = \lVert -\,\text{lr}\,\nabla L \rVert = \text{lr}\,\lVert \nabla L \rVert$$

Next, the slope underfoot. Walking against the gradient, it is $-\lVert \nabla L \rVert$. Slope times distance, plus an error, is exactly the change in the loss:

<Demo name="gradient/near">

- $\Delta L$ change in loss
- $=$
- $-\lVert \nabla L \rVert$ slope here
- $\cdot$
- $d$ distance
- $+$
- $o(d)$ error

---

- $=$
- $-\,\text{lr}\,\lVert \nabla L \rVert^2$ slope × distance
- $+$
- $o(d)$ error

</Demo>

Where does the error come from? The slope is the one underfoot, and it changes as you walk. $o(d)$ is an **infinitesimal of higher order** than $d$: as the step goes to 0, the error divided by $d$ goes to 0 too. It vanishes faster than the step does.

<Issui>

If the learning rate is large enough, wouldn't one step make the loss negative?

</Issui>

No. Only the "slope × distance" term comes out negative. With a big step the error is big too, and once you add it, the loss is still positive.

When the step is small enough, the error can be ignored, and the term that remains is always negative. So <mark>as long as the gradient is not 0 and the step is small enough, the loss is sure to fall</mark>.

## Gradient descent {#梯度下降}

After one step, the slope underfoot has changed. So compute the gradient again, take another step, and keep repeating. This is **gradient descent**:

<Demo name="gradient/descent">

- $\theta_{\text{new}}$ where you land
- $=$
- $\theta$ where you are
- $-$ turn around
- $\text{lr}$ how much of it
- $\nabla L$ uphill arrow

</Demo>

In code, two lines:

```python
W = W - lr * grad_W
b = b - lr * grad_b
```

When $\nabla L = 0$, it stops moving. But that isn't necessarily the lowest point. It may be a local minimum or a saddle point.

## On the banana model {#用在香蕉上}

With 1587 parameters, the step is the same. Starting from `W = 0`, `b = 0`, the length of the gradient is 25.0 (to one decimal place). The smaller the step, the better the prediction:

| lr | predicted drop | real drop |
| --- | --- | --- |
| 0.001 | 0.626 | 0.509 |
| 0.0001 | 0.0626 | 0.0615 |

Carry on with 0.001:

<Demo name="gradient/grow" />

A quick quiz:

<Demo name="gradient/quiz" />

<Def>
<Term name="Gradient">

For differentiable $L: \mathbb{R}^d \to \mathbb{R}$, $\nabla L(\theta) = \left(\frac{\partial L}{\partial \theta_1}, \dots, \frac{\partial L}{\partial \theta_d}\right)$. When it is not 0, it points in the direction in which $L$ grows fastest, and its length is the largest directional derivative.

</Term>
<Term name="Directional derivative">

The rate of change along a unit vector $u$: $D_u L(\theta) = \lim_{h \to 0} \frac{L(\theta + hu) - L(\theta)}{h}$. If $L$ is differentiable, it equals $\nabla L(\theta) \cdot u$.

</Term>
<Term name="First-order approximation">

If $L$ is differentiable, moving from $\theta$ to $\theta + \Delta$ changes the loss by $\Delta L = \nabla L \cdot \Delta + o(\lVert \Delta \rVert)$. Dropping the last, higher-order term gives the first-order approximation.

</Term>
<Term name="Gradient descent">

$\theta \leftarrow \theta - \text{lr} \cdot \nabla L(\theta)$. lr is the learning rate. A person sets it, and quantities like this are called hyperparameters.

</Term>
</Def>

<Learned />

$\nabla L$ now has a definition, but no way to compute it yet. The most direct way is to follow the definition of the derivative and measure one parameter at a time.
