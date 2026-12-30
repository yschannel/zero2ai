<script setup>
// 顶栏最右边的“⋯”：语言和 GitHub。窄于 1280px 时用，再宽它们就直接排在顶栏上。
// 不用 VitePress 自带的“⋯”和手机菜单：前者靠鼠标悬停，后者把目录和设置混在一起。
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { useDropdown } from '../dropdown.js'
import { useLang } from '../i18n.js'
import { linkIn, originalOf } from '../locales.js'

const { site, page, theme, hash } = useData()
const { lang, tr } = useLang()
const { root, button, open, onBlur } = useDropdown()

// 换语言时留在同一页；404 就回首页
const here = computed(() => (page.value.isNotFound ? '/' : `/${originalOf(page.value.relativePath).replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')}`))
const langs = computed(() => Object.entries(site.value.locales).map(([key, { label, lang: code }]) => ({ key, label, code, href: withBase(linkIn(key, here.value)) + hash.value })))
const github = computed(() => theme.value.socialLinks?.find((s) => s.icon === 'github')?.link)
</script>

<template>
  <div ref="root" class="az-set" @focusout="onBlur">
    <button ref="button" type="button" class="az-set-btn" :title="tr`设置`" :aria-label="tr`设置`" :aria-expanded="open" aria-controls="az-set-panel" @click="open = !open">
      <span class="vpi-more-horizontal" aria-hidden="true"></span>
    </button>
    <div v-if="open" id="az-set-panel" class="az-set-panel">
      <p id="az-set-lang">{{ tr`语言` }}</p>
      <ul aria-labelledby="az-set-lang">
        <li v-for="l in langs" :key="l.key">
          <a :href="l.href" :lang="l.code" :hreflang="l.code" :class="{ 'is-here': l.key === lang }" :aria-current="l.key === lang ? 'true' : undefined" @click="open = false">
            {{ l.label }}<span v-if="l.key === lang" aria-hidden="true">✓</span>
          </a>
        </li>
      </ul>
      <a v-if="github" class="az-set-git" :href="github" target="_blank" rel="noopener">GitHub<span aria-hidden="true">↗</span></a>
    </div>
  </div>
</template>

<style scoped>
.az-set { position: relative; }
.az-set-btn { display: flex; align-items: center; justify-content: center; width: 44px; height: var(--vp-nav-height); font-size: 20px; color: var(--vp-c-text-1); cursor: pointer; }
.az-set-btn:hover, .az-set-btn[aria-expanded='true'] { color: var(--vp-c-brand-1); }
.az-set-panel { position: absolute; top: calc(100% - 6px); right: 0; width: 220px; box-sizing: border-box; padding: 14px; border: 1px solid var(--az-line-strong); border-radius: 12px; background: var(--vp-c-bg-elv); }
.az-set-panel p { margin: 0 0 8px; font-size: 13px; line-height: 1.5; color: var(--vp-c-text-2); }
.az-set-panel ul { list-style: none; margin: 0 0 14px; padding: 0; border: 1px solid var(--az-line-strong); border-radius: 8px; overflow: hidden; }
.az-set-panel li + li { border-top: 1px solid var(--az-line-strong); }
.az-set-panel a { display: flex; align-items: center; justify-content: space-between; min-height: 44px; padding: 0 14px; font-size: 15px; font-weight: 500; color: var(--vp-c-text-1); }
.az-set-panel a:hover { color: var(--vp-c-brand-1); }
.az-set-panel a.is-here { font-weight: 700; color: var(--az-shape-fg); background: var(--az-shape-bg); }
.az-set-git { border: 1px solid var(--az-line-strong); border-radius: 8px; }
@media (min-width: 1280px) { .az-set { display: none; } }
</style>
