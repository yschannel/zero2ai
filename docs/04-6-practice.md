---
title: 动手写似然
description: 四个函数，把这一章写成代码。
pageClass: az-chapter
aside: false
goals:
  - "自己写出对数似然，并用它找出最好的参数"
  - "写出逻辑回归的负对数似然，并防住 0 和 1"
prev:
  text: 4.5 先验
  link: /04-5-prior
next:
  text: 第 5 章 从零训练
  link: /05-regression
---

<p class="az-kicker">4.6</p>

# 动手写似然

四个函数，每个都只有几行。第一个写好以后，它还得能一次给很多个 $p$ 打分，想想看，要不要为此多写什么？

<Demo name="practice/likelihood" />

第一次运行要等一会儿，得先把 Python 请到你的浏览器里（十几 MB，用流量的话留意一下）。

<Kagami>

最后一个我第一次写时，后半截的 `log(1 - p)` 写成了 `log(p)`，上限也只夹到 1，没有夹到 `1 - eps`。`y` 全是 1 的测试查不出这两个错，得有 `y` 是 0 的样本才行。

</Kagami>

<Learned />

到这里，零件都齐了：打分、概率、损失、梯度，还知道了损失从哪来。最后一章，把它们拼起来，从零开始，训练一个真的会认香蕉的模型。
