# 给 AI 助手的项目说明

这是 Kagami 的个人网站「零基础学 AI 底层」：用费曼学习法，把 ai-foundation 仓库里学过的东西重新讲给零基础的读者听。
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
- 强调色只有两种用途：紫色（#5B47C8）标能点的东西和 shape，黄色标答案。其余用黑、白、灰。
- 不加漫画风、发光、渐变之类的装饰。

## 每一页的结构

1. 读完这页你能……（frontmatter 里的 `goals`，用 `<Goals />` 显示）
2. 从一个问题开始（`<Kicker>问题 1</Kicker>` + 标题）
3. 先猜（`<Predict>` 或 demo 里的预测）
4. 看结果（`<Demo>`）
5. 为什么（讲解配图）
6. 总结成规则
7. 我踩过的坑（`<Pitfall>`）
8. 自检（`<Spoiler>` 黑幕）
9. 这一页你学会了（`<Learned />`，和 goals 对应）
10. 留给下一页的问题（`<NextQuestion>`，引出下一页）

一页里可以有两三轮"问题 → 猜 → 看 → 为什么"，后一个问题要从前一个自然引出。组件用法见 README。

## 写作规矩（重要）

- 讲解正文、踩坑、自检答案都由 Kagami 自己写，这是费曼学习法的核心。AI 不要替他写正文，也不要把 `<Draft>` 待写框替换成自己写的内容。
- AI 可以做的：指出知识性错误、搭页面结构、做 demo 和组件、修 bug、调样式。
- 指出错误时只说哪里错、为什么错，改法让他自己决定。

## 排查小提示

- `vitepress preview` 起来以后再重新构建，它不会自动发现新文件，要重启。
- 页面在子路径下（GitHub Pages 是 `/仓库名/`），站内链接用 `withBase()` 或以 `/` 开头的 Markdown 链接，图片放 `docs/public/`。
