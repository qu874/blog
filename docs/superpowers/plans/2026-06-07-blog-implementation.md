# 个人知识日报博客 — 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 搭建一个 Vue 3 + Vite 的极简知识日报博客，Markdown 文件驱动，部署到 GitHub Pages。

**Architecture:** 构建脚本扫描 `posts/` 目录，提取 frontmatter 生成 `posts.json` 索引并复制 md 文件到 public。运行时 Vue 组件加载索引渲染列表，fetch md 文件渲染正文。Vue Router 管理路由。

**Tech Stack:** Vue 3 + TypeScript + Vite + Vue Router 4 + marked + front-matter + GitHub Pages

---

### Task 1: 项目脚手架

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `src/vite-env.d.ts`

- [ ] **Step 1: 创建 package.json**

```json
{
  "name": "blog",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "node scripts/build-posts.mjs && vue-tsc --noEmit && vite build",
    "preview": "vite preview",
    "posts": "node scripts/build-posts.mjs"
  },
  "dependencies": {
    "marked": "^15.0.0",
    "vue": "^3.5.0",
    "vue-router": "^4.5.0"
  },
  "devDependencies": {
    "@types/node": "^22.0.0",
    "@vitejs/plugin-vue": "^5.2.0",
    "front-matter": "^4.0.2",
    "typescript": "~5.7.0",
    "vite": "^6.3.0",
    "vue-tsc": "^2.2.0"
  }
}
```

- [ ] **Step 2: 创建 index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>32737 的知识日报</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

- [ ] **Step 3: 创建 vite.config.ts**

```ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  base: './'
})
```

- [ ] **Step 4: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "jsx": "preserve",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,
    "noEmit": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src/**/*.ts", "src/**/*.d.ts", "src/**/*.tsx", "src/**/*.vue"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 5: 创建 tsconfig.node.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["vite.config.ts", "scripts/**/*.mjs"]
}
```

- [ ] **Step 6: 创建 src/vite-env.d.ts**

```ts
/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}
```

- [ ] **Step 7: 安装依赖**

Run: `npm install`

- [ ] **Step 8: 提交**

```bash
git add package.json package-lock.json index.html vite.config.ts tsconfig.json tsconfig.node.json src/vite-env.d.ts
git commit -m "feat: project scaffolding"
```

---

### Task 2: 类型定义

**Files:**
- Create: `src/types.ts`

- [ ] **Step 1: 创建类型文件**

```ts
export interface PostMeta {
  slug: string
  title: string
  date: string
  tags: string[]
  author: string
  summary: string
  path: string
}

export interface PostGroup {
  year: number
  month: number
  posts: PostMeta[]
}

