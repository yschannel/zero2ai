<script setup>
// 薄壳：按名字把 demos/<name>/view.js 挂到页面上。
// 一个目录里有好几个 demo 时写成 目录/名字，比如 indexing/find，对应 view.js 导出的 mounts.find。
// demo 本身不依赖 Vue，以后换框架也能原样搬走。
import { onBeforeUnmount, onMounted, ref } from 'vue'

import { setLang } from '../../../../demos/i18n/index.js'
import { useLang } from '../i18n.js'

const props = defineProps({
  name: { type: String, required: true },
  caption: { type: String, default: '' }
})

const { lang, tr } = useLang()
// 互动图的译文用到才下载，中文读者不用下
const dicts = import.meta.glob('../../../../demos/i18n/*.json', { import: 'default' })
const views = import.meta.glob('../../../../demos/*/view.js')
const el = ref(null)
const failed = ref(false)
let cleanup = null

onMounted(async () => {
  const [dir, part] = props.name.split('/')
  const load = views[`../../../../demos/${dir}/view.js`]
  if (!load) { failed.value = true; return }
  const [mod, dict] = await Promise.all([load(), dicts[`../../../../demos/i18n/${lang.value}.json`]?.()])
  const mount = part ? mod.mounts?.[part] : mod.mount
  if (!mount) { failed.value = true; return }
  if (!el.value) return
  setLang(lang.value, dict)
  cleanup = mount(el.value)
})
onBeforeUnmount(() => { if (typeof cleanup === 'function') cleanup() })
</script>

<template>
  <figure class="az-figure">
    <div ref="el" class="az-demo-root">
      <p v-if="failed" class="az-demo-missing">{{ tr`找不到 demo：${name}` }}</p>
    </div>
    <figcaption v-if="caption">{{ caption }}</figcaption>
  </figure>
</template>
