<script setup lang="ts">
import Sidebar from "./components/Sidebar.vue"
</script>

<template>
  <div class="shell">
    <Sidebar />
    <main class="content">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.shell {
  display: grid;
  grid-template-columns: 13rem minmax(0, 1fr);
  min-height: 100vh;
}

.content {
  width: 100%;
  max-width: 44rem;
  margin: 0 auto;
  padding: var(--space-12) var(--space-8);
}

@media (max-width: 48rem) {
  .shell {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto 1fr;
  }

  .content {
    padding: var(--space-8) var(--space-4) calc(var(--space-16) + var(--space-8));
  }
}
</style>
