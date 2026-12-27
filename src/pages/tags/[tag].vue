<script setup lang="ts">
import { computed } from "vue"
import { useRoute } from "vue-router"

import PostList from "../../components/PostList.vue"
import { posts } from "../../journal/journal"
import { usePageMeta } from "../../site/meta"
import { site } from "../../site/site"

const route = useRoute("/tags/[tag]")
const tagged = computed(() => posts.filter((post) => post.tags.includes(route.params.tag)))

usePageMeta(
  () => `#${route.params.tag} · ${site.name}`,
  () => `Journal posts tagged #${route.params.tag}.`,
)
</script>

<template>
  <RouterLink to="/" class="back">← Journal</RouterLink>
  <h1 class="title"><span class="hash">#</span>{{ route.params.tag }}</h1>
  <PostList :posts="tagged" />
</template>

<style scoped>
.title {
  font-size: 1.5rem;
  margin-bottom: var(--space-8);
}

.hash {
  color: var(--color-accent);
}
</style>
