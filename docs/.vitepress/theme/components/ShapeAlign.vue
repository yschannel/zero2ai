<script setup>
// 广播对齐图：两个 shape 从右往左对齐，自动算出能不能广播、结果是什么。
// 用法：<ShapeAlign :a="[3, 4]" :b="[3, 1]" label-a="a" label-b="mean(keepdims)" />
import { computed } from 'vue'
import { broadcastShapes } from '../../../../demos/broadcast/math.js'

const props = defineProps({
  a: { type: Array, required: true },
  b: { type: Array, required: true },
  labelA: { type: String, default: 'a' },
  labelB: { type: String, default: 'b' },
  title: { type: String, default: '' }
})

const r = computed(() => broadcastShapes(props.a, props.b))
const heading = computed(() => props.title || (r.value.ok ? '对上了' : '对不上'))
const note = computed(() => {
  if (!r.value.ok) {
    const c = r.value.columns.find((x) => x.status === 'clash')
    return `有一维是 ${c.a} 对 ${c.b}，既不相等，也没有一个是 1。`
  }
  return r.value.columns.some((x) => x.status === 'stretch')
    ? '长度为 1 或缺的维度会被拉伸，结果如下。'
    : '每一维都相等，结果和原来一样。'
})
</script>

<template>
  <div class="az-align" :class="r.ok ? 'is-ok' : 'is-bad'">
    <p class="az-align-title">{{ heading }}</p>
    <div class="az-align-grid" :style="{ gridTemplateColumns: `auto repeat(${r.columns.length}, 40px)` }">
      <span class="az-align-label">{{ labelA }}</span>
      <span v-for="(c, i) in r.columns" :key="'a' + i" class="az-align-cell" :class="[c.a == null ? 'is-pad' : '', c.status === 'clash' ? 'is-clash' : '']">{{ c.a ?? '补1' }}</span>
      <span class="az-align-label">{{ labelB }}</span>
      <span v-for="(c, i) in r.columns" :key="'b' + i" class="az-align-cell" :class="[c.b == null ? 'is-pad' : '', c.status === 'clash' ? 'is-clash' : '', c.status === 'stretch' && c.b === 1 ? 'is-stretch' : '']">{{ c.b ?? '补1' }}</span>
      <template v-if="r.ok">
        <span class="az-align-label">结果</span>
        <span v-for="(c, i) in r.columns" :key="'r' + i" class="az-align-cell is-answer">{{ c.out }}</span>
      </template>
    </div>
    <p class="az-align-note">{{ note }}</p>
  </div>
</template>
