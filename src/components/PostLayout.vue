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
