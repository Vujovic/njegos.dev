<script setup lang="ts">
import { computed } from "vue"
import { useRoute } from "vue-router"

import { usePageMeta } from "../../site/meta"
import { projects } from "../../site/projects"
import { site } from "../../site/site"

const route = useRoute()
const project = computed(() => projects.find((entry) => route.path === `/projects/${entry.slug}`))

usePageMeta(
  () => (project.value ? `${project.value.name} · ${site.name}` : undefined),
  () => project.value?.description,
)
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
.title {
  font-size: 2rem;
  margin-bottom: var(--space-8);
}
</style>
