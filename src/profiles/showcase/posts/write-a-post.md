---
title: 从这里开始写博客
description: 建一份独立内容档案，写好第一篇 Markdown，再用本地预览检查发布效果。
pubDate: 2026-11-19
category: 博客搭建
tags: [使用说明, 写作, Markdown]
cover: image/write-a-post/cover.webp
coverAlt: 暖光里摊开的笔记本，象牙白与赭色的抽象油画
featured: true
---

这是 TowardsLight 的演示站。想用它写自己的博客，可以先在本地建一个档案，再发布一篇短文。标题、摘要和分类会随文章进入首页、归档和 RSS。

## 建一份自己的档案

在[模板仓库](https://github.com/iceforYuri/TowardsLight)根目录安装依赖，然后运行：

```bash
npm install
npm run new-profile -- personal
npm run dev
```

首次创建后，`personal/` 里的 `site.ts`、`links.ts`、`posts/` 和 `images/` 分别存放站点信息、链接、文章和公共图片。在根目录有 `personal/site.ts` 时，本地预览会自动读取它。已有独立内容仓库时，可以用 `SITE_PROFILE_DIR` 显式指定其目录。

## 写第一篇文章

在档案的 `posts/` 下新建 `hello.md`，填好 YAML 元数据，再从二级标题开始写正文。文件名对应文章路径 `/posts/hello`。

```yaml
---
title: 我的第一篇文章
description: 记下为什么开始写这个博客。
pubDate: 2026-11-19
category: 随笔
tags: [写作, 日常]
draft: true
---
```

### 加一张封面或插图

把图片放到 `posts/image/hello/`。封面在元数据里写 `cover: image/hello/cover.webp`，用 `coverAlt` 描述画面。正文图可以写成 `![图片描述](image/hello/detail.webp)`。纯文字文章省略封面字段即可。

> [!TIP] 首页精选
> 给想推荐的文章加上 `featured: true`，首页最多展示三篇。精选文章在首页近期列表中不会重复出现。

## 预览和发布

`npm run dev` 提供本地预览。写完将 `draft` 改为 `false`，再执行 `npm run frontmatter:check` 和 `npm run build`。构建产物在 `dist/`，可以交给静态托管平台。

想在 VS Code 里完成同一套流程，可以使用 [TowardsLight 博客扩展](https://github.com/iceforYuri/TowardsLight_extension)，在侧栏编辑文章属性、插图和预览。
