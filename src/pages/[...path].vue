<script setup lang="ts">
import { usePageMeta } from "../site/meta"
import { site } from "../site/site"

usePageMeta(`Page not found · ${site.name}`, "This page doesn't exist.")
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
</style>
