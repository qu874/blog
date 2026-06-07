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
