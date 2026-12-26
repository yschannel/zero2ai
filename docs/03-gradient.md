---
title: 梯度
description: banana 的第三个秘密：沿着损失下降最快的方向，一步一步更新参数。
pageClass: az-chapter
aside: false
prev:
  text: 2.8 动手写 softmax 和交叉熵
  link: /02-8-practice
next:
  text: 3.1 梯度
  link: /03-1-gradient
---

<Say who="hitomi" name="Hitomi" text="我是 Hitomi，数学专攻。banana 会告诉你怎么做，我让你看见为什么。" />

<p class="az-kicker">第 3 章</p>

# 梯度

banana 的第三个秘密：<mark>学习，就是沿着损失下降最快的方向，一步一步更新参数。</mark>

<Brief
  what-title="这一章讲什么"
  what="梯度是什么，怎么用差分量出来，怎么用链式法则推出公式，最后怎么检验公式对不对。"
  why="上千亿个参数的模型，也是靠梯度训练出来的。换了模型，变的只是梯度怎么算。"
  can="自己推出交叉熵的梯度，写成一行 NumPy，再用数值梯度检验它。"
/>

每一节，都是在解决上一节留下的麻烦：

<SubPages link="/03-gradient" />
