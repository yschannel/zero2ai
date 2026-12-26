---
title: 梯度
description: banana 的第三个秘密：它不知道答案在哪，只知道脚下哪边是下坡。
pageClass: az-chapter
aside: false
prev:
  text: 2.8 动手写 softmax 和交叉熵
  link: /02-8-practice
next:
  text: 3.1 梯度
  link: /03-1-gradient
---

<Say text="我从来不知道正确的参数是多少，我只会问：往哪边挪一点，会好一点？" />

<p class="az-kicker">第 3 章</p>

# 梯度

我的第三个秘密：<mark>学习，就是闭着眼睛下山。脚下哪边低，就往哪边挪一小步。</mark>

<Brief
  what-title="这一章讲什么"
  what="怎么知道每个参数该调大还是调小：先用笨办法一个一个试，再推出一条公式，一次全算完。"
  why="会聊天的 AI 有上千亿个参数，也是这样一步一步调出来的。训练里最费力气的那一步，算的就是梯度。"
  can="自己推出交叉熵的梯度，写成一行 NumPy，再用笨办法验算它有没有错。"
/>

每一节，都是在解决上一节留下的麻烦：

<SubPages link="/03-gradient" />
