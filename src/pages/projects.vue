<script setup lang="ts">
import { computed } from "vue"
import { useRoute } from "vue-router"

import { projects } from "../projects"

const route = useRoute()
const project = computed(() => projects.find((entry) => route.path === `/projects/${entry.slug}`))
</script>

<template>
  <article v-if="project" class="project">
    <RouterLink to="/projects" class="back">← Projects</RouterLink>
    <h1 class="title">{{ project.name }}</h1>
    <RouterView />
  </article>
  <RouterView v-else />
</template>

<style scoped>
.back {
  display: inline-block;
  margin-bottom: var(--space-8);
  padding: var(--space-1) var(--space-2);
  font-size: 0.875rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  transition:
    color 0.3s,
    border-color 0.3s;
}

.back:hover {
  color: var(--color-accent);
  border-color: var(--color-accent);
}

.title {
  font-size: 2rem;
  margin-bottom: var(--space-8);
}
</style>
