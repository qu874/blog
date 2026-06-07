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
