# 从一根香蕉学 AI 底层

不调包，从 NumPy 一路手写到回归。用费曼学习法，把 [ai-foundation](https://github.com/yschannel/ai-foundation) 里学过的东西重新讲一遍。

**在线阅读：https://yschannel.github.io/zero2ai/**

## 本地预览

需要 Node.js 18 以上（LTS 版就行）。

```bash
npm install          # 第一次运行，装依赖
npm run docs:dev     # 本地预览，改了文件会自动刷新
npm test             # 检查 demo 的计算和 NumPy 是否一致
npm run docs:build   # 构建一遍，确认没有报错
```

## 目录

```
docs/
  index.md                首页（内容在 theme/components/HomePage.vue）
  01-numpy.md             第 1 章入口，子页是 01-1、01-2、01-3……
  02-vectorize.md         第 2 章入口，子页是 02-1……
  03-gradient.md          第 3 章入口，子页是 03-1……
  04、05                  占位页，写好一章替换一章
  en/ ja/                 英语、日语页面（机器翻译），和上面的中文页一一对应
  public/                 头像、图标
  .vitepress/
    config.mts            站点设置
    theme/
      style.css           主题：终端风默认，日间版在 :root
      roadmap.js          首页学习地图的数据（状态改这里）
      shelf.css           第 1 章的气泡、小框和书柜 demo
      progress.js         读者进度：清单的勾存在读者浏览器里，首页的小香蕉跟着走
      goals.data.js       构建时收集每页的 goals，首页靠它滤掉作废的勾
      locales.json        界面和学习地图的英日译文
      components/         页面组件
demos/
  axis/                   每个 demo 一个目录：math.js 纯计算，view.js 画界面
  broadcast/
  flatten/                拍扁香蕉，banana.json 是那张 28×24 的数字图
  shelf/                  第 1 章共用的数据、计算和界面小工具，题目在 cases.json
  array-shape/ indexing/ masking/ reshape/ reduce/ broadcast/   第 1 章各子页的 demo
  nearest/ pairs/ matmul/ linear/ softmax/ stable/ entropy/   2.1 到 2.7 的 demo
  pixel/                  每节开头的香蕉图，和入口页的小图
  i18n/                   互动图文字的英日译文，和三种语言对不对得上的测试
  fixtures/               NumPy 生成的参考答案
drafts/                   不上线的旧稿
scripts/make_reference.py 重新生成参考答案：python scripts/make_reference.py
```

## 写一页时能用的组件

| 写法 | 效果 |
| --- | --- |
| `<Goals />` | 开头的"读完这页，你能"，内容来自 frontmatter 的 `goals` |
| `<Kicker>问题 1</Kicker>` | 小标题，终端模式下前面带 `//` |
| `<Note title="术语">解释</Note>` | 页边批注，宽屏在右边，手机上跟在段落后 |
| `<Shape>(3, 4)</Shape>` | shape 徽章 |
| `<Demo name="axis" caption="图 1 ..." />` | 挂载 `demos/axis/view.js` |
| `<Demo name="indexing/find" />` | 挂载 `demos/indexing/view.js` 里的 `mounts.find` |
| `<mark>重点</mark>` | 黄色下划线 |
| `<Def><Term name="shape">定义</Term></Def>` | 「严谨地说」小框 |
| `<Guess name="masking/view-guess">解释</Guess>` | 先猜再运行的 demo，猜完才显示解释（解释前后各空一行，才能写 Markdown） |
| `<Say text="你好" />` | banana 发来的消息，逐字打出来 |
| `<Issui>我踩过的坑</Issui>` | Issui 本人插话 |
| `<SubPages link="/01-numpy" />` | 一章的子页入口，内容来自 `roadmap.js` |
| `<Predict :options="['A', 'B']" answer="B">运行后显示的内容</Predict>` | 预测卡：先猜才能运行 |
| `<ShapeAlign :a="[3, 4]" :b="[3, 1]" />` | 广播对齐图，自动算能不能广播 |
| `<Pitfall thought="" actually="" found="" />` | 我踩过的坑 |
| `<Spoiler>答案</Spoiler>` | 黑幕 |
| `<Learned />` | 结尾"这一页你学会了"，和 `goals` 对应；打的勾会让首页的小香蕉往下滑 |
| `<NextQuestion link="/02-vectorize" title="向量化">问题</NextQuestion>` | 留给下一页的问题 |
| `<Draft>提示</Draft>` | 还没写的地方，上线前全部换成正文 |

公式直接写 `$...$` 或 `$$...$$`，构建时渲染，不依赖外部 CDN。

## 部署到 GitHub Pages

1. 在 GitHub 新建仓库，把这个文件夹推上去（分支用 `main`）。
2. 仓库 Settings → Pages → Source 选 **GitHub Actions**。
3. 之后每次 push 到 main，都会自动测试、构建、发布。网址是 `https://yschannel.github.io/<仓库名>/`。

## 四条硬规矩

1. 所有资源放在仓库里，不从外部 CDN 加载字体或脚本。
2. 公开仓库，不放个人日程之类的信息。
3. 每页写完就能单独上线。
4. 手机屏幕要适配：任何东西都不能把整页撑宽。
