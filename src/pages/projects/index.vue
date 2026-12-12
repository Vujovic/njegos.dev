<script setup lang="ts">
import { usePageMeta } from "../../meta"
import { projects } from "../../projects"
import { site } from "../../site"

usePageMeta(
  `Projects · ${site.name}`,
  `Open source projects by ${site.name}, starting with canvascraft.`,
)
</script>

<template>
  <h1 class="title">Projects</h1>
  <ul class="projects">
    <li v-for="project in projects" :key="project.slug">
      <RouterLink :to="`/projects/${project.slug}`" class="project">
        <h2 class="name">{{ project.name }}</h2>
        <p class="description">{{ project.description }}</p>
      </RouterLink>
    </li>
  </ul>
</template>

<style scoped>
.title {
  font-size: 1.5rem;
  margin-bottom: var(--space-8);
}

.projects {
  list-style: none;
  display: grid;
  gap: var(--space-4);
}

.project {
  display: grid;
  gap: var(--space-2);
  padding: var(--space-6);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  transition: border-color 0.3s;
}

.project:hover {
  border-color: var(--color-accent);
}

.name {
  font-size: 1.125rem;
  transition: color 0.3s;
}

.project:hover .name {
  color: var(--color-accent);
}

.description {
  font-family: var(--font-prose);
}
</style>
