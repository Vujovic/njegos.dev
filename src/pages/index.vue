<script setup lang="ts">
import { formatDate, posts } from "../journal"
</script>

<template>
  <section class="journal">
    <h1 class="title">Journal</h1>
    <ol class="posts">
      <li v-for="post in posts" :key="post.slug">
        <RouterLink :to="post.path" class="post">
          <time :datetime="post.date.toISOString()" class="date">{{ formatDate(post.date) }}</time>
          <h2 class="post-title">{{ post.title }}</h2>
          <p class="description">{{ post.description }}</p>
        </RouterLink>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.title {
  font-size: 1.5rem;
  margin-bottom: var(--space-8);
}

.posts {
  list-style: none;
  display: grid;
  gap: var(--space-4);
}

.post {
  display: grid;
  gap: var(--space-2);
  padding: var(--space-6);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  transition: border-color 0.3s;
}

.post:hover {
  border-color: var(--color-text);
}

.date {
  font-size: 0.8125rem;
}

.post-title {
  font-size: 1.125rem;
  transition: color 0.3s;
}

.post:hover .post-title {
  color: var(--color-accent);
}

.description {
  font-family: var(--font-prose);
}
</style>
