// 分享封面：AI 又把香蕉认错了。每完结一个阶段，换一个答案，出一套新的（三种语言各一张）。
// 用法：node scripts/make-cover.mjs <阶段编号> <答案的 id，见 components/guess.js>
// 例如 node scripts/make-cover.mjs 0 phone，然后把 config.mts 里的 COVER 改成同一个编号。
// 用新文件名，是因为社交平台会按网址记住旧图。需要电脑上装了 Chrome，路径不同就设环境变量 CHROME。
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { GUESSES, SHAPE } from '../docs/.vitepress/theme/components/guess.js'

const [stage, id] = process.argv.slice(2)
const guess = GUESSES.find((g) => g.id === id)
if (!/^\d+$/.test(stage ?? '') || !guess) throw new Error(`用法：node scripts/make-cover.mjs <阶段编号> <${GUESSES.map((g) => g.id).join(' | ')}>`)

const root = fileURLToPath(new URL('../', import.meta.url))
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const ui = JSON.parse(readFileSync(join(root, 'docs/.vitepress/theme/locales.json'), 'utf8'))
const SAY = { moon: '这是月亮。', phone: '这是电话。', boat: '这是小船。', paren: '这是括号。', smile: '它在笑我。', brow: '这是眉毛。' }
// 站名、字体、语言、站名的字号：封面常常只显示成一小张，站名要尽量大
const LANGS = { '': ['从一根香蕉学 AI 底层', 'Microsoft YaHei', 'zh-CN', 96], '-en': ['AI Fundamentals from One Banana', 'Segoe UI', 'en', 66], '-ja': ['バナナ1本から学ぶ AI の基礎', 'Yu Gothic UI', 'ja', 90] }
const FILL = { body: '#FFD13B', light: '#FFE27A', dark: '#E3A71A', stem: '#5A3A12', tip: '#5A3A12' }

const banana = ([x, y, r, s]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${Object.entries(SHAPE).map(([k, d]) => `<path d="${d}" fill="${FILL[k]}"/>`).join('')}</g>`
const corner = (x, y, dx, dy) => `M${x + dx * 44} ${y}H${x}V${y + dy * 44}`
const her = `data:image/webp;base64,${readFileSync(join(root, 'docs/public/hitomi-q-peek.webp')).toString('base64')}`

const page = (lang) => {
  const [title, font, code, size] = LANGS[lang], say = lang ? ui[code][SAY[id]] : SAY[id]
  return `<!doctype html><html lang="${code}"><meta charset="utf-8"><style>
* { margin: 0 } body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #0E1015; color: #fff; font-family: '${font}', sans-serif; font-weight: 900 }
svg, img, div { position: absolute } .hm-line { stroke: #E3E5EA; stroke-width: 7 } text { font: 700 72px Consolas, monospace }
.scene { width: 1200px; height: 630px; transform: scale(.86); transform-origin: 50% 0 }
</style>
<div class="scene">
<svg style="left:270px;top:63px" width="660" height="448" viewBox="-280 -190 560 380" overflow="visible"><g ${guess.fill ? 'fill="#E3E5EA"' : 'fill="none" stroke="#E3E5EA"'} stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${guess.prop}</g>${banana(guess.b[1])}${banana(guess.b[0])}</svg>
<svg width="1200" height="630" fill="none" stroke="#6E7480" stroke-width="4"><path d="${corner(230, 60, 1, 1)}${corner(970, 60, -1, 1)}${corner(230, 510, 1, -1)}${corner(970, 510, -1, -1)}"/></svg>
<img src="${her}" style="left:752px;top:292px;width:220px">
<div style="left:228px;top:32px;padding:0 24px;background:#F6D97A;color:#2A1F00;font-size:44px;line-height:66px">${say}</div>
</div>
<div style="left:0;right:0;top:452px;text-align:center;white-space:nowrap;font-size:${size}px;line-height:150px">${title}</div></html>`
}

const dir = mkdtempSync(join(tmpdir(), 'cover-'))
try {
  for (const lang of Object.keys(LANGS)) {
    const html = join(dir, `cover${lang}.html`), png = join(root, `docs/public/share-${stage}${lang}.png`)
    writeFileSync(html, page(lang))
    execFileSync(chrome, ['--headless', '--disable-gpu', '--hide-scrollbars', '--window-size=1200,630', `--user-data-dir=${join(dir, 'chrome')}`, `--screenshot=${png}`, pathToFileURL(html).href], { stdio: 'ignore', timeout: 60000 })
    console.log(png)
  }
} finally {
  rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