export interface CalendarDay {
  date: string
  count: number
}
```

- [ ] **Step 2: 提交**

```bash
git add src/types.ts
git commit -m "feat: add type definitions"
```

---

### Task 3: 构建脚本

**Files:**
- Create: `scripts/build-posts.mjs`

- [ ] **Step 1: 创建构建脚本**

```js
import { readdirSync, readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import fm from 'front-matter'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')
const postsDir = join(root, 'posts')
const publicDataDir = join(root, 'public', 'data')
const publicPostsDir = join(root, 'public', 'posts')

if (!existsSync(postsDir)) {
  console.log('posts/ directory does not exist, creating...')
  mkdirSync(postsDir, { recursive: true })
}

const files = readdirSync(postsDir).filter(f => f.endsWith('.md'))

if (files.length === 0) {
  console.log('No posts found, generating empty index.')
  mkdirSync(publicDataDir, { recursive: true })
  writeFileSync(join(publicDataDir, 'posts.json'), '[]')
  process.exit(0)
}

const posts = files.map(filename => {
  const content = readFileSync(join(postsDir, filename), 'utf-8')
  const { attributes, body } = fm(content)

  const dateMatch = filename.match(/^(\d{4}-\d{2}-\d{2})-(.+)\.md$/)
  const dateFromFile = dateMatch ? dateMatch[1] : null
  const slugFromFile = dateMatch ? dateMatch[2] : filename.replace(/\.md$/, '')

  return {
    slug: attributes.slug || slugFromFile,
    title: attributes.title || slugFromFile,
    date: attributes.date || dateFromFile || '',
    tags: Array.isArray(attributes.tags) ? attributes.tags : [],
    author: attributes.author || '32737',
    summary: attributes.summary || '',
    path: `posts/${filename}`
  }
})

// 按日期倒序
posts.sort((a, b) => b.date.localeCompare(a.date))

// 写索引
mkdirSync(publicDataDir, { recursive: true })
writeFileSync(join(publicDataDir, 'posts.json'), JSON.stringify(posts, null, 2))

// 复制 markdown 文件
if (existsSync(publicPostsDir)) {
  rmSync(publicPostsDir, { recursive: true })
}
mkdirSync(publicPostsDir, { recursive: true })
files.forEach(f => {
  cpSync(join(postsDir, f), join(publicPostsDir, f))
})

console.log(`Built index with ${posts.length} post(s).`)
```

- [ ] **Step 2: 验证脚本可运行**

Run: `node scripts/build-posts.mjs`
Expected: "posts/ directory does not exist, creating..." 然后 "No posts found, generating empty index."

- [ ] **Step 3: 提交**

```bash
git add scripts/build-posts.mjs
git commit -m "feat: add build script for post indexing"
```

---

### Task 4: 工具函数

**Files:**
- Create: `src/utils/markdown.ts`
- Create: `src/utils/posts.ts`

- [ ] **Step 1: 创建 markdown 工具**

```ts
import { marked } from 'marked'

export function renderMarkdown(raw: string): string {
  return marked.parse(raw) as string
}
```

- [ ] **Step 2: 创建 posts 工具**

```ts
import type { PostMeta, PostGroup, CalendarDay } from '@/types'

let cachedPosts: PostMeta[] | null = null

export async function loadPosts(): Promise<PostMeta[]> {
  if (cachedPosts) return cachedPosts
  const resp = await fetch(`${import.meta.env.BASE_URL}data/posts.json`)
  cachedPosts = await resp.json()
  return cachedPosts!
}

export async function getPostBySlug(slug: string): Promise<PostMeta | undefined> {
  const posts = await loadPosts()
  return posts.find(p => p.slug === slug)
}

export async function getPostsByTag(tag: string): Promise<PostMeta[]> {
  const posts = await loadPosts()
  return posts.filter(p => p.tags.includes(tag))
}

export async function getAllTags(): Promise<string[]> {
  const posts = await loadPosts()
  const set = new Set<string>()
  posts.forEach(p => p.tags.forEach(t => set.add(t)))
  return [...set].sort()
}

export async function getPostGroups(): Promise<PostGroup[]> {
  const posts = await loadPosts()
  const map = new Map<string, PostMeta[]>()
  posts.forEach(p => {
    const [y, m] = p.date.split('-')
    const key = `${y}-${m}`
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(p)
  })
  return [...map.entries()]
    .map(([key, posts]) => {
      const [y, m] = key.split('-')
      return { year: +y, month: +m, posts }
    })
    .sort((a, b) => b.year - a.year || b.month - a.month)
}

export async function getCalendarData(year: number, month: number): Promise<CalendarDay[]> {
  const posts = await loadPosts()
  const countMap = new Map<string, number>()
  posts.forEach(p => {
    if (p.date.startsWith(`${year}-${String(month).padStart(2, '0')}`)) {
      countMap.set(p.date, (countMap.get(p.date) || 0) + 1)
    }
  })
  return [...countMap.entries()].map(([date, count]) => ({ date, count }))
}
```

- [ ] **Step 3: 提交**

```bash
git add src/utils/markdown.ts src/utils/posts.ts
git commit -m "feat: add markdown and posts utility functions"
```

---

### Task 5: 路由

**Files:**
- Create: `src/router/index.ts`

- [ ] **Step 1: 创建路由**

```ts
import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue')
    },
    {
      path: '/post/:slug',
      name: 'post',
      component: () => import('@/views/PostView.vue')
    },
    {
      path: '/tag/:tag',
      name: 'tag',
      component: () => import('@/views/HomeView.vue')
    },
    {
      path: '/archive',
      name: 'archive',
      component: () => import('@/views/ArchiveView.vue')
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('@/views/AboutView.vue')
    }
  ]
})

export default router
```

- [ ] **Step 2: 提交**

```bash
git add src/router/index.ts
git commit -m "feat: add vue router configuration"
```

---

### Task 6: 全局样式

**Files:**
- Create: `src/styles/main.css`

- [ ] **Step 1: 创建全局样式**

```css
:root {
  --color-bg: #fafafa;
  --color-surface: #ffffff;
  --color-text: #1a1a1a;
  --color-text-secondary: #6b7280;
  --color-border: #e5e7eb;
  --color-accent: #374151;
  --color-link: #2563eb;
  --color-code-bg: #f3f4f6;
  --max-width: 680px;
  --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  --font-mono: "SF Mono", "Fira Code", "Consolas", monospace;
}

