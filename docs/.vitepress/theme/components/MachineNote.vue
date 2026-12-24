<script setup>
// 英语、日语页面顶上的一条说明：这一页是机器翻译的，原文在这里。
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { useLang } from '../i18n.js'
import { originalOf } from '../locales.js'

const { page } = useData()
const { lang, tr } = useLang()
const original = computed(() => `/${originalOf(page.value.relativePath).replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')}`)
</script>

<template>
  <p v-if="lang !== 'root' && !page.isNotFound" class="az-mt">
    <b>{{ tr`机器翻译` }}</b>
    <span>{{ tr`这一页由机器从中文翻译而来，可能有不准确的地方。` }} <a :href="withBase(original)" hreflang="zh-CN">{{ tr`看中文原文` }}</a></span>
  </p>
</template>
