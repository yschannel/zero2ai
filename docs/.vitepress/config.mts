import { defineConfig, type HeadConfig } from 'vitepress'

// 部署到 GitHub Pages 时网址是 /仓库名/，部署脚本会通过 SITE_BASE 传进来。
// 本地预览或以后用自己的域名时就是 /。
const base = process.env.SITE_BASE ?? '/'
// 分享信息要用完整网址，域名由部署脚本通过 SITE_ORIGIN 传进来；本地没有就不输出网址和图片。
const origin = process.env.SITE_ORIGIN ?? ''
// GitHub Actions 自带 GITHUB_REPOSITORY（用户名/仓库名），本地用后面的默认值。
const repoUrl = `https://github.com/${process.env.GITHUB_REPOSITORY ?? 'yschannel/zero2ai'}`

export default defineConfig({
  lang: 'zh-CN',
  title: '零基础学 AI 底层',
  description: '不调包，从 NumPy 一路手写到回归。',
  base,
  cleanUrls: true,
  // 默认终端风（深色），右上角可以切换到日间版
  appearance: 'dark',
  lastUpdated: false,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}favicon.svg` }],
    ['meta', { name: 'theme-color', content: '#0E1015' }]
  ],
  // 分享到社交平台时显示的标题、简介和图片。
  // 某一页想用自己的简介，在它的 frontmatter 里写 description 就行。
  transformHead({ pageData, title, description }) {
    if (pageData.isNotFound) return []
    const og = (property: string, content: string): HeadConfig => ['meta', { property, content }]
    const tags: HeadConfig[] = [
      og('og:type', pageData.relativePath === 'index.md' ? 'website' : 'article'),
      og('og:locale', 'zh_CN'),
      og('og:title', title),
      og('og:description', description)
    ]
    if (origin) {
      const path = pageData.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
      tags.push(
        og('og:url', `${origin}${base}${path}`),
        og('og:image', `${origin}${base}share.png`),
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
    lineNumbers: false
  },
  themeConfig: {
    // 暗色主题用白子，日间用黑子
    logo: { dark: '/stone-white.svg', light: '/stone-black.svg', alt: '' },
    siteTitle: '零基础学 AI 底层',
    // 目录的内容来自 theme/roadmap.js
    nav: [{ component: 'NavToc' }],
    socialLinks: [{ icon: 'github', link: repoUrl }],
    outline: false,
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
