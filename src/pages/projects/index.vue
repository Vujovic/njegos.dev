<script setup lang="ts">
import { games } from "../../games"
import { usePageMeta } from "../../site/meta"
import { projects, type Project } from "../../site/projects"
import { site } from "../../site/site"

usePageMeta(
  `Projects · ${site.name}`,
  `Open source projects by ${site.name}, starting with canvascraft.`,
)

function themeStyle(project: Project) {
  if (!project.theme) return undefined
  return { "--theme-from": project.theme.from, "--theme-to": project.theme.to }
}
</script>

<template>
  <h1 class="title">Projects</h1>
  <ul class="projects">
    <li v-for="project in projects" :key="project.slug">
      <RouterLink
        :to="`/projects/${project.slug}`"
        class="project"
        :class="{ 'has-icon': project.icon }"
        :style="themeStyle(project)"
      >
        <span v-if="project.icon" class="icon" aria-hidden="true" v-html="project.icon" />
        <div class="text">
          <h2 class="name">{{ project.name }}</h2>
          <p class="description">{{ project.description }}</p>
        </div>
      </RouterLink>
    </li>
  </ul>
  <section class="games">
    <h2 class="games-title">Mini games</h2>
    <ul class="projects">
      <li v-for="game in games" :key="game.slug">
        <RouterLink :to="`/games/${game.slug}`" class="project has-icon">
          <img :src="`/apps/${game.slug}/icon-180.png`" class="icon" alt="" />
          <div class="text">
            <h3 class="name">{{ game.name }}</h3>
            <p class="description">{{ game.description }}</p>
          </div>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.title {
  font-size: 1.5rem;
  margin-bottom: var(--space-8);
}

.games {
  margin-top: var(--space-12);
}

.games-title {
  font-size: 1.25rem;
  margin-bottom: var(--space-6);
}

.projects {
  list-style: none;
  display: grid;
  gap: var(--space-4);
}

.project {
  --theme-from: var(--color-accent);
  --theme-to: var(--color-accent);
  position: relative;
  display: grid;
  gap: var(--space-2);
  padding: var(--space-6);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
}

.project::before {
  content: "";
  position: absolute;
  inset: -1px;
  border: 1px solid transparent;
  border-radius: var(--radius);
  background: linear-gradient(90deg, var(--theme-from), var(--theme-to)) border-box;
  mask:
    linear-gradient(#000 0 0) padding-box exclude,
    linear-gradient(#000 0 0);
  opacity: 0;
  transition: opacity 0.3s;
  pointer-events: none;
}

.project:hover::before {
  opacity: 1;
}

.project.has-icon {
  grid-template-columns: auto 1fr;
  align-items: center;
  gap: var(--space-6);
}

.icon {
  display: block;
  width: 2.5rem;
  height: 2.5rem;
}

.icon :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
}

.text {
  display: grid;
  gap: var(--space-2);
}

.name {
  font-size: 1.125rem;
  transition: color 0.3s;
}

.project:hover .name {
  color: var(--theme-from);
}

.description {
  font-family: var(--font-prose);
}
</style>
