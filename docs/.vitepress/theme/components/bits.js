// 几个小组件放在一起，免得文件太碎。
import { computed, defineComponent, h, onMounted, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { data as goalsOf } from '../goals.data.js'
import { useLang } from '../i18n.js'
import { originalOf } from '../locales.js'
import { loadProgress, saveProgress, tickedOn, toggleGoal } from '../progress.js'

// <Shape>(3, 4)</Shape>：shape 徽章
export const Shape = defineComponent({
  setup(_, { slots }) { return () => h('code', { class: 'az-shape' }, slots.default?.()) }
})

// <Kicker>问题 1</Kicker>：小标题，终端模式下前面带 //
export const Kicker = defineComponent({
  setup(_, { slots }) { return () => h('p', { class: 'az-kicker' }, slots.default?.()) }
})

// <Note title="shape · 形状">...</Note>：页边批注，宽屏放右边，窄屏跟在段落后面
export const Note = defineComponent({
  props: { title: { type: String, default: '' } },
  setup(props, { slots }) {
    return () => h('aside', { class: 'az-note' }, [
      props.title ? h('strong', { class: 'az-note-title' }, props.title) : null,
      h('span', slots.default?.())
    ])
  }
})

// <Spoiler>答案</Spoiler>：黑幕，点一下才看得到
export const Spoiler = defineComponent({
  setup(_, { slots }) {
    const open = ref(false)
    return () => h('button', {
      type: 'button', class: 'az-spoiler', 'data-open': String(open.value),
      'aria-label': open.value ? '收起答案' : '揭晓答案', 'aria-expanded': open.value,
      onClick: () => { open.value = !open.value }
    }, slots.default?.())
  }
})

// <Goals />：开头的"读完这页，你能"，内容来自 frontmatter 的 goals
export const Goals = defineComponent({
  setup() {
    const { frontmatter } = useData()
    const goals = computed(() => frontmatter.value.goals ?? [])
    return () => h('div', { class: 'az-goals' }, [
      h('p', { class: 'az-goals-title' }, '读完这页，你能：'),
      h('ol', goals.value.map((g) => h('li', g)))
    ])
  }
})

// <Learned />：结尾的"这一页你学会了"，和开头的 goals 一一对应，可以打勾。
// 勾会记在读者的浏览器里，首页的小香蕉跟着它走。
// 三种语言共用一份进度：显示的是这一页的目标，记下的是中文页里同一条的原文。
export const Learned = defineComponent({
  setup() {
    const { frontmatter, page } = useData(), { localLink, tr } = useLang()
    const shown = computed(() => frontmatter.value.goals ?? [])
    const link = computed(() => `/${originalOf(page.value.relativePath).replace(/\.md$/, '')}`)
    const goals = computed(() => goalsOf[link.value] ?? shown.value)
    const progress = ref({})
    const ticked = computed(() => tickedOn(progress.value, link.value, goals.value))
    onMounted(() => { progress.value = loadProgress() })
    const toggle = (g) => {
      progress.value = toggleGoal(loadProgress(), link.value, goals.value, g)
      saveProgress(progress.value)
    }
    return () => {
      const all = goals.value.length > 0 && ticked.value.length === goals.value.length
      return h('div', { class: 'az-learned' }, [
        h('p', { class: 'az-learned-title' }, tr`这一页你学会了`),
        h('p', { class: 'az-learned-sub' }, tr`能做到就打个勾。`),
        ...goals.value.map((g, i) => h('button', {
          type: 'button', class: 'az-learned-item', 'aria-pressed': String(ticked.value.includes(g)), onClick: () => toggle(g)
        }, [h('span', { class: 'az-box', 'aria-hidden': 'true' }, ticked.value.includes(g) ? '✓' : ''), shown.value[i]])),
        all ? h('p', { class: 'az-learned-done' }, tr`都能做到，可以去下一页了。`) : null,
        ticked.value.length ? h('a', { class: 'az-learned-map', href: withBase(localLink('/#map')) }, tr`看看 banana 滑到哪了 →`) : null
      ])
    }
  }
})

// <Pitfall thought="..." actually="..." found="..." />：我踩过的坑
export const Pitfall = defineComponent({
  props: { thought: String, actually: String, found: String },
  setup(props) {
    const row = (cls, label, text) => h('div', { class: 'az-pit-row' }, [
      h('span', { class: `az-pit-label ${cls}` }, label), h('span', text)
    ])
    return () => h('div', { class: 'az-pit' }, [
      row('is-bad', '当时以为', props.thought),
      row('is-ok', '实际上', props.actually),
      row('is-how', '怎么发现的', props.found)
    ])
  }
})

// <NextQuestion link="/02-vectorize" title="向量化">问题</NextQuestion>
export const NextQuestion = defineComponent({
  props: { link: { type: String, required: true }, title: { type: String, required: true } },
  setup(props, { slots }) {
    return () => h('div', { class: 'az-next' }, [
      h('p', { class: 'az-kicker' }, '留给下一页的问题'),
      h('p', { class: 'az-next-q' }, slots.default?.()),
      h('a', { class: 'az-btn is-primary', href: withBase(props.link) }, `下一页：${props.title} →`)
    ])
  }
})

// 每个章节页结尾的“回到学习地图”。由 index.js 统一放在上一页、下一页的上面，页面里不用写。
export const BackToMap = defineComponent({
  setup() {
    const { frontmatter } = useData(), { localLink, tr } = useLang()
    return () => frontmatter.value.pageClass === 'az-chapter'
      ? h('div', { class: 'az-to-map' }, [h('a', { class: 'az-btn', href: withBase(localLink('/#map')) }, tr`回到学习地图`)])
      : null
  }
})

// <Draft>写作提示</Draft>：还没写的地方，上线前要全部换成正文
export const Draft = defineComponent({
  setup(_, { slots }) {
    return () => h('div', { class: 'az-draft' }, [h('strong', '待写　'), slots.default?.()])
  }
})

