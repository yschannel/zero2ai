import { readFileSync, readdirSync } from 'node:fs'
import { createMarkdownRenderer } from 'vitepress'
import { describe, expect, it } from 'vitest'
import cases from '../../../demos/practice/cases.json'
import chapter2 from '../../../demos/practice/softmax.json'
import chapter3 from '../../../demos/practice/gradient.json'
import chapter4 from '../../../demos/practice/likelihood.json'
import chapter5 from '../../../demos/practice/training.json'
import { markText, nextMark, pagesOf } from './lookback.js'
import { roadmap } from './roadmap.js'

const order = ['/c', '/1', '/2', '/3', '/4'], at = (link) => ({ link, block: 3, offset: 0 })

describe('往回翻的记号', () => {
  it('往后读，不用记', () => expect(nextMark(null, at('/1'), '/2', order)).toBe(null))
  it('往回翻，记下离开的那一页', () => expect(nextMark(null, at('/3'), '/1', order)).toEqual(at('/3')))
  it('接着翻来翻去，记的还是最开始那一页', () => {
    let m = nextMark(null, at('/3'), '/c', order)
    m = nextMark(m, at('/c'), '/2', order)
    m = nextMark(m, at('/2'), '/1', order)
    expect(m).toEqual(at('/3'))
  })
  it('回到那一页，或者读到更后面，记号就没了', () => {
    expect(nextMark(at('/3'), at('/1'), '/3', order)).toBe(null)
    expect(nextMark(at('/3'), at('/1'), '/4', order)).toBe(null)
  })
  it('绕去首页也记得', () => {
    const m = nextMark(null, at('/3'), '/', order)
    expect(nextMark(m, at('/'), '/1', order)).toEqual(at('/3'))
  })
  it('记的页已经不存在了，就扔掉', () => expect(nextMark(at('/gone'), at('/1'), '/2', order)).toBe(null))
})

it('页面按阅读顺序排', () => {
  const pages = pagesOf(roadmap)
  expect(pages.map((p) => p.link).slice(0, 3)).toEqual(['/01-numpy', '/01-1-array-shape', '/01-2-indexing'])
  const extra = pages.findIndex((p) => p.link === '/01-8-extra')
  expect(pages[extra - 1].link).toBe('/01-7-practice')
  expect(markText(pages[extra])).toBe('回到附录刚才的位置')
})

it('还在写的页不用记', () => {
  const page = (link, status) => ({ link, status })
  const order = pagesOf([{ items: [{ ...page('/1', 'done'), children: [page('/1-1', 'done')] }, page('/2', 'doing'), page('/3', 'todo')] }]).map((p) => p.link)
  expect(order).toEqual(['/1', '/1-1'])
  expect(nextMark(null, at('/2'), '/1', order)).toBe(null)
  expect(nextMark(nextMark(null, at('/1-1'), '/2', order), at('/2'), '/1', order)).toEqual(at('/1-1'))
})

it('指向某一小节的链接，那一小节真的存在', async () => {
  const docs = new URL('../../', import.meta.url), md = await createMarkdownRenderer(docs.pathname, { math: true }, '/')
  const html = {}
  const files = ['', 'en/', 'ja/'].flatMap((dir) => readdirSync(new URL(dir, docs)).filter((n) => n.endsWith('.md')).map((n) => dir + n))
  for (const f of files) html[`/${f.slice(0, -3)}`] = md.render(readFileSync(new URL(f, docs), 'utf8').replace(/^---[\s\S]*?\n---\n/, ''), {})
  const links = [...Object.values(html).flatMap((h) => [...h.matchAll(/href="(\/[^"#]+)#([^"]+)"/g)].map((m) => [m[1].replace('.html', ''), m[2]])), ...['', '/en', '/ja'].flatMap((lang) => [cases, chapter2, chapter3, chapter4, chapter5].flatMap((c) => c.tasks).map((t) => (lang + t.see.link).split('#')))]
  expect(links.length).toBeGreaterThan(24)
  for (const [page, id] of links) expect([page, id, html[page]?.includes(`id="${decodeURIComponent(id)}"`)]).toEqual([page, id, true])
}, 30000) // 要把所有页面渲染一遍，GitHub 的机器慢，默认的 5 秒不够
