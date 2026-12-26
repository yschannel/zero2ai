// 章节页用的几个小组件：banana 和 Kagami 说话、严谨地说、先猜再看解释、子页入口。
import { defineComponent, h, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import Demo from './Demo.vue'
import { thumb } from '../../../../demos/pixel/math.js'
import { useLang } from '../i18n.js'
import { canRead, statusLabel } from '../roadmap.js'

// <Say text="你好" />：banana 发来的消息，一个字一个字打出来。换人说：<Say who="hitomi" name="Hitomi" text="……" />，头像是 public/hitomi.png。
// 整句一直在页面里，没打到的部分只是先看不见，所以排版不会跳。
export const Say = defineComponent({
  props: { text: { type: String, required: true }, who: { type: String, default: 'banana' }, name: { type: String, default: 'banana' } },
  setup(props) {
    const n = ref(props.text.length)
    let timer = 0
    const type = () => {
      if (n.value >= props.text.length) return
      timer = setTimeout(type, '，！、。,!.'.includes(props.text[n.value]) ? 220 : 65)
      n.value++
    }
    onMounted(() => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
      n.value = 0
      type()
    })
    onBeforeUnmount(() => clearTimeout(timer))
    return () => h('div', { class: `az-say is-${props.who}` }, [
      h('img', { src: withBase(props.who === 'banana' ? '/nana-smile.svg' : `/${props.who}.png`), alt: '', width: 52, height: 52 }),
      h('div', [
        h('span', { class: 'az-say-who' }, props.name),
        h('div', { class: 'az-say-text' }, [h('span', props.text.slice(0, n.value)), h('span', { class: 'az-say-rest' }, props.text.slice(n.value))])
      ])
    ])
  }
})

// <Kagami>我踩过的坑……</Kagami>：这一章由 banana 讲，踩坑的地方 Kagami 本人插话。
export const Kagami = defineComponent({
  setup(_, { slots }) {
    const { tr } = useLang()
    return () => h('div', { class: 'az-say is-human' }, [
      h('img', { src: withBase('/avatar.jpg'), alt: '', width: 52, height: 52 }),
      h('div', [h('span', { class: 'az-say-who' }, tr`Kagami，插一句`), h('div', { class: 'az-say-text' }, slots.default?.())])
    ])
  }
})

// <Hitomi>……</Hitomi>：第 3 章起，每节最多一处，用一句话点破这一节的本质。
// <Hitomi chat>……</Hitomi>：不讲数学，只是陪读者说一句话，比如公式变多之前先打个招呼。
export const Hitomi = defineComponent({
  props: { chat: Boolean },
  setup(props, { slots }) {
    const { tr } = useLang()
    return () => h('div', { class: 'az-say is-insight' }, [
      h('img', { src: withBase('/hitomi.png'), alt: '', width: 52, height: 52 }),
      h('div', [h('span', { class: 'az-say-who' }, props.chat ? 'Hitomi' : tr`Hitomi，一眼看穿`), h('div', { class: 'az-say-text' }, slots.default?.())])
    ])
  }
})

// <Brief why="……" can="……" />：每一节开头的几行，先说为什么学，再说学完能做什么。what 只在章的入口页用
export const Brief = defineComponent({
  props: { what: String, whatTitle: String, why: { type: String, required: true }, can: { type: String, required: true } },
  setup(props) {
    const { tr } = useLang()
    return () => h('dl', { class: 'az-brief' }, [[props.whatTitle ?? tr`这是什么`, props.what], [tr`为什么学`, props.why], [tr`学完你能`, props.can]]
      .filter(([, text]) => text).flatMap(([title, text]) => [h('dt', title), h('dd', text)]))
  }
})

// <Def><Term name="shape">……</Term></Def>：每个重要概念最后的“严谨地说”
export const Def = defineComponent({
  setup(_, { slots }) {
    const { tr } = useLang()
    return () => h('section', { class: 'az-def' }, [h('p', { class: 'az-def-title' }, tr`严谨地说`), h('dl', slots.default?.())])
  }
})
export const Term = defineComponent({
  props: { name: { type: String, required: true } },
  setup(props, { slots }) { return () => [h('dt', props.name), h('dd', slots.default?.())] }
})

// <Guess name="masking/view-guess">解释</Guess>：先猜再运行的 demo，猜完才显示解释
export const Guess = defineComponent({
  props: { name: { type: String, required: true } },
  setup(props, { slots }) {
    const { tr } = useLang(), done = ref(false)
    return () => h('div', { 'onAz-guessed': () => { done.value = true } }, [
      h(Demo, { name: props.name }),
      done.value ? slots.default?.() : h('p', { class: 'az-wait' }, tr`猜完，我再告诉你为什么。`)
    ])
  }
})

// <SubPages link="/01-numpy" />：一章的子页入口，内容来自 roadmap.js 的 children
export const SubPages = defineComponent({
  props: { link: { type: String, required: true } },
  setup(props) {
    const { localLink, roadmap, tr } = useLang()
    const chapter = roadmap.value.flatMap((s) => s.items).find((it) => it.link === localLink(props.link))
    const pages = [...(chapter?.children ?? []), ...(chapter?.extra ? [chapter.extra] : [])]
    return () => h('ol', { class: 'az-subs' }, pages.map((p) => h('li', { class: `is-${p.status}` }, [
      h(canRead(p) ? 'a' : 'div', { class: 'az-sub', href: canRead(p) ? withBase(p.link) : undefined }, [
        h('span', { class: 'az-sub-no' }, p.tag),
        h('span', { class: `az-sub-pic ${p.pic ? '' : 'is-none'}`, innerHTML: p.pic ? thumb(p.pic) : '' }),
        h('span', { class: 'az-sub-what' }, [h('b', p.title), h('small', p.sub)]),
        h('span', { class: 'az-sub-state' }, p.status === 'done' ? tr`去读 →` : tr(statusLabel[p.status]))
      ])
    ])))
  }
})
