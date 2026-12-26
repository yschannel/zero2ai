// 三种语言对得上吗：该翻的都翻了，译文没有漏掉数字的位置，英日页面和中文页的结构一样。
// 改了中文以后这里报错，说明英语、日语还没跟着改。
import { readFileSync, readdirSync } from 'node:fs';
import { parseAst } from 'rollup/parseAst';
import { createMarkdownRenderer } from 'vitepress';
import { describe, expect, it } from 'vitest';
import cases from '../practice/cases.json';
import chapter2 from '../practice/softmax.json';
import chapter3 from '../practice/gradient.json';
import chapter4 from '../practice/likelihood.json';
import chapter5 from '../practice/training.json';
import { linkIn, localRoadmap, originalOf } from '../../docs/.vitepress/theme/locales.js';
import ui from '../../docs/.vitepress/theme/locales.json';
import { roadmap, statusLabel } from '../../docs/.vitepress/theme/roadmap.js';
import en from './en.json';
import ja from './ja.json';
import { translator } from './index.js';

const root = new URL('../../', import.meta.url), read = (path) => readFileSync(new URL(path, root), 'utf8');
const CHINESE = /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/;
const holes = (s) => (s.match(/\{\d\}/g) ?? []).sort().join();
const tags = (s) => (s.match(/<[^>]+>/g) ?? []).sort().join();

/** 一段 JS 里的中文：keys 是要翻译的句子，loose 是拼在模板里、忘了包 tr 的 */
function chineseIn(code) {
  const keys = [], loose = [];
  const parts = (n) => n.quasis.map((q) => q.value.cooked);
  (function walk(n) {
    if (!n || typeof n !== 'object') return;
    if (n.type === 'TaggedTemplateExpression' && n.tag.name === 'tr') {
      keys.push(parts(n.quasi).reduce((s, part, i) => `${s}{${i - 1}}${part}`));
      walk(n.quasi.expressions);
      return;
    }
    if (n.type === 'Literal' && CHINESE.test(n.value)) keys.push(n.value);
    if (n.type === 'TemplateLiteral' && CHINESE.test(parts(n).join(''))) loose.push(parts(n).join('…'));
    Object.values(n).forEach(walk);
  })(parseAst(code));
  return { keys, loose };
}

const unused = ['axis', 'flatten', 'banana', 'fixtures', 'i18n']; // 页面上没有用到的，不翻
const demoFiles = readdirSync(new URL('demos/', root)).filter((d) => !unused.includes(d))
  .flatMap((d) => readdirSync(new URL(`demos/${d}/`, root)).filter((f) => /^(view|math|dom)\.js$/.test(f)).map((f) => `demos/${d}/${f}`));

describe('互动图的对照表', () => {
  const found = demoFiles.map((f) => [f, chineseIn(read(f))]);
  const keys = new Set([...found.flatMap(([, r]) => r.keys), ...[cases, chapter2, chapter3, chapter4, chapter5].flatMap((c) => c.tasks).flatMap((t) => [t.ask, t.hint, ...t.tests.map((x) => x.say)])]);
  it('没有忘了包 tr 的中文', () => expect(found.flatMap(([f, r]) => r.loose.map((s) => `${f}: ${s}`))).toEqual([]));
  it.each([['en', en], ['ja', ja]])('%s：每一句都有译文，没有用不到的', (_, dict) => {
    expect([...keys].filter((k) => !dict[k])).toEqual([]);
    expect(Object.keys(dict).filter((k) => !keys.has(k))).toEqual([]);
  });
});