*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  font-size: 16px;
  -webkit-font-smoothing: antialiased;
}

body {
  font-family: var(--font-sans);
  background: var(--color-bg);
  color: var(--color-text);
  line-height: 1.75;
}

a {
  color: var(--color-link);
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
}

img {
  max-width: 100%;
}

pre {
  background: var(--color-code-bg);
  padding: 1rem;
  border-radius: 6px;
  overflow-x: auto;
  font-family: var(--font-mono);
  font-size: 0.875rem;
  line-height: 1.6;
}

code {
  font-family: var(--font-mono);
  font-size: 0.875em;
  background: var(--color-code-bg);
  padding: 0.125em 0.375em;
  border-radius: 4px;
}

pre code {
  background: none;
  padding: 0;
}

blockquote {
  border-left: 3px solid var(--color-border);
  padding-left: 1rem;
  color: var(--color-text-secondary);
  margin: 1rem 0;
}

.container {
  max-width: var(--max-width);
  margin: 0 auto;
  padding: 0 1.25rem;
}

@media (max-width: 640px) {
  html { font-size: 15px; }
}
```

- [ ] **Step 2: 提交**

```bash
git add src/styles/main.css
git commit -m "feat: add global styles"
```

---

### Task 7: 基础组件 (TagBadge, PostCard)

**Files:**
- Create: `src/components/TagBadge.vue`
- Create: `src/components/PostCard.vue`

- [ ] **Step 1: 创建 TagBadge.vue**

```vue
<template>
  <router-link :to="`/tag/${tag}`" class="tag-badge">{{ tag }}</router-link>
</template>

<script setup lang="ts">
defineProps<{ tag: string }>()
</script>

<style scoped>
.tag-badge {
  display: inline-block;
  font-size: 0.75rem;
  color: var(--color-text-secondary);
  background: var(--color-code-bg);
  padding: 0.125em 0.625em;
  border-radius: 999px;
  text-decoration: none;
}

.tag-badge:hover {
  color: var(--color-link);
  text-decoration: none;
}
</style>
```

- [ ] **Step 2: 创建 PostCard.vue**

```vue
<template>
  <article class="post-card">
    <time class="post-date">{{ post.date }}</time>
    <h2 class="post-title">
      <router-link :to="`/post/${post.slug}`">{{ post.title }}</router-link>
    </h2>
    <p class="post-summary">{{ post.summary }}</p>
    <div class="post-meta">
      <span class="post-author">{{ post.author }}</span>
      <span class="post-tags">
        <TagBadge v-for="tag in post.tags" :key="tag" :tag="tag" />
      </span>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { PostMeta } from '@/types'
import TagBadge from './TagBadge.vue'

defineProps<{ post: PostMeta }>()
</script>

<style scoped>
.post-card {
  padding: 1.5rem 0;
  border-bottom: 1px solid var(--color-border);
}

.post-date {
  font-size: 0.875rem;
  color: var(--color-text-secondary);
}

.post-title {
  font-size: 1.25rem;
  margin: 0.25rem 0 0.5rem;
}

.post-title a {
  color: var(--color-text);
}

.post-title a:hover {
  color: var(--color-link);
  text-decoration: none;
}

.post-summary {
  color: var(--color-text-secondary);
  font-size: 0.9375rem;
  margin-bottom: 0.75rem;
}

.post-meta {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.post-author {
  font-size: 0.8125rem;
  color: var(--color-text-secondary);
}

.post-tags {
  display: flex;
  gap: 0.375rem;
  flex-wrap: wrap;
}
</style>
```

- [ ] **Step 3: 提交**

```bash
git add src/components/TagBadge.vue src/components/PostCard.vue
git commit -m "feat: add TagBadge and PostCard components"
```

---

### Task 8: CalendarWidget 组件

**Files:**
- Create: `src/components/CalendarWidget.vue`

- [ ] **Step 1: 创建 CalendarWidget.vue**

```vue
<template>
  <div class="calendar-widget">
    <div class="calendar-header">
      <button @click="prevMonth">&larr;</button>
      <span>{{ year }} 年 {{ month }} 月</span>
      <button @click="nextMonth">&rarr;</button>
    </div>
    <div class="calendar-grid">
      <div class="day-label" v-for="d in dayLabels" :key="d">{{ d }}</div>
      <div
        v-for="day in days"
        :key="day.key"
        class="day-cell"
        :class="{
          'is-today': day.isToday,
          'has-post': day.hasPost,
          'is-other-month': !day.isCurrentMonth
        }"
        @click="day.hasPost ? selectDate(day.date) : undefined"
      >
        <span class="day-num">{{ day.num }}</span>
        <span v-if="day.hasPost" class="day-dot"></span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { CalendarDay } from '@/types'

