import { defineConfig } from 'vitepress'

// 部署到 GitHub Pages 时网址是 /仓库名/，部署脚本会通过 SITE_BASE 传进来。
// 本地预览或以后用自己的域名时就是 /。
const base = process.env.SITE_BASE ?? '/'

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
  // 公式在构建时渲染成 SVG，不从外部 CDN 加载任何东西
  markdown: {
    math: true,
    lineNumbers: false
  },
  themeConfig: {
    logo: { src: '/favicon.svg', alt: '' },
    siteTitle: '零基础学 AI 底层',
    nav: [
      { text: '学习地图', link: '/#map' },
      { text: '第 1 页', link: '/01-numpy-shape' }
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/yschannel' }],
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
      message: '发现讲错了？去 GitHub 提 issue，或者在帖子下面留言。'
    }
  }
})
