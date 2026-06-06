# 个人知识日报博客 — 设计文档

> 日期：2026-06-06 | 状态：待实现

## 概述

搭建个人知识日报博客。每天与 AI 对话学到的知识，通过半自动方式（说"写日报"→AI 提炼生成 markdown）沉淀为文章，部署到 GitHub Pages。

---

## 技术栈

| 层 | 选型 |
|----|------|
| 框架 | Vue 3 + TypeScript |
| 构建 | Vite |
| 路由 | Vue Router 4 |
| Markdown | marked (渲染正文) + front-matter (解析元数据) |
| 样式 | 原生 CSS + CSS 变量，极简风 |
| 存储 | 纯 Markdown 文件 (`posts/` 目录) |
| 部署 | GitHub Pages + GitHub Actions |

---

## 功能清单

- 文章列表首页（按日期倒序）
- 文章详情页（markdown 渲染）
- 标签系统（按标签筛选文章）
- 日期归档页（按年月分组 + 日历热力图）
- 关于页（作者介绍）
- 每篇文章显示作者、日期、标签、摘要
- 无评论

---

## 项目结构

```
blog/
├── posts/                          ← Markdown 文章源文件
│   └── 2026-06-06-hello-world.md
├── scripts/
│   └── build-posts.mjs             ← 构建前扫描 posts/，生成索引 JSON
├── src/
│   ├── App.vue
│   ├── main.ts
│   ├── router/
│   │   └── index.ts
│   ├── views/
│   │   ├── HomeView.vue            ← 文章列表首页
│   │   ├── PostView.vue            ← 文章详情
│   │   ├── ArchiveView.vue         ← 日期归档 + 日历
│   │   └── AboutView.vue           ← 关于页
│   ├── components/
│   │   ├── PostCard.vue            ← 文章卡片
│   │   ├── TagBadge.vue            ← 标签
│   │   ├── CalendarWidget.vue      ← 日历组件
│   │   └── PostLayout.vue          ← 文章详情布局
│   ├── utils/
│   │   ├── posts.ts                ← 加载/查询 posts.json
│   │   └── markdown.ts             ← markdown 渲染
│   └── styles/
│       └── main.css
├── public/
│   ├── data/
│   │   └── posts.json              ← 构建脚本生成（索引）
│   └── posts/                      ← 构建时复制 markdown 文件
├── index.html
├── vite.config.ts
├── tsconfig.json
├── package.json
└── .github/
    └── workflows/
        └── deploy.yml
```

---

## 组件树

```
App.vue
 ├─ Header (logo + nav)
 └─ RouterView
     ├─ HomeView          → PostCard[] + TagBadge[]
     ├─ PostView          → PostLayout (fetch .md → marked 渲染)
     ├─ ArchiveView       → CalendarWidget + 年月分组列表
     └─ AboutView         → 静态内容
```

---

## 数据流

```
posts/*.md                          ← 用户编写的 markdown 源文件
    ↓ build-posts.mjs
public/data/posts.json              ← 构建时生成（元数据索引）
public/posts/*.md                   ← 构建时复制（正文）
    ↓ 运行时 fetch
Vue 组件                            ← 列表查 posts.json，详情 fetch .md
```

---

## Markdown 文件格式

```markdown
---
title: Vue 3 Composition API 上手笔记
date: 2026-06-06
tags:
  - Vue
  - 前端
author: 32737
summary: 今天学到的 Composition API 核心用法
---

## 正文开始
```

文件命名规则：`YYYY-MM-DD-{slug}.md`

---

## 路由

| 路径 | 视图 | 说明 |
|------|------|------|
| `/` | HomeView | 文章列表，按日期倒序 |
| `/post/:slug` | PostView | 文章详情 |
| `/tag/:tag` | HomeView | 按标签筛选 |
| `/archive` | ArchiveView | 日历 + 年月归档 |
| `/about` | AboutView | 关于页 |

---

## 构建脚本逻辑

```
1. 扫描 posts/ 下所有 .md
2. 解析 frontmatter (front-matter 库)
3. 从文件名提取 slug
4. 验证必填字段 (title, date)
5. 按日期倒序排列
6. 输出 public/data/posts.json
7. 复制 posts/*.md → public/posts/
```

---

## 样式方向

极简风：黑白灰主色调，大留白，内容区 max-width 680px，系统字体栈，代码块浅灰背景，响应式适配移动端。

---

## 部署

Git 仓库：blog（新建）
分支：main → gh-pages
触发：push main → GitHub Actions → npm ci → 构建 → deploy gh-pages

---

## 不含功能

- 评论系统
- RSS
- 搜索
- 后台/数据库
- 用户登录
