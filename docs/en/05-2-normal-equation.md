---
title: The normal equation
description: "At the bottom of the bowl the slope is 0. Solve one equation and you are there."
pageClass: az-chapter
aside: false
goals:
  - "Derive the normal equation step by step from \"the gradient is 0\""
  - "Explain it as a projection: at the best w, the error is perpendicular to every column of X"
  - "Prove that the normal equation always has a solution, and say when there is more than one"
  - "Say why to use solve and not inv"
prev:
  text: 5.1 Bias
  link: /en/05-1-bias
next:
  text: 5.3 Gradient descent
  link: /en/05-3-descent
---

<p class="az-kicker">5.2</p>

# The normal equation

Every pair of $w$ and $b$ has a loss, and together they form a bowl. The best pair is at the bottom. Put the ball there:

<Demo name="normal/seek" />

What is special about the bottom of the bowl?

<Brief
  why="The best parameters of linear regression can be solved for directly. For most models they can't."
  can="Derive the normal equation, solve it for the best parameters, and explain when the solution isn't unique."
/>

## The gradient is 0 {#梯度等于-0}

The bottom of the bowl is flat: the slope is 0 in every direction, so the gradient is 0.

Start with the simplest case, $(w-3)^2$. Its derivative is $2(w-3)$. Set it to 0 and you get $w = 3$, the bottom in one step.

