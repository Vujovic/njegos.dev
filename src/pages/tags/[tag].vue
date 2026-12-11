<script setup lang="ts">
import { useSeoMeta } from "@unhead/vue"
import { computed } from "vue"
import { useRoute } from "vue-router"

import PostList from "../../components/PostList.vue"
import { posts } from "../../journal"
import { site } from "../../site"

const route = useRoute("/tags/[tag]")
const tagged = computed(() => posts.filter((post) => post.tags.includes(route.params.tag)))

useSeoMeta({
  title: () => `#${route.params.tag} · ${site.name}`,
  ogTitle: () => `#${route.params.tag} · ${site.name}`,
  description: () => `Journal posts tagged #${route.params.tag}.`,
  ogDescription: () => `Journal posts tagged #${route.params.tag}.`,
})
</script>

<template>
  <RouterLink to="/" class="back">← Journal</RouterLink>
  <h1 class="title"><span class="hash">#</span>{{ route.params.tag }}</h1>
  <PostList :posts="tagged" />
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
  color: var(--color-heading);
  border-color: var(--color-text);
}

.title {
  font-size: 1.5rem;
  margin-bottom: var(--space-8);
}

.hash {
  color: var(--color-accent);
}
</style>
