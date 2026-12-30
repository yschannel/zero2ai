# 从一根香蕉学 AI 底层

不调包，从 NumPy 一路手写到回归。用费曼学习法，把 [ai-foundation](https://github.com/yschannel/ai-foundation) 里学过的东西重新讲一遍。

**在线阅读：https://yschannel.github.io/zero2ai/**

## 进度

阶段 0「地基：从 NumPy 到手写回归」已完结，中文、英语、日语都能读：

| 章 | 讲什么 |
| --- | --- |
| [第 1 章 NumPy 入门](https://yschannel.github.io/zero2ai/01-numpy) | 数组、索引、变形、广播 |
| [第 2 章 图像分类入门](https://yschannel.github.io/zero2ai/02-vectorize) | 距离、矩阵乘法、softmax、交叉熵 |
| [第 3 章 梯度](https://yschannel.github.io/zero2ai/03-gradient) | 从梯度推到三种回归，再用数值梯度检验 |
| [第 4 章 最大似然](https://yschannel.github.io/zero2ai/04-mle) | 损失函数从哪来 |
| [第 5 章 从零训练](https://yschannel.github.io/zero2ai/05-regression) | 正规方程、梯度下降，训练一个认香蕉的模型 |

每章都有一节动手练习，在浏览器里跑真的 NumPy。

后面三个阶段还没开始：手搓神经网络、Transformer、从零做语言模型。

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
  04-mle.md               第 4 章入口，子页是 04-1……
  05-regression.md        第 5 章入口，子页是 05-1……
  en/ ja/                 英语、日语页面（机器翻译），和上面的中文页一一对应
  public/                 头像、图标、分享图（py/ 是自动复制来的 Python，不进仓库）
  .vitepress/
    config.mts            站点设置
    theme/
      style.css           主题：终端风默认，日间版在 :root
      roadmap.js          首页学习地图的数据（状态改这里）
      shelf.css           气泡、小框和书柜 demo
      stage0.css          第 3 到 5 章的互动图
      progress.js         读者进度：清单的勾存在读者浏览器里，首页的小香蕉跟着走
      goals.data.js       构建时收集每页的 goals，首页靠它滤掉作废的勾
      lookback.js         往回翻以后，带读者回到刚才的位置
      locales.json        界面和学习地图的英日译文
      components/         页面组件
demos/
  axis/                   每个 demo 一个目录：math.js 纯计算，view.js 画界面
  broadcast/
  flatten/                拍扁香蕉，banana.json 是那张 28×24 的数字图
  shelf/                  第 1 章共用的数据、计算和界面小工具，题目在 cases.json
  array-shape/ indexing/ masking/ reshape/ reduce/ broadcast/   第 1 章各子页的 demo
  nearest/ pairs/ matmul/ linear/ softmax/ stable/ entropy/   2.1 到 2.7 的 demo
  gradient/ numeric/ residual/ saturate/ blame/ check/   3.1 到 3.6 的 demo
  likelihood/ mle/ gauss/ origin/ prior/   4.1 到 4.5 的 demo
  linreg/ normal/ descent/ scale/ logistic/ train/   5.1 到 5.6 的 demo
  plot/                   第 3 到 5 章共用的计算、坐标图、能点的公式和矩阵画法
  practice/               每章的动手练习：1.7、2.8、3.7、4.6、5.7
  pixel/                  每节开头的香蕉图，和入口页的小图
  i18n/                   互动图文字的英日译文，和三种语言对不对得上的测试
  fixtures/               NumPy 生成的参考答案
drafts/                   不上线的旧稿
scripts/
  make_reference.py       重新生成参考答案：python scripts/make_reference.py（要先装 NumPy）
  chapter3.py chapter45.py   第 3 到 5 章的参考答案，由 make_reference.py 调用
  copy-python.mjs         预览和构建前，把浏览器里跑的 Python 复制到 docs/public/py/
vendor/python/            浏览器里用的 NumPy 安装包，不从外部加载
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
| `<Demo name="descent/ratio">一个列表</Demo>` | 能点的公式：一项一个零件，先式子再注释，点了图里对应的地方会亮 |
| `<mark>重点</mark>` | 黄色下划线 |
| `<Def><Term name="shape">定义</Term></Def>` | 「严谨地说」小框 |
| `<Guess name="masking/view-guess">解释</Guess>` | 先猜再运行的 demo，猜完才显示解释（解释前后各空一行，才能写 Markdown） |
| `<Say text="你好" />` | banana 发来的消息，逐字打出来 |
| `<Say who="hitomi" name="Hitomi" text="你好" />` | 换 Hitomi 来说，头像是 `public/hitomi.png` |
| `<Issui>我踩过的坑</Issui>` | Issui 本人插话 |
| `<Hitomi>一句话</Hitomi>` | 第 3 章起，用一句话点破这一节的本质，每节最多一处；加上 `chat` 就只是陪读者说句话 |
| `<Brief why="…" can="…" />` | 每节开头的"为什么学"和"学完你能"；封面再加 `what` |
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
