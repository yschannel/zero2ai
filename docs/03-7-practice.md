---
title: 动手写梯度
description: 五个函数：逐个量、三条公式，和核对用的相对误差。
pageClass: az-chapter
aside: false
goals:
  - "不看前面的代码，写出 numerical_grad 和三种回归的梯度"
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

五个函数：一个逐个量，三个用公式，一个用来核对。动手之前先想：<mark>每一步算完，shape 是什么？</mark>

第一个函数有点特别，它的参数 `f` 也是一个函数。在里面写 `f(w)`，就是请它算一次损失。

<Demo name="practice/gradient" />

第一次运行要等一会儿，得先把 Python 请到你的浏览器里（十几 MB，用流量的话留意一下）。

<Issui>

我在这里错得最多的是括号。`X.shape(0)` 该是 `X.shape[0]`，`(...).sum` 忘了后面的 `()`。记法是：属性不用括号，做事用圆括号，取数用方括号。

</Issui>

## 核对自己的公式

五个都过了，就可以拿逐个量的去核对公式：

```python
def loss(w):                     # X、y 定死，只剩 w
    return ((X @ w - y) ** 2).mean()

mine = mse_grad(w, X, y)
slow = numerical_grad(loss, w)
rel_error(mine, slow)            # 应该小于 1e-7
```

换成逻辑回归，只要把损失和梯度一起换掉。

<Learned />

第 3 章到这里就讲完了。不过有件事一直没说：线性回归用平方，分类用交叉熵。交叉熵是为了约掉 σ′ 才选的，真的只是凑巧吗？
