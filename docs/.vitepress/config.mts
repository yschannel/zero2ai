import { defineConfig, type HeadConfig } from 'vitepress'
import { canRead, roadmap } from './theme/roadmap.js'

// 部署到 GitHub Pages 时网址是 /仓库名/，部署脚本会通过 SITE_BASE 传进来。
// 本地预览或以后用自己的域名时就是 /。
const base = process.env.SITE_BASE ?? '/'
// 分享信息要用完整网址，域名由部署脚本通过 SITE_ORIGIN 传进来；本地没有就不输出网址和图片。
const origin = process.env.SITE_ORIGIN ?? ''
// GitHub Actions 自带 GITHUB_REPOSITORY（用户名/仓库名），本地用后面的默认值。
const repoUrl = `https://github.com/${process.env.GITHUB_REPOSITORY ?? 'yschannel/zero2ai'}`

// 英语和日语是机器翻译的，放在 docs/en/ 和 docs/ja/。没写的配置沿用下面 themeConfig 里的中文设置。
const issues = (text: string) => `<a href="${repoUrl}/issues" target="_blank" rel="noopener">${text}</a>`
const LOCALES = { '': 'zh_CN', en: 'en_US', ja: 'ja_JP' } as const
const localeOf = (path: string) => (/^(en|ja)\//.exec(path)?.[1] ?? '') as keyof typeof LOCALES
const locales = {
  root: { label: '简体中文', lang: 'zh-CN' },
  en: {
    label: 'English',
    lang: 'en-US',
    title: 'AI Fundamentals from One Banana',
    description: 'To an AI, a banana is just numbers. Write a model that knows one, by hand, no libraries.',
    themeConfig: {
      siteTitle: 'AI from One Banana',
      outline: { level: 2, label: 'On this page' },
      docFooter: { prev: 'Previous', next: 'Next' },
      langMenuLabel: 'Change language',
      darkModeSwitchLabel: 'Appearance',
      lightModeSwitchTitle: 'Switch to light mode',
      darkModeSwitchTitle: 'Switch to terminal mode',
      returnToTopLabel: 'Back to top',
      sidebarMenuLabel: 'Contents',
      notFound: { title: 'This page does not exist yet', quote: 'It may still be in progress, or the link may be wrong.', linkText: 'Back to home' },
      footer: { message: `Machine-translated from Chinese. Spotted a mistake? ${issues('Open an issue on GitHub')}.` }
    }
  },
  ja: {
    label: '日本語',
    lang: 'ja-JP',
    title: 'バナナ1本から学ぶ AI の基礎',
    description: 'AI から見れば、バナナはただの数。ライブラリなしで、それを見分けるモデルを手で書きます。',
    themeConfig: {
      siteTitle: 'バナナ1本から学ぶ AI',
      outline: { level: 2, label: 'このページ' },
      docFooter: { prev: '前のページ', next: '次のページ' },
      langMenuLabel: '言語を変更',
      darkModeSwitchLabel: '外観',
      lightModeSwitchTitle: 'ライトモードに切り替え',
      darkModeSwitchTitle: 'ターミナルモードに切り替え',
      returnToTopLabel: 'トップへ戻る',
      sidebarMenuLabel: '目次',
      notFound: { title: 'このページはまだありません', quote: '執筆中か、リンクが間違っているのかもしれません。', linkText: 'ホームへ戻る' },
      footer: { message: `中国語からの機械翻訳です。間違いを見つけたら、${issues('GitHub の issue')} で教えてください。` }
    }
  }
}

// 学习地图上标着 todo 的页面不发布，直接输网址也打不开；本地 docs:dev 里照样能看。开始写了，把 roadmap.js 里的状态改成 doing 就会放出来。
const unwritten = roadmap.flatMap((stage) => stage.items).flatMap((item) => [item, ...(item.children ?? []), ...(item.extra ? [item.extra] : [])])
  .filter((item) => item.link && !canRead(item)).map((item) => `**${item.link}.md`)

// 分享封面是哪个阶段的。完结一个阶段就出一套新的：node scripts/make-cover.mjs
const COVER = 0

export default defineConfig({
  srcExclude: unwritten,
  lang: 'zh-CN',
  locales,
  title: '从一根香蕉学 AI 底层',
  description: '在 AI 眼里，香蕉只是数字。不调包，亲手写出认得它的模型。',
  base,
  cleanUrls: true,
  // 默认终端风（深色），右上角可以切换到日间版
  appearance: 'dark',
  lastUpdated: false,
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: `${base}hitomi-icon.png` }],
    ['meta', { name: 'theme-color', content: '#0E1015' }]
  ],
  // 分享到社交平台时显示的标题、简介和图片。
  // 某一页想用自己的简介，在它的 frontmatter 里写 description 就行。
  transformHead({ pageData, title, description }) {
    if (pageData.isNotFound) return []
    const og = (property: string, content: string): HeadConfig => ['meta', { property, content }]
    const tags: HeadConfig[] = [
      og('og:type', /^(en\/|ja\/)?index\.md$/.test(pageData.relativePath) ? 'website' : 'article'),
      og('og:locale', LOCALES[localeOf(pageData.relativePath)]),
      og('og:title', title),
      og('og:description', description)
    ]
    if (origin) {
      const path = pageData.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
      // 告诉搜索引擎：这三个网址是同一页的三种语言
      const plain = path.replace(/^(en|ja)\//, '')
      for (const [dir, code] of Object.entries(LOCALES)) {
        tags.push(['link', { rel: 'alternate', hreflang: code.slice(0, 2), href: `${origin}${base}${dir && `${dir}/`}${plain}` }])
      }
      tags.push(
        og('og:url', `${origin}${base}${path}`),
        og('og:image', `${origin}${base}share-${COVER}${/^(en|ja)\//.test(path) ? `-${path.slice(0, 2)}` : ''}.png`),
        og('og:image:width', '1200'),
        og('og:image:height', '630'),
        ['meta', { name: 'twitter:card', content: 'summary_large_image' }]
      )
    }
    return tags
  },
  // 公式在构建时渲染成 SVG，不从外部 CDN 加载任何东西
  markdown: {
    math: true,
    lineNumbers: false,
    // 英语、日语的小节标题写成 {#中文页的锚点}，三种语言的小节链接才一样。
    // VitePress 会把这一段也写进标题旁 # 链接的 aria-label，读屏软件会念出来，这里去掉。
    config(md) {
      md.core.ruler.push('clean-anchor-label', ({ tokens }) => {
        for (const link of tokens.flatMap((t) => t.children ?? [])) {
          const label = link.attrGet('aria-label')
          if (label) link.attrSet('aria-label', label.replace(/ ?\{#[^}]*\}/, ''))
        }
      })
    }
  },
  themeConfig: {
    // Hitomi，和标签页图标是同一张
    logo: { src: '/hitomi-icon.png', alt: '' },
    langMenuLabel: '切换语言',
    siteTitle: '从一根香蕉学 AI 底层',
    // 范围小的在左边。“这一页”的内容来自正文的小节标题，目录的来自 theme/roadmap.js
    nav: [{ component: 'NavPage' }, { component: 'NavToc' }],
    socialLinks: [{ icon: 'github', link: repoUrl }],
    // 每一页的小节。窄屏是顶栏下面那一条，宽屏是顶栏上的 theme/components/NavPage.vue
    outline: { level: 2, label: '这一页' },
    docFooter: { prev: '上一页', next: '下一页' },
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到日间模式',
    darkModeSwitchTitle: '切换到终端模式',
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '目录',
    notFound: {
      title: '这一页还不存在',
      quote: '可能还在写，也可能是链接错了。',
      linkText: '回到首页'
    },
    footer: {
      message: `发现讲错了？<a href="${repoUrl}/issues" target="_blank" rel="noopener">去 GitHub 提 issue</a>，或者在帖子下面留言。`
    }
  }
})
