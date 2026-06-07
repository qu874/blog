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
