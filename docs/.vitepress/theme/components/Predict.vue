<script setup>
// 预测卡：先选一个答案才能运行，运行后显示插槽里的内容。
// 用法：
// <Predict :options="['能', '会报错']" answer="会报错">
//   运行后要显示的内容（可以写 Markdown）
// </Predict>
import { computed, ref } from 'vue'

const props = defineProps({
  options: { type: Array, required: true },
  answer: { type: String, required: true },
  ask: { type: String, default: '你猜：' },
  right: { type: String, default: '猜对了。' },
  wrong: { type: String, default: '没猜中，这正是要停下来想的地方。' }
})

const guess = ref(null)
const revealed = ref(false)
const isRight = computed(() => guess.value === props.answer)

function stateOf(o) {
  if (!revealed.value) return guess.value === o ? 'picked' : ''
  if (o === props.answer) return 'ok'
  return guess.value === o ? 'bad' : ''
}
function run() {
  if (revealed.value) { guess.value = null; revealed.value = false }
  else if (guess.value) revealed.value = true
}
</script>

<template>
  <div class="az-predict">
    <p class="az-demo-ask">{{ ask }}</p>
    <div class="az-opts">
      <button
        v-for="o in options" :key="o" type="button" class="az-opt"
        :data-state="stateOf(o)" :disabled="revealed" @click="guess = o"
      >{{ o }}</button>
      <button type="button" class="az-run" :data-state="revealed ? 'again' : (guess ? 'ready' : '')" :disabled="!guess && !revealed" @click="run">
        {{ revealed ? '再猜一次' : (guess ? '锁定预测，运行' : '先选一个答案') }}
      </button>
    </div>
    <div v-if="revealed" class="az-predict-result" aria-live="polite">
      <p class="az-verdict" :data-state="isRight ? 'ok' : 'bad'">{{ isRight ? right : wrong }}</p>
      <slot />
    </div>
  </div>
</template>
