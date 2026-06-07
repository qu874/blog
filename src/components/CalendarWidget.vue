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
