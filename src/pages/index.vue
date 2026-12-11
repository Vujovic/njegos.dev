<script setup lang="ts">
import { useSeoMeta } from "@unhead/vue"

import PostList from "../components/PostList.vue"
import { posts } from "../journal"
import { site } from "../site"

useSeoMeta({
  title: site.name,
  ogTitle: site.name,
  description: "Notes on creative coding, canvascraft and the web.",
  ogDescription: "Notes on creative coding, canvascraft and the web.",
})
</script>

<template>
  <h1 class="title">Journal</h1>
  <PostList :posts="posts" />
</template>

<style scoped>
.title {
  font-size: 1.5rem;
  margin-bottom: var(--space-8);
}
</style>
