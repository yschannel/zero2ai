<script setup>
import { SHAPE } from './guess.js'
</script>

<template>
  <g class="hm-peel"><path v-for="(d, name) in SHAPE" :key="name" :class="`is-${name}`" :d="d" /></g>
</template>
