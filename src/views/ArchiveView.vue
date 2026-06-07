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
  // 点击日历日期，滚动到对应日期的文章
  const el = document.querySelector(`[data-date="${date}"]`)
  if (el) el.scrollIntoView({ behavior: 'smooth' })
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