describe('界面和学习地图的对照表', () => {
  const folder = 'docs/.vitepress/theme/';
  const code = ['', 'components/'].flatMap((d) => readdirSync(new URL(folder + d, root)).filter((f) => /\.(js|vue)$/.test(f) && !/test/.test(f)).map((f) => read(folder + d + f)));
  const keys = new Set(code.flatMap((s) => [...s.replace(/^\s*(\/\/|\/?\*).*$/gm, '').matchAll(/\btr`([^`]*)`/g)].map((m) => { let i = 0; return m[1].replace(/\$\{[^}]*\}/g, () => `{${i++}}`); })));
  const collect = (it) => { ['short', 'tag', 'title', 'sub'].forEach((k) => CHINESE.test(it[k] ?? '') && keys.add(it[k])); [...(it.items ?? []), ...(it.children ?? []), it.extra].forEach((x) => x && collect(x)); };
  roadmap.forEach(collect);
  Object.values(statusLabel).forEach((s) => keys.add(s));
  it.each(['en', 'ja'])('%s：每一句都有译文，没有用不到的', (lang) => {
    expect([...keys].filter((k) => !ui[lang][k])).toEqual([]);
    expect(Object.keys(ui[lang]).filter((k) => !keys.has(k))).toEqual([]);
  });
});

it('译文里的空位和标签跟原文一样，英语里没有剩下的中文', () => {
  for (const [name, dict] of [['en', en], ['ja', ja], ['en', ui.en], ['ja', ui.ja]]) for (const [k, v] of Object.entries(dict)) {
    expect([k, holes(v), tags(v)]).toEqual([k, holes(k), tags(k)]);
    if (name === 'en') expect(v).not.toMatch(CHINESE);
  }
});

it('tr 的两种写法，译文可以调换顺序，没有译文就显示中文', () => {
  const tr = translator({ '第 {0} 层第 {1} 格': 'cell {1}, shelf {0}', '重来': 'Again' });
  expect([tr`第 ${1} 层第 ${2} 格`, tr('重来'), tr`还没翻 ${3}`]).toEqual(['cell 2, shelf 1', 'Again', '还没翻 3']);
});

it('链接换语言，再换回来', () => {
  expect([linkIn('root', '/01-numpy'), linkIn('ja', '/01-numpy'), linkIn('en', '/#map')]).toEqual(['/01-numpy', '/ja/01-numpy', '/en/#map']);
  expect(['en/01-numpy.md', '/ja/01-numpy', 'index.md'].map(originalOf)).toEqual(['01-numpy.md', '/01-numpy', 'index.md']);
  const chapter = localRoadmap(roadmap, 'en')[0].items[0];
  expect([chapter.link, chapter.children[0].link, chapter.extra.link]).toEqual(['/en/01-numpy', '/en/01-1-array-shape', '/en/01-8-extra']);
  expect(localRoadmap(roadmap, 'root')).toBe(roadmap);
});

describe('英日页面和中文页对得上', async () => {
  const md = await createMarkdownRenderer(new URL('docs/', root).pathname, { math: true }, '/');
  const pages = readdirSync(new URL('docs/', root)).filter((f) => f.endsWith('.md'));
  const shape = (path) => {
    const [, head, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(read(path).replace(/\r/g, '')), html = md.render(body, {});
    return {
      html, head,
      same: {
        parts: [...body.matchAll(/<(Demo|Guess|SubPages|Brief|Say|Def|Term|Kagami|Learned|HomePage|mark)\b(?: name="([\w-]+\/[\w-]+)"| link="([^"]+)")?/g)].map((m) => m.slice(1).join(' ')),
        ids: [...html.matchAll(/<h2 id="([^"]+)"/g)].map((m) => m[1]),
        fences: (body.match(/^```/gm) ?? []).length,
        goals: (/goals:\n((?: {2}- .*\n)+)/.exec(`${head}\n`)?.[1].match(/^ {2}-/gm) ?? []).length,
        links: [...[...head.matchAll(/link: (\/\S*)/g)].map((m) => m[1]), ...[...html.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1])].sort()
      }
    };
  };
  for (const lang of ['en', 'ja']) {
    it(`${lang}：页面一样多`, () => expect(readdirSync(new URL(`docs/${lang}/`, root)).sort()).toEqual([...pages].sort()));
    it.each(pages)(`${lang}/%s`, (page) => {
      const here = shape(`docs/${lang}/${page}`), there = shape(`docs/${page}`);
      expect(here.same).toEqual({ ...there.same, links: there.same.links.map((l) => linkIn(lang, l)) });
      expect(here.html.replace(/<(pre|code)\b[\s\S]*?<\/\1>/g, '')).not.toContain('**'); // 没渲染出来的加粗。代码里的 ** 是乘方，不算
      if (lang === 'en') expect((here.head + here.html).replace(/(href|id|aria-label)="[^"]*"/g, '')).not.toMatch(CHINESE);
    });
  }
});