const props = defineProps<{
  calendarDays: CalendarDay[]
}>()

const emit = defineEmits<{
  selectDate: [date: string]
}>()

const dayLabels = ['日', '一', '二', '三', '四', '五', '六']

const today = new Date()
const currentYear = ref(today.getFullYear())
const currentMonth = ref(today.getMonth() + 1)

const year = computed(() => currentYear.value)
const month = computed(() => currentMonth.value)

const postDates = computed(() => new Set(props.calendarDays.map(d => d.date)))

const days = computed(() => {
  const firstDay = new Date(year.value, month.value - 1, 1)
  const lastDay = new Date(year.value, month.value, 0)
  const startDow = firstDay.getDay()
  const totalDays = lastDay.getDate()

  const prevLastDay = new Date(year.value, month.value - 1, 0).getDate()
  const result = []

  // 上个月的填充日期
  for (let i = startDow - 1; i >= 0; i--) {
    const d = prevLastDay - i
    const dateStr = `${year.value}-${String(month.value - 1 || 12).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    result.push({
      key: `prev-${d}`,
      num: d,
      date: dateStr,
      isCurrentMonth: false,
      isToday: false,
      hasPost: postDates.value.has(dateStr)
    })
  }

  // 当前月
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  for (let d = 1; d <= totalDays; d++) {
    const dateStr = `${year.value}-${String(month.value).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    result.push({
      key: `cur-${d}`,
      num: d,
      date: dateStr,
      isCurrentMonth: true,
      isToday: dateStr === todayStr,
      hasPost: postDates.value.has(dateStr)
    })
  }

  // 下个月的填充日期
  const remaining = 7 - (result.length % 7)
  if (remaining < 7) {
    for (let d = 1; d <= remaining; d++) {
      const dateStr = `${year.value}-${String(month.value + 1 > 12 ? 1 : month.value + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      result.push({
        key: `next-${d}`,
        num: d,
        date: dateStr,
        isCurrentMonth: false,
        isToday: false,
        hasPost: postDates.value.has(dateStr)
      })
    }
  }

  return result
})

function prevMonth() {
  if (currentMonth.value === 1) {
    currentYear.value--
    currentMonth.value = 12
  } else {
    currentMonth.value--
  }
}

function nextMonth() {
  if (currentMonth.value === 12) {
    currentYear.value++
    currentMonth.value = 1
  } else {
    currentMonth.value++
  }
}

function selectDate(date: string) {
  emit('selectDate', date)
}
</script>

<style scoped>
.calendar-widget {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 2rem;
}

.calendar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
  font-weight: 600;
}

.calendar-header button {
  background: none;
  border: 1px solid var(--color-border);
  border-radius: 4px;
  padding: 0.25rem 0.75rem;
  cursor: pointer;
  font-size: 0.875rem;
}

.calendar-header button:hover {
  background: var(--color-code-bg);
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
  text-align: center;
}

.day-label {
  font-size: 0.75rem;
  color: var(--color-text-secondary);
  padding: 0.25rem 0;
}

.day-cell {
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 0.8125rem;
  border-radius: 4px;
  cursor: default;
}

.day-cell.has-post {
  cursor: pointer;
}

.day-cell.has-post:hover {
  background: var(--color-code-bg);
}

.day-cell.is-other-month {
  color: var(--color-border);
}

.day-cell.is-today {
  font-weight: 700;
  color: var(--color-link);
}

.day-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--color-link);
  margin-top: 1px;
}
</style>
```

- [ ] **Step 2: 提交**

```bash
git add src/components/CalendarWidget.vue
git commit -m "feat: add CalendarWidget component"
```

---

### Task 9: PostLayout 组件

**Files:**
- Create: `src/components/PostLayout.vue`

- [ ] **Step 1: 创建 PostLayout.vue**

```vue
<template>
  <article class="post-layout">
    <header class="post-header">
      <h1>{{ title }}</h1>
      <div class="post-info">
        <time>{{ date }}</time>
        <span class="sep">·</span>
        <span>{{ author }}</span>
      </div>
      <div class="post-tags" v-if="tags.length">
        <TagBadge v-for="tag in tags" :key="tag" :tag="tag" />
      </div>
    </header>
    <div class="post-body" v-html="content"></div>
  </article>
</template>

<script setup lang="ts">
import TagBadge from './TagBadge.vue'

defineProps<{
  title: string
  date: string
  author: string
  tags: string[]
  content: string
}>()
</script>

<style scoped>
.post-layout {
  padding: 2rem 0;
}

.post-header {
  margin-bottom: 2rem;
}

.post-header h1 {
  font-size: 1.75rem;
  line-height: 1.4;
  margin-bottom: 0.5rem;
}

.post-info {
  font-size: 0.875rem;
  color: var(--color-text-secondary);
  margin-bottom: 0.75rem;
}

.sep {
  margin: 0 0.5rem;
}

.post-tags {
  display: flex;
  gap: 0.375rem;
  flex-wrap: wrap;
}

.post-body {
  font-size: 1rem;
}

.post-body :deep(h2) {
  font-size: 1.375rem;
  margin: 2rem 0 0.75rem;
}

.post-body :deep(h3) {
  font-size: 1.125rem;
  margin: 1.5rem 0 0.5rem;
}

.post-body :deep(p) {
  margin: 0.75rem 0;
}

.post-body :deep(ul),
.post-body :deep(ol) {
  padding-left: 1.5rem;
  margin: 0.5rem 0;
}

.post-body :deep(li) {
  margin: 0.25rem 0;
}

.post-body :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 1rem 0;
}

.post-body :deep(th),
.post-body :deep(td) {
  border: 1px solid var(--color-border);
  padding: 0.5rem 0.75rem;
  text-align: left;
}

.post-body :deep(th) {
  background: var(--color-code-bg);
  font-weight: 600;
}
</style>
```

- [ ] **Step 2: 提交**

```bash
git add src/components/PostLayout.vue
git commit -m "feat: add PostLayout component"
```

---

### Task 10: App.vue 和 main.ts

**Files:**
- Create: `src/App.vue`
- Create: `src/main.ts`

- [ ] **Step 1: 创建 App.vue**

```vue
<template>
  <div class="app">
    <header class="site-header">
      <div class="container header-inner">
        <router-link to="/" class="site-logo">32737 的知识日报</router-link>
        <nav class="site-nav">
          <router-link to="/archive">归档</router-link>
          <router-link to="/about">关于</router-link>
        </nav>
      </div>
    </header>
    <main class="container">
      <router-view />
    </main>
    <footer class="site-footer">
      <div class="container">
        <p>&copy; {{ year }} 32737</p>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
const year = new Date().getFullYear()
</script>

<style scoped>
.site-header {
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  padding: 1rem 0;
  position: sticky;
  top: 0;
  z-index: 10;
}

.header-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.site-logo {
  font-weight: 700;
  font-size: 1.125rem;
  color: var(--color-text);
}

.site-logo:hover {
  text-decoration: none;
}

.site-nav {
  display: flex;
  gap: 1.25rem;
}

.site-nav a {
  font-size: 0.9375rem;
  color: var(--color-text-secondary);
}

.site-nav a:hover,
.site-nav a.router-link-exact-active {
  color: var(--color-text);
  text-decoration: none;
}

main {
  min-height: calc(100vh - 140px);
  padding-top: 1.5rem;
  padding-bottom: 3rem;
}

.site-footer {
  border-top: 1px solid var(--color-border);
  padding: 1.5rem 0;
  text-align: center;
  font-size: 0.8125rem;
  color: var(--color-text-secondary);
}
</style>
```

- [ ] **Step 2: 创建 main.ts**

```ts
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './styles/main.css'

const app = createApp(App)
app.use(router)
app.mount('#app')
```

- [ ] **Step 3: 提交**

```bash
git add src/App.vue src/main.ts
git commit -m "feat: add App shell and main entry"
```

---

### Task 11: HomeView

**Files:**
- Create: `src/views/HomeView.vue`

- [ ] **Step 1: 创建 HomeView.vue**

```vue
<template>
  <div class="home">
    <div v-if="tagFilter" class="tag-filter-info">
      标签：<strong>{{ tagFilter }}</strong>
      <router-link to="/" class="clear-filter">× 清除</router-link>
    </div>
    <PostCard v-for="post in posts" :key="post.slug" :post="post" />
    <div v-if="loading" class="loading">加载中...</div>
    <div v-if="!loading && posts.length === 0" class="empty">暂无文章</div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import type { PostMeta } from '@/types'
import { loadPosts, getPostsByTag } from '@/utils/posts'
import PostCard from '@/components/PostCard.vue'

const route = useRoute()
const posts = ref<PostMeta[]>([])
const loading = ref(true)
const tagFilter = ref<string | null>(null)

async function fetchPosts() {
  loading.value = true
  const tag = route.params.tag as string | undefined
  tagFilter.value = tag || null

  if (tag) {
    posts.value = await getPostsByTag(tag)
  } else {
    posts.value = await loadPosts()
  }
  loading.value = false
}

onMounted(fetchPosts)
watch(() => route.params.tag, fetchPosts)
</script>

<style scoped>
.tag-filter-info {
  padding: 0.75rem 1rem;
  background: var(--color-code-bg);
  border-radius: 6px;
  margin-bottom: 1rem;
  font-size: 0.9375rem;
}

.clear-filter {
  margin-left: 0.5rem;
  font-size: 0.875rem;
}

.loading,
.empty {
  text-align: center;
  padding: 3rem 0;
  color: var(--color-text-secondary);
}
</style>
```

- [ ] **Step 2: 提交**

```bash
git add src/views/HomeView.vue
git commit -m "feat: add HomeView with tag filtering"
```

---

### Task 12: PostView

**Files:**
- Create: `src/views/PostView.vue`

- [ ] **Step 1: 创建 PostView.vue**

```vue
<template>
  <div class="post-view">
    <div v-if="loading" class="loading">加载中...</div>
    <div v-else-if="!post" class="empty">文章不存在</div>
    <PostLayout v-else :title="post.title" :date="post.date" :author="post.author" :tags="post.tags" :content="html" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { getPostBySlug } from '@/utils/posts'
import { renderMarkdown } from '@/utils/markdown'
import type { PostMeta } from '@/types'
import PostLayout from '@/components/PostLayout.vue'

const route = useRoute()
const post = ref<PostMeta | undefined>(undefined)
const html = ref('')
const loading = ref(true)

async function fetchPost() {
  loading.value = true
  const slug = route.params.slug as string
  post.value = await getPostBySlug(slug)

  if (post.value) {
    const resp = await fetch(`${import.meta.env.BASE_URL}${post.value.path}`)
    const raw = await resp.text()
    // 去掉 frontmatter
    const content = raw.replace(/^---[\s\S]*?---\n*/, '')
    html.value = renderMarkdown(content)
  }

  loading.value = false
}

onMounted(fetchPost)
watch(() => route.params.slug, fetchPost)
</script>

<style scoped>
.loading,
.empty {
  text-align: center;
  padding: 3rem 0;
  color: var(--color-text-secondary);
}
</style>
```

- [ ] **Step 2: 提交**

```bash
git add src/views/PostView.vue
git commit -m "feat: add PostView with markdown rendering"
```

---

### Task 13: ArchiveView

**Files:**
- Create: `src/views/ArchiveView.vue`

- [ ] **Step 1: 创建 ArchiveView.vue**

```vue
<template>
  <div class="archive">
    <h1>归档</h1>
    <CalendarWidget :calendarDays="calendarDays" @selectDate="goToDate" />
    <div v-if="loading" class="loading">加载中...</div>
    <div v-else>
      <section v-for="group in groups" :key="`${group.year}-${group.month}`" class="archive-group">
        <h2>{{ group.year }} 年 {{ group.month }} 月</h2>
        <ul>
          <li v-for="post in group.posts" :key="post.slug">
            <time>{{ post.date }}</time>
            <router-link :to="`/post/${post.slug}`">{{ post.title }}</router-link>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { PostGroup, CalendarDay } from '@/types'
import { getPostGroups, getCalendarData } from '@/utils/posts'
import CalendarWidget from '@/components/CalendarWidget.vue'

const groups = ref<PostGroup[]>([])
const calendarDays = ref<CalendarDay[]>([])
const loading = ref(true)

onMounted(async () => {
  groups.value = await getPostGroups()
  const now = new Date()
  calendarDays.value = await getCalendarData(now.getFullYear(), now.getMonth() + 1)
  loading.value = false
})

function goToDate(date: string) {
  const slug = document.querySelector(`a[href*="${date}"]`)
  // 不做跳转，只展示那天文章 — 简单起见，不做额外交互
}
</script>

<style scoped>
h1 {
  font-size: 1.5rem;
  margin-bottom: 1.5rem;
}

.archive-group {
  margin-bottom: 1.5rem;
}

.archive-group h2 {
  font-size: 1.125rem;
  margin-bottom: 0.5rem;
  color: var(--color-text-secondary);
}

.archive-group ul {
  list-style: none;
  padding: 0;
}

.archive-group li {
  display: flex;
  gap: 1rem;
  padding: 0.375rem 0;
  font-size: 0.9375rem;
}

.archive-group time {
  color: var(--color-text-secondary);
  font-size: 0.875rem;
  min-width: 6rem;
  flex-shrink: 0;
}

.loading {
  text-align: center;
  padding: 3rem 0;
  color: var(--color-text-secondary);
}
</style>
```

- [ ] **Step 2: 提交**

```bash
git add src/views/ArchiveView.vue
git commit -m "feat: add ArchiveView with calendar and grouped posts"
```

---

### Task 14: AboutView

**Files:**
- Create: `src/views/AboutView.vue`

- [ ] **Step 1: 创建 AboutView.vue**

```vue
<template>
  <div class="about">
    <h1>关于</h1>
    <div class="about-content">
      <p>我是 32737，一名开发者。</p>
      <p>这个博客用来记录每天在 AI 对话中学到的知识，整理成日报形式，方便回顾和分享。</p>
      <p>博客由 <a href="https://github.com" target="_blank">Vue 3 + Vite</a> 驱动，部署在 GitHub Pages。</p>
    </div>
  </div>
</template>

<style scoped>
h1 {
  font-size: 1.5rem;
  margin-bottom: 1.5rem;
}

.about-content p {
  margin-bottom: 1rem;
  line-height: 1.8;
}
</style>
```

- [ ] **Step 2: 提交**

```bash
git add src/views/AboutView.vue
git commit -m "feat: add AboutView"
```

---

### Task 15: 示例文章 & 首次构建验证

**Files:**
- Create: `posts/2026-06-07-hello-world.md`

- [ ] **Step 1: 创建示例文章**

```markdown
---
title: Hello，博客上线了
date: 2026-06-07
tags:
  - 博客
  - 知识管理
author: 32737
summary: 第一篇日报，记录为什么搭建这个博客以及如何使用它。
---

## 为什么要建这个博客

每天和 AI 对话会学到很多零散的知识点，不记录下来很快就忘了。这个博客就是我的知识外挂。

## 怎么用

1. 每天结束时会对话中跟 AI 说「写日报」
2. AI 帮我提炼当天的知识点，生成一篇 markdown
3. 把 markdown 文件放到 `posts/` 目录
4. `npm run build` → 部署到 GitHub Pages
5. 完成，一篇新日报上线

## 第一篇感受

从有想法到落地，一个下午。极简风，没有任何多余的东西，够用就好。
```

- [ ] **Step 2: 构建并验证开发服务器**

Run: `npm run posts`
Expected: "Built index with 1 post(s)."

Run: `npm run dev`
Expected: Vite dev server 启动，访问 localhost 看到文章列表，点进去看到详情。

- [ ] **Step 3: 提交**

```bash
git add posts/2026-06-07-hello-world.md
git commit -m "feat: add sample first post"
```

---

### Task 16: GitHub Actions 部署

**Files:**
- Create: `.github/workflows/deploy.yml`

- [ ] **Step 1: 创建部署配置**

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main, master]

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm

      - run: npm ci
      - run: npm run build

      - uses: actions/configure-pages@v4

      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist

      - name: Deploy
        id: deployment
        uses: actions/deploy-pages@v4
```

- [ ] **Step 2: 提交**

```bash
git add .github/workflows/deploy.yml
git commit -m "feat: add GitHub Actions deploy workflow"
```

---

### Task 17: .gitignore & 最终提交

**Files:**
- Create: `.gitignore`

- [ ] **Step 1: 创建 .gitignore**

```
node_modules/
dist/
.vite/
*.local
```

- [ ] **Step 2: 提交**

```bash
git add .gitignore
git commit -m "chore: add .gitignore"
```
