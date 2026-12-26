---
title: 动手写梯度
description: 三个函数：笨办法、公式，和当裁判的相对误差。
pageClass: az-chapter
aside: false
goals:
  - "不看前面的代码，写出 numerical_grad 和交叉熵的梯度"
  - "用相对误差检查自己写的梯度"
prev:
  text: 3.6 梯度检验
  link: /03-6-check
next:
  text: 第 4 章 最大似然
  link: /04-mle
---

<p class="az-kicker">3.7</p>

# 动手写梯度

三个函数，写完就是一套能检查自己的梯度工具。动手之前，还是先想：<mark>每一步算完，shape 是什么？</mark>

第一个函数有点特别，它的参数 `f` 也是一个函数。在里面写 `f(w)`，就是请它算一次损失。

<Demo name="practice/gradient" />

第一次运行要等一会儿，得先把 Python 请到你的浏览器里（十几 MB，用流量的话留意一下）。

<Kagami>

我在这里错得最多的是括号。`X.shape(0)` 该是 `X.shape[0]`，`(...).sum` 忘了后面的 `()`。记法是：属性不用括号，做事用圆括号，取数用方括号。

</Kagami>

三个都过了，可以这样把它们接起来，检查自己推的公式：

```python
def loss_of(w):                      # w 是拉平的 W，(1584,)
    P = softmax_rows(X @ w.reshape(3, 528).T + b)
    return cross_entropy(P, Y)

P = softmax_rows(X @ W.T + b)
mine = weight_grad(P, Y, X).reshape(-1)
slow = numerical_grad(loss_of, W.reshape(-1))
rel_error(mine, slow)                # 应该小于 1e-7
```

<Learned />

第 3 章到这里就讲完了。不过有件事一直没说：第 2 章挑损失的时候，“取对数、加负号”是凑出来的，正好满足三个要求。真的只是凑巧吗？