Linear regression works the same way. $b$ is already hidden inside $w$, and the gradient is [the one derived in 3.3](/en/03-3-linear#转置从哪来). Set it to 0:

$$\frac{2}{n}X^\top(Xw - y) = 0$$

Multiply both sides by $\frac{n}{2}$:

$$X^\top(Xw - y) = 0$$

Expand the bracket:

$$X^\top X w - X^\top y = 0$$

Move a term across:

<Demo name="normal/build">

- $X^\top X$ a square matrix
- $w$ wanted
- $=$
- $X^\top y$ a row of numbers

</Demo>

$X^\top X$ and $X^\top y$ can be computed directly. The only unknown is $w$. This is called the **normal equation**.

## Once by hand {#手算一遍}

Write out the numbers of the 4 orders and you have two linear equations in two unknowns:

<Demo name="normal/cross">

- $46w + 12b = 208$ flat along w
- $\quad$
- $12w + 4b = 60$ flat along b

</Demo>

Each equation is a line, and on it the slope in that direction is 0. <mark>Where the two lines cross, both directions are flat. That is the bottom of the bowl</mark>.

Multiply the second equation by 3:

$$36w + 12b = 180$$

Subtract this from the first one, and $b$ is gone:

$$10w = 28$$

$$w = 2.8$$

Back into $12w + 4b = 60$, with 12 × 2.8 = 33.6:

$$4b = 60 - 33.6 = 26.4$$

$$b = 6.6$$

## Equations with no solution {#无解的方程组}

$w = 2.8$, $b = 6.6$ is the best pair, yet it gets none of the four orders exactly right: it predicts 9.4 for the first, which cost 9. Why not solve $Xw = y$ directly and get every order right?

Try it on 3 smaller orders. 1 jin for 4 yuan, 1 jin for 12 yuan, 4 jin for 14 yuan. As equations:

$$\begin{aligned} w + b &= 4 \\ w + b &= 12 \\ 4w + b &= 14 \end{aligned}$$

The second minus the first gives $0 = 8$: no solution. <mark>With more orders than parameters, the equations usually contradict one another</mark>. So we step back and look for the closest we can get.

## Projection {#投影}

Where is the closest? Split $X$ into columns. Each column has 3 numbers, so it is a vector in space. Call them $a_1$ (the jin) and $a_2$ (all 1s):

$$X = \begin{bmatrix}1 & 1\\ 1 & 1\\ 4 & 1\end{bmatrix}, \quad y = \begin{bmatrix}4\\ 12\\ 14\end{bmatrix}$$

A matrix times a vector means <mark>take some amount of each column, then add them up</mark>. Write the predicted price $Xw$ as $\hat y$:

<Demo name="normal/plane">

- $\hat y$ predicted
- $=$
- $w\,a_1$ the jin column
- $+$
- $b\,a_2$ the column of 1s

</Demo>

$\hat y$ can only land in the plane spanned by $a_1$ and $a_2$. $y$ lies outside that plane, and that is why there is no solution.

The closest point is the foot of the perpendicular. Let $\hat y$ be that foot and $z$ any other point of the plane. $z - \hat y$ lies in the plane and $\hat y - y$ is perpendicular to it, so by Pythagoras:

$$\lVert z - y \rVert^2 = \lVert z - \hat y \rVert^2 + \lVert \hat y - y \rVert^2$$

The first term on the right is greater than 0, so $z$ is further away. This foot is called the **projection** of $y$.

Perpendicular to the plane means perpendicular to both columns, so both dot products are 0:

$$a_1^\top (Xw - y) = 0$$

$$a_2^\top (Xw - y) = 0$$

Stack $a_1^\top$ and $a_2^\top$, and they are exactly the two rows of $X^\top$:

$$X^\top (Xw - y) = 0$$

The same equation we got by differentiating. <mark>The gradient being 0 means the error is perpendicular to every column</mark>.

## How many solutions {#解的个数}

$Xw = y$ has no solution. What about the normal equation? The foot lies in the plane, so there is always some way to reach it. <mark>The normal equation always has a solution</mark>.

Is there only one way, though? Compare two choices of $X$: on the left, jin and 1. On the right the same weight written twice, one column in jin and one in kg:

<Demo name="normal/twins" />

Check by elimination. Write $X^\top X$ and $X^\top y$ side by side with a bar between them. On the left, subtract $\frac{1}{3}$ of the first row from the second:

$$\left[\begin{array}{cc|c}18 & 6 & 72\\ 6 & 3 & 30\end{array}\right] \to \left[\begin{array}{cc|c}18 & 6 & 72\\ 0 & 1 & 6\end{array}\right]$$

$b = 6$, and substituting back gives $w = 2$. That is the only solution. On the right, subtract $\frac{1}{2}$ of the first row from the second:

$$\left[\begin{array}{cc|c}18 & 9 & 72\\ 9 & 4.5 & 36\end{array}\right] \to \left[\begin{array}{cc|c}18 & 9 & 72\\ 0 & 0 & 0\end{array}\right]$$

The second row has become $0 = 0$, which says nothing. The number of useful equations left after elimination is called the **rank**. Here the rank is 1 and there are 2 unknowns, so $w_2$ can be anything. Let $w_2 = t$:

$$\begin{bmatrix}w_1\\ w_2\end{bmatrix} = \begin{bmatrix}4\\ 0\end{bmatrix} + t\begin{bmatrix}-1/2\\ 1\end{bmatrix}$$

The first part is one answer. The second part is <mark>walking without getting anywhere</mark>: half a unit less of jin, one more of kg, and you are back where you were. So there are infinitely many answers, and they all predict the same prices.

::: details More: why elimination can tell how many solutions there are

**Elimination doesn't change the solutions.** Add $k$ times one row to another and the old solutions still hold. Subtract it again and the original equations are back. So the solutions before and after are the same.

Eliminate until every row starts with more 0s than the row above it. Then look at what is left:

- Some row is all 0 on the left but not on the right. Whatever the unknowns are, the left side is 0 and can't match, so there is **no solution**.
- No such row. There are $d$ unknowns and $r$ rows that aren't all 0. The first non-zero number in each row settles one unknown, and the other $d - r$ can be anything. Work up from the last row: each row has just one unknown left, its coefficient isn't 0, and dividing gives a number, exactly one. So **there is always a solution**: exactly one when $r = d$, infinitely many when $r < d$.

:::

## Linear dependence {#线性相关}

Do we have to compute $X^\top X$ and eliminate every time? No. The columns of $X$ are enough.

Subtract any two answers and call the difference $v$. Both sides equal $X^\top y$, so the difference gives 0:

$$X^\top X v = 0$$

Conversely, an answer plus such a $v$ is still an answer. So whether the answer is unique depends on whether this equation has any solution besides $v = 0$.

Its solutions are exactly those of $Xv = 0$. Here is the proof, one direction at a time.

If $Xv = 0$, multiply on the left by $X^\top$ and it is still 0:

$$X^\top X v = X^\top 0 = 0$$

Conversely, if $X^\top X v = 0$, multiply on the left by $v^\top$:

$$v^\top X^\top X v = 0$$

$v^\top X^\top$ is $(Xv)^\top$, so:

$$(Xv)^\top (Xv) = 0$$

A vector dotted with itself is its length squared:

$$\lVert Xv \rVert^2 = 0$$

The length is 0, so $Xv = 0$. Done.

When $Xv = 0$ has a solution that isn't all 0, some column can be built from the others. This is called **linear dependence**. So <mark>the answer is unique only when the columns of $X$ are linearly independent</mark>, and then $X^\top X$ is invertible. Three common ways to break it:

- The same thing written twice, or one column that is the sum of others.
- Fewer samples than features: $Xv = 0$ has too few equations to pin $v$ down.
- A feature that is the same for every sample, repeating the column of 1s.

<Issui>

Asked when it isn't invertible, I answered "when X is all 0". That is only the most extreme case. The real condition: some column is a linear combination of the others.

</Issui>

## In code {#写成代码}

Back to the 8 orders of the last section, handed to NumPy, which also solves by elimination:

```python
A = Xb.T @ Xb              # (d, d)
c = Xb.T @ y               # (d,)
w = np.linalg.solve(A, c)  # [2.99, 6.06]
```

These are the two numbers from "Best fit". The size of `A` depends only on the number of features, not on the number of orders.

Textbooks write $w = (X^\top X)^{-1}X^\top y$, which copied literally is `np.linalg.inv(A) @ c`. Inverting first and multiplying afterwards is a detour: slower, with more error piling up. I measured it once on the 8 orders: the first column is the jin, the second is the jin plus one ten-millionth of the km, so the two are almost the same. Then I put the solution back into $Aw$ to see how far it is from $c$:

| written as | largest gap from c |
| --- | --- |
| `np.linalg.solve(A, c)` | 0.00000016 |
| `np.linalg.inv(A) @ c` | 30.7 |

When columns are linearly dependent, `solve` doesn't always raise an error. With jin and kg it does. With jin and pounds (times 1.1023), rounding means elimination doesn't end in an exact 0, so it hands you some numbers as usual and nothing looks wrong. So check the rank first:

```python
X2 = np.column_stack([jin, jin * 1.1023])
np.linalg.matrix_rank(X2)  # 1, not 2
```

Why don't other models do this? After differentiating a square, $w$ appears only to the first power, and that is what makes such a system possible. [The gradient of logistic regression](/en/03-4-logistic#传到权重) is $\frac{1}{n}X^\top(\sigma(Xw) - y)$, with $w$ locked inside $\sigma$, where it can't be taken out. <mark>Neural networks even more so. There, you can only go step by step</mark>.

<Hitomi>

The best $w$ takes away everything the columns can explain. The error that remains is perpendicular to every one of them.

</Hitomi>

A quick quiz:

<Demo name="normal/quiz" />

<Def>
<Term name="normal equation">

$X^\top X\,w = X^\top y$. When the columns of $X$ are linearly independent, $X^\top X$ is invertible and the solution is unique.

</Term>
<Term name="projection">The point of the plane closest to y. The line joining it to y is perpendicular to the plane.</Term>
<Term name="linearly independent">No column can be obtained by scaling the others and adding them up. In other words, Xv = 0 has only the solution v = 0. The opposite is linearly dependent.</Term>
<Term name="rank">The largest number of linearly independent columns, which is also the number of non-zero rows left after elimination.</Term>
<Term name="np.linalg.solve(A, c)">Solves A @ w = c. A must be an invertible square matrix.</Term>
</Def>

<Learned />

With tens of thousands of features, `A` is tens of thousands by tens of thousands, and solving gets heavy. Besides, most models have no such equation at all. We still have to walk step by step. But how big should a step be?
