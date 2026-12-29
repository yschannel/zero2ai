---
title: 勾配
description: banana の3つ目の秘密：学習とは、負の勾配に沿ってパラメータを更新することです。
pageClass: az-chapter
aside: false
prev:
  text: 2.8 softmax と交差エントロピーを書いてみる
  link: /ja/02-8-practice
next:
  text: 3.1 勾配
  link: /ja/03-1-gradient
---

<Say who="hitomi" name="Hitomi" text="私は Hitomi、数学が好きです。banana は寝たので、ここからは私が話します。" />

<p class="az-kicker">第3章</p>

# 勾配

banana の3つ目の秘密：<mark>学習とは、負の勾配に沿ってパラメータを更新することです。</mark>

<Brief
  what-title="この章の内容"
  what="勾配の定義、3つの回帰モデルの勾配、そしてその検証です。"
  why="モデルは勾配で学習します。大規模言語モデルも例外ではありません。"
  can="線形回帰、ロジスティック回帰、softmax 回帰の勾配を導き、NumPy で実装して検証できます。"
/>

定義から実装まで、全7節：

<SubPages link="/03-gradient" />
