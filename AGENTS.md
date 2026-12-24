# 给 AI 助手的项目说明

这是 Kagami 的个人网站「从一根香蕉学 AI 底层」：用费曼学习法，把 ai-foundation 仓库里学过的东西重新讲给没学过的读者听。
读者：会编程、学过微积分和线性代数（可能忘了），但没碰过 NumPy 和机器学习的人。很多人会从小红书、B 站等平台用手机点进来。

## 常用命令

```bash
npm install          # 装依赖
npm run docs:dev     # 本地预览 http://localhost:5173
npm test             # demo 计算和 NumPy 参考答案对照
npm run docs:build   # 构建，结束前必须跑通
```

改完东西，结束前必须跑 `npm test` 和 `npm run docs:build`，两个都通过才算完成。

## 技术栈和目录

- VitePress 1.x（稳定版，不要升级到 2.0 alpha）。
- `docs/`：页面。`docs/.vitepress/theme/` 是主题和组件，`roadmap.js` 是首页学习地图的数据，`progress.js` 管读者进度（只存浏览器，按目标的原文记，改了 `goals` 的文字旧勾就作废）。
- `demos/<名字>/`：每个交互 demo 一个目录。`math.js` 只做纯计算，`view.js` 只管界面，导出 `mount(el)` 并返回清理函数。demo 不依赖 Vue，由 `Demo.vue` 挂载。
- 第 1 章的 demo 按页分目录（`array-shape`、`indexing`、`masking`），一个 `view.js` 导出 `mounts = { 名字: mount }`，页面里写 `<Demo name="indexing/find" />`。共用的数据和计算在 `demos/shelf/math.js`，界面小工具在 `demos/shelf/dom.js`，样式在 `theme/shelf.css`（都写在 `.nb` 下面）。题目写在 `demos/shelf/cases.json`，`make_reference.py` 会用 NumPy 把每题跑一遍当答案，加题后要重新生成。
- 一章有一个入口页和几个子页：子页列在 `roadmap.js` 的 `children` 里，入口页用 `<SubPages />` 显示。写好一页，把它的 `status` 改成 `done` 并加上 `link`。
- `demos/practice/`（1.7）：读者手写代码，在浏览器里用 Pyodide 跑真的 NumPy。`worker.mjs` 在后台线程里跑，`check.py` 负责对答案，`math.js` 的 `why()` 把报错翻成一句人话。Python 的文件由 `scripts/copy-python.mjs` 从 npm 包和 `vendor/python/` 复制到 `docs/public/py/`（不进仓库）。测试用同一份 `check.py`，加题要补上“写错会怎样”的用例。
- 往回翻：`theme/lookback.js` 和 `Lookback.vue` 会记下读者从哪一段离开，屏幕底下给一个“回到 1.7 刚才的位置”。正文里提到前面讲过的内容，要链接到那一小节（`/01-3-masking#自己列一张单子`），不要只写“1.3 说过”；改了小节标题，测试会提醒哪些链接断了。
- 一章的附录写在 `roadmap.js` 的 `extra` 里，不算读者进度。
- 新 demo 的样式要限定在自己的范围里（`.nb.workshop .xxx`），不要直接写 `.nb .row` 或 `#note` 这种通用的名字，会改到别的图。
- `drafts/`：不上线的旧稿。旧的第 1 页在里面，写 1.5、1.6 时可以取用（`axis`、`flatten`、`ShapeAlign`）。
- `demos/fixtures/numpy-reference.json`：用 `python scripts/make_reference.py` 由 NumPy 生成。新 demo 的计算必须写测试，和 NumPy 的结果对照。
- 部署：push 到 main 后 `.github/workflows/deploy.yml` 自动测试、构建、发布到 GitHub Pages。base 路径由环境变量 `SITE_BASE` 决定，不要写死仓库名。

## 三种语言

中文是原文，由 Kagami 定稿；英语（`docs/en/`）和日语（`docs/ja/`）是机器翻译，每一页顶上由 `MachineNote.vue` 标明，不要去掉。改了中文，英日要一起改，漏了 `npm test` 会报错（`demos/i18n/i18n.test.js`）。但只改正文里的句子、结构没变时，测试查不出来，要自己记得。

