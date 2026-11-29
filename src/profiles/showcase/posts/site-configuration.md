---
title: 把演示站换成自己的博客
description: 在自己的内容档案里修改站名、导航按钮、首页背景、链接和分类显示。
pubDate: 2026-11-15
category: 博客搭建
tags: [使用说明, Astro]
---

改站点内容时，打开你自己的档案目录，例如 `personal/`。通常只需要动两个文件：`site.ts` 放站点信息，`links.ts` 放链接。文章继续写在 `posts/`，站点公用图片放在 `images/`。

## 改站名、导航和首页

| 想改什么 | 在 `site.ts` 里找 |
| :--- | :--- |
| 站名、公开域名与作者 | `siteName`、`siteUrl`、`author` |
| 顶栏的页面入口和图标按钮 | `navigation`、`socialLinks` |
| 首页标题区域与背景 | `homeHero` |
| 归档、标签、分类和链接页的背景 | `pageBackdrops` |
| 分类的图标、色调和说明 | `categoryMeta` |

例如，把封面背景存到档案的 `images/hero.webp`，在 `homeHero.background` 里填 `/images/hero.webp`。文章在元数据里填上同名 `category` 后，分类页就会使用 `categoryMeta` 中对应的说明。

## 编辑链接页

在 `links.ts` 的 `linkGroups` 里管理分组，在 `techLinks` 里维护链接。每条链接的 `group` 指向一个分组 ID。`featured: true` 会在链接页使用大卡片样式，`home: true` 会让链接进入首页「常用去处」，首页最多展示三条。

## 在 VS Code 中操作

[TowardsLight 博客扩展](https://github.com/iceforYuri/TowardsLight_extension)可以绑定模板和内容档案。在「站点信息」里编辑基础信息、导航与首页，在「链接管理」里编辑目录分组与链接。保存后打开预览，确认改的是当前站点读取的档案。

> [!TIP] 部署前检查域名
> 在档案的 `siteUrl` 填上公开站点的完整地址，也可以在部署环境里设置 `SITE_URL`。这个值用于生成 RSS、站点地图和 canonical 地址。
