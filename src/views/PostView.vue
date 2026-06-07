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
