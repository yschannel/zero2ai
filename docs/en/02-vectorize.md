---
title: Getting started with image classification
description: "banana's second secret: it recognizes nothing. It computes a number for every answer and picks the best one."
pageClass: az-chapter
aside: false
prev:
  text: "1.7 Write six little tools yourself"
  link: /en/01-7-practice
next:
  text: "2.1 Euclidean distance"
  link: /en/02-1-nearest
---

<Say text="Psst... the truth is, I can't recognize a banana at all." />

<p class="az-kicker">Chapter 2</p>

# Getting started with image classification

My second secret: <mark>I recognize nothing. I just compute a number for every answer and pick the best one.</mark>

<Brief
  what-title="What this chapter covers"
  what="Starting from the numbers in one picture, we work step by step to “I am 90% sure this is a banana”."
  why="Recognizing pictures, translating, chatting: the last step of the model is always this. Score every answer, turn the scores into probabilities, then pick from them."
  can="Write all three steps yourself, without a single loop: scoring, turning scores into probabilities, and checking how good the guess was."
/>

Each section solves the trouble left by the one before it:

<SubPages link="/02-vectorize" />