- 正文：三份 Markdown 一一对应，组件、`goals` 条数、小节都一样。英日的小节标题写成 `## 标题 {#中文页的锚点}`，站内链接带 `/en`、`/ja`。
- 互动图里的字：代码里照常写中文，外面包 `tr`，比如 `` tr`第 ${r} 层` ``，对照表在 `demos/i18n/en.json` 和 `ja.json`，钥匙是中文原句（空位写成 `{0}`）。写在函数外面的句子不能在那里用 `tr`，等显示时再写 `tr(那句话)`。一句话要整句翻，不要拿几截拼。
- 界面和学习地图的字：组件里用 `const { tr, localLink, roadmap } = useLang()`，对照表在 `theme/locales.json`。
- 站名、页脚这些在 `config.mts` 的 `locales`。
- 用词：书柜 bookcase / 本棚，层 shelf / 段，格 cell / マス；说到香蕉图的层，英语用 row。讲述者一律叫 banana。
- 读者进度三种语言共用，记的是中文页的 `goals` 原文。

## 四条硬规矩

1. 不从外部 CDN 加载任何字体、脚本、样式。需要的库用 npm 装进来打包。公式用 VitePress 自带的构建时渲染。
2. 仓库是公开的：不放个人日程、考试时间等个人信息。
3. 每页写完就能单独上线，不能出现指向不存在页面的链接。
4. 手机屏幕要适配：任何东西都不能把整页撑宽（代码块、表格只能在自己的框里横向滚动）。改完界面要在 390px 宽度下检查。

## 视觉风格

- 默认终端风（深色），日间版在 `:root`。颜色变量都在 `theme/style.css` 顶部，不要在组件里写死颜色。
- 原则：简约、直观、让读者觉得学到了东西。
- 强调色只有两种用途：紫色（#5B47C8）标能点的东西、shape 和学习地图上“正在更新”的部分，黄色标答案。其余用黑、白、灰。例外：书柜里“切两刀”用紫色表示层、蓝色表示格，两刀都切中的是黄色。
- 划重点统一用 `<mark>`，显示成一条黄色下划线。
- 不加漫画风、发光、渐变之类的装饰。唯一的例外是卡通 banana（`public/nana-*.svg`，三个表情：懵、笑、开心），它是 logo、第 1 章讲述者的头像，也是首页学习地图上代表读者进度的角色，别处不要乱放。给读者看的文字里叫它 banana，不要写“你的小香蕉”，有歧义。
- 主线是“一根香蕉学到底”：首页、每节开头和四个阶段的目标都围着香蕉讲。

## 每一页怎么写

- 少写字，多用能直观理解的图。概念自然的一两句带过，容易踩坑的才多讲。
- 读者要带走两样东西：直观的理解，和一句较为严谨的表述。顺序是先看图，再自然地讲，最后用 `<Def>`「严谨地说」给定义。
- 一问接一问：后一个问题从前一个自然引出，有过渡，不跳脱。页尾留一个问题引出下一页。新写法出现之前，先交代它从哪来。
- 每一节的开头固定三步：用香蕉图提一个问题，放一个能玩的小图（`demos/pixel`），再用 `<Brief>` 说“为什么学”和“学完你能”，各一两句。开头问了的，正文里要有答案。
- 每页配「考考我」小测：在图上点或拖，当场告诉对错。
- “先猜再运行”用 `<Guess>`，猜完才显示解释，不要剧透。
- 重点思想：一对方括号就是一步操作，下一步接着上一步的结果做。后面遇到连着写的地方要呼应。
- 名词不能比解释先出现在图里；一张图只讲一件事。
- 方向的颜色全章统一：紫色是往下（层，axis=0），蓝色是往右（格，axis=1），黄色是结果。
- 每道题、每张图都要自带条件：用到的数组长什么样、shape 是多少，写在旁边，不能让读者往回翻。
- 图里出现 shape 时，一律写成 `(3, 4)` 的样子，带括号和逗号，不要拆成单独的方块。
- 三维数组统一画成大书柜里上下套几个小书柜：`(2, 3, 4)` 是 2 个小书柜，每个是一张 `(3, 4)` 的表。不要只靠缝隙分组。
- 第 1 章由 banana（一个 AI）用“我”的口气讲，比喻是带格子的书柜。踩坑的地方用 `<Kagami>` 让他本人插话。
- 结尾用 `<Learned />`，内容来自 frontmatter 的 `goals`，打的勾会让首页的小香蕉往下滑。

## 写作规矩（重要）

- 讲什么、按什么顺序讲，由 Kagami 定。他口述内容，AI 可以直接出优化版，改完告诉他改了什么。
- 他没讲到的内容不要自己加进正文；想加就先提出来。替他本人说的话（`<Kagami>`）必须有笔记依据，并让他过目。
- 发现知识性错误要直说：哪里错、为什么错。

## 排查小提示

- `vitepress preview` 起来以后再重新构建，它不会自动发现新文件，要重启。
- 页面在子路径下（GitHub Pages 是 `/仓库名/`），站内链接用 `withBase()` 或以 `/` 开头的 Markdown 链接，图片放 `docs/public/`。
