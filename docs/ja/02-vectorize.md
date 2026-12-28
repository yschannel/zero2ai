---
title: 画像分類入門
description: banana の2つ目の秘密。何も見分けていません。答えごとに数を1つ計算して、いちばんよいものを選ぶだけです。
pageClass: az-chapter
aside: false
prev:
  text: "1.7 小さな道具を6つ書いてみる"
  link: /ja/01-7-practice
next:
  text: "2.1 ユークリッド距離"
  link: /ja/02-1-nearest
---

<Say text="しーっ……実は私、バナナがまったくわからないんです。" />

<p class="az-kicker">第2章</p>

# 画像分類入門

私の2つ目の秘密：<mark>何も見分けていません。答えごとに数を1つ計算して、いちばんよいものを選ぶだけです。</mark>

<Brief
  what-title="この章の内容"
  what="画像のピクセル値から各答えの確率を計算し、誤差を測ります。"
  why="分類でも、翻訳でも、会話でも、モデルが出すのは各候補の確率です。"
  can="ループなしで、複数の絵の点数、確率、損失を計算できます。"
/>

距離から損失まで、全8節：

<SubPages link="/02-vectorize" />
