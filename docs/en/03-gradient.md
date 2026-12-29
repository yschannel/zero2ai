---
title: Gradients
description: "banana's third secret: learning means updating the parameters along the negative gradient."
pageClass: az-chapter
aside: false
prev:
  text: 2.8 Write softmax and cross-entropy yourself
  link: /en/02-8-practice
next:
  text: 3.1 Gradients
  link: /en/03-1-gradient
---

<Say who="hitomi" name="Hitomi" text="I'm Hitomi, and I like mathematics. banana is asleep, so I'll take over from here." />

<p class="az-kicker">Chapter 3</p>

# Gradients

banana's third secret: <mark>learning means updating the parameters along the negative gradient.</mark>

<Brief
  what-title="What this chapter covers"
  what="The definition of the gradient, the gradients of three regression models, and how to verify them."
  why="Models learn through gradients, and large language models are no exception."
  can="Derive the gradients of linear, logistic and softmax regression, implement them in NumPy, and verify them."
/>

From definition to implementation, seven sections:

<SubPages link="/03-gradient" />
