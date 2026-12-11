<script setup lang="ts">
import { useSeoMeta } from "@unhead/vue"
import { computed } from "vue"
import { useRoute } from "vue-router"

import { allPosts, formatDate } from "../journal"
import { site } from "../site"

const route = useRoute()
const post = computed(() => allPosts.find((entry) => entry.path === route.path))

useSeoMeta({
  title: () => (post.value ? `${post.value.title} · ${site.name}` : site.name),
  ogTitle: () => (post.value ? `${post.value.title} · ${site.name}` : site.name),
  description: () => post.value?.description,
  ogDescription: () => post.value?.description,
  ogType: () => (post.value ? "article" : "website"),
  articlePublishedTime: () => post.value?.date.toISOString(),
  articleTag: () => post.value?.tags,
  ogImage: () =>
    post.value?.sketch
      ? {
          url: `${site.url}/posters/${post.value.sketch}.png`,
          width: 1280,
          height: 720,
          alt: `The ${post.value.sketch} sketch`,
        }
      : undefined,
})
</script>

<template>
  <article class="post">
    <RouterLink to="/" class="back">← Journal</RouterLink>
    <header v-if="post" class="header">
      <h1 class="title">{{ post.title }}</h1>
      <p class="description">{{ post.description }}</p>
      <p class="meta">
        <time :datetime="post.date.toISOString()">{{ formatDate(post.date) }}</time>
        <RouterLink v-for="tag in post.tags" :key="tag" :to="`/tags/${tag}`" class="tag">
          #{{ tag }}
        </RouterLink>
      </p>
    </header>
    <RouterView />
  </article>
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

.header {
  margin-bottom: var(--space-8);
  padding-bottom: var(--space-6);
  border-bottom: 1px solid var(--color-border);
}

.title {
  font-size: 2rem;
}

.description {
  margin-bottom: var(--space-3);
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  font-size: 0.8125rem;
}

.tag {
  color: var(--color-accent);
  transition: color 0.3s;
}

.tag:hover {
  color: var(--color-heading);
}
</style>
