---
title: 代码、表格与公式
description: 从一个最小构建检查出发，展示代码高亮、可滚动表格、KaTeX 公式和 Mermaid 流程图。
pubDate: 2026-11-17
category: 前端
tags: [Markdown, 排版, Astro]
cover: image/code-highlight-gallery/cover.webp
coverAlt: 钢蓝色工作台上落下一束暖光，带刮擦方格的抽象油画
featured: true
---

一份技术笔记可以同时放命令、结果和原理。这篇用发布前的几项检查展示它们在页面里的区别。

## 代码与命令

围栏后写明语言，例如 `bash` 或 `ts`。代码块会显示语言标记，并提供复制按钮。

```bash
npm run frontmatter:check
npm run build
```

```ts
type Post = { title: string; draft?: boolean };

function publishedTitles(posts: Post[]): string[] {
  return posts.filter((post) => !post.draft).map((post) => post.title);
}
```

## 用表格记录检查结果

下面是四项示例检查。窄屏上可以在表格区域内横向滑动。

| 检查项 | 执行阶段 | 预期结果 | 失败时先看 |
| :--- | :--- | :--- | :--- |
| 文章元数据 | 提交前 | 必填字段存在且日期可解析 | Markdown 顶部的 YAML |
| 封面与插图 | 本地预览 | 文章页的封面和正文图加载成功 | 引用路径与文件名大小写 |
| 草稿状态 | 生成文章列表 | 草稿不会出现在 RSS 与归档里 | 文章的 `draft` 字段 |
| 页面构建 | 部署前 | 静态输出生成到 `dist/` | 终端第一条报错 |

## 用公式表达一个判断

若一共检查 $n$ 项，第 $i$ 项的结果为 $x_i$，通过记为 $1$，失败记为 $0$。通过率就是：

$$
\mathrm{PassRate} = \frac{1}{n}\sum_{i=1}^{n}x_i, \qquad n > 0.
$$

## 用流程图展示先后顺序

流程图旁的按钮可以切换图形和源码。构建环境没有安装 Playwright Chromium 时，页面会保留 Mermaid 源码。

```mermaid
flowchart LR
  Draft[Markdown] --> Check[Check metadata]
  Check --> Preview[Preview and build]
  Preview --> Publish[Publish]
```
