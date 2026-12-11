<script setup lang="ts">
import { useSeoMeta } from "@unhead/vue"

import SketchEmbed from "../../components/SketchEmbed.vue"
import { sketches } from "../../gallery"
import { site } from "../../site"

useSeoMeta({
  title: `Sketches · ${site.name}`,
  ogTitle: `Sketches · ${site.name}`,
  description: "Creative coding sketches made with canvascraft. Open one to play with it live.",
  ogDescription: "Creative coding sketches made with canvascraft. Open one to play with it live.",
})
</script>

<template>
  <h1 class="title">Sketches</h1>
  <ul class="grid">
    <li v-for="name in sketches" :key="name">
      <RouterLink :to="`/sketches/${name}`" class="sketch">
        <SketchEmbed :name="name" :poster="`/posters/${name}.webp`" />
        <p class="name">{{ name }}</p>
      </RouterLink>
    </li>
  </ul>
</template>

<style scoped>
.title {
  font-size: 1.5rem;
  margin-bottom: var(--space-8);
}

.grid {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: var(--space-6);
}

.sketch {
  display: grid;
  gap: var(--space-2);
}

.name {
  font-size: 0.875rem;
  transition: color 0.3s;
}

.sketch:hover .name {
  color: var(--color-accent);
}
</style>
