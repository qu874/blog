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
