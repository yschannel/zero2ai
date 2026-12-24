// 构建时收集每一页 frontmatter 里的 goals，首页靠它判断读者的勾还算不算数。
// 得到的样子：{ '/01-1-array-shape': ['目标一', '目标二'] }
import { createContentLoader } from 'vitepress'

// 只收中文页：英语、日语页的目标和中文一条对一条，进度统一记在中文那条上，换语言不会丢
export default createContentLoader('*.md', {
  transform: (pages) => Object.fromEntries(
    pages.filter((p) => p.frontmatter.goals?.length).map((p) => [p.url, p.frontmatter.goals])
  )
})
