<script setup lang="ts">
import { useSeoMeta } from "@unhead/vue"

import { site } from "../site"

useSeoMeta({
  title: `Page not found · ${site.name}`,
  ogTitle: `Page not found · ${site.name}`,
  description: "This page doesn't exist.",
  ogDescription: "This page doesn't exist.",
})
</script>

<template>
  <SketchEmbed name="notfound" class="sketch" />
  <h1 class="title">Page not found</h1>
  <p class="text">This page doesn't exist, or it moved.</p>
  <RouterLink to="/" class="back">← Journal</RouterLink>
</template>

<style scoped>
.sketch {
  margin-bottom: var(--space-8);
}

.title {
  font-size: 1.5rem;
  margin-bottom: var(--space-4);
}

.text {
  margin-bottom: var(--space-8);
  font-family: var(--font-prose);
}

.back {
  display: inline-block;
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
</style>
