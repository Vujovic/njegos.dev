<script setup lang="ts">
import PostList from "../components/PostList.vue"
import { posts } from "../journal/journal"
import { usePageMeta } from "../site/meta"
import { site } from "../site/site"

usePageMeta(site.name, site.journalDescription)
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
