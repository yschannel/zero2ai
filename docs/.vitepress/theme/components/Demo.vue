<script setup>
// 薄壳：按名字把 demos/<name>/view.js 挂到页面上。
// demo 本身不依赖 Vue，以后换框架也能原样搬走。
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  name: { type: String, required: true },
  caption: { type: String, default: '' }
})

const views = import.meta.glob('../../../../demos/*/view.js')
const el = ref(null)
const failed = ref(false)
let cleanup = null

onMounted(async () => {
  const load = views[`../../../../demos/${props.name}/view.js`]
  if (!load) { failed.value = true; return }
  const mod = await load()
  cleanup = mod.mount(el.value)
})
onBeforeUnmount(() => { if (typeof cleanup === 'function') cleanup() })
</script>

<template>
  <figure class="az-figure">
    <div ref="el" class="az-demo-root">
      <p v-if="failed" class="az-demo-missing">找不到 demo：{{ name }}</p>
    </div>
    <figcaption v-if="caption">{{ caption }}</figcaption>
  </figure>
</template>
