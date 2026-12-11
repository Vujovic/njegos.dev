<script setup lang="ts">
import { useRoute } from "vue-router"

import Sidebar from "./components/Sidebar.vue"

const route = useRoute()
</script>

<template>
  <div class="shell">
    <Sidebar />
    <main class="content" :class="{ wide: route.path.startsWith('/sketches/') }">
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

.content.wide {
  display: flex;
  flex-direction: column;
  max-width: none;
}

@media (max-width: 48rem) {
  .shell {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto 1fr;
  }

  .content {
    padding: var(--space-8) var(--space-4) calc(var(--space-16) * 2 + var(--space-8));
  }
}
</style>
