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
- `drafts/`：不上线的旧稿。旧的第 1 页在里面，写 1.5、1.6 时可以取用（`axis`、`flatten`、`ShapeAlign`）。
- `demos/fixtures/numpy-reference.json`：用 `python scripts/make_reference.py` 由 NumPy 生成。新 demo 的计算必须写测试，和 NumPy 的结果对照。
- 部署：push 到 main 后 `.github/workflows/deploy.yml` 自动测试、构建、发布到 GitHub Pages。base 路径由环境变量 `SITE_BASE` 决定，不要写死仓库名。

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
- 第 1 章由 banana（一个 AI）用“我”的口气讲，比喻是带格子的书柜。踩坑的地方用 `<Kagami>` 让他本人插话。
- 结尾用 `<Learned />`，内容来自 frontmatter 的 `goals`，打的勾会让首页的小香蕉往下滑。

## 写作规矩（重要）

- 讲什么、按什么顺序讲，由 Kagami 定。他口述内容，AI 可以直接出优化版，改完告诉他改了什么。
- 他没讲到的内容不要自己加进正文；想加就先提出来。替他本人说的话（`<Kagami>`）必须有笔记依据，并让他过目。
- 发现知识性错误要直说：哪里错、为什么错。

## 排查小提示

- `vitepress preview` 起来以后再重新构建，它不会自动发现新文件，要重启。
- 页面在子路径下（GitHub Pages 是 `/仓库名/`），站内链接用 `withBase()` 或以 `/` 开头的 Markdown 链接，图片放 `docs/public/`。
