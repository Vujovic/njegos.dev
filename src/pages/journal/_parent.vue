<script setup lang="ts">
import { useSeoMeta } from "@unhead/vue"
import { computed, onMounted, onUnmounted, ref, watch } from "vue"
import { useRoute } from "vue-router"

import { allPosts, formatDate } from "../../journal/journal"
import { usePageMeta } from "../../site/meta"
import { site } from "../../site/site"

const route = useRoute()
const post = computed(() => allPosts.find((entry) => entry.path === route.path))

usePageMeta(
  () => (post.value ? `${post.value.title} · ${site.name}` : site.name),
  () => post.value?.description,
)

const active = ref<string>()

function updateActive() {
  const headings = post.value?.headings ?? []
  const atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 1
  const passed = headings.filter((heading) => {
    const top = document.getElementById(heading.id)?.getBoundingClientRect().top
    return top !== undefined && top <= 100
  })
  active.value = (atBottom ? headings : passed).at(-1)?.id
}

function scrollToTop() {
  window.scrollTo(0, 0)
}

onMounted(() => {
  updateActive()
  window.addEventListener("scroll", updateActive, { passive: true })
})

onUnmounted(() => window.removeEventListener("scroll", updateActive))

watch(() => route.path, updateActive, { flush: "post" })

useSeoMeta({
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
      <h1 class="title">
        <RouterLink :to="post.path" @click="scrollToTop">{{ post.title }}</RouterLink>
      </h1>
      <p class="description">{{ post.description }}</p>
      <p class="meta">
        <time :datetime="post.date.toISOString()">{{ formatDate(post.date) }}</time>
        <RouterLink v-for="tag in post.tags" :key="tag" :to="`/tags/${tag}`" class="tag">
          #{{ tag }}
        </RouterLink>
      </p>
    </header>
    <RouterView />
    <aside v-if="post?.headings.length" class="toc">
      <nav class="toc-list">
        <a
          v-for="heading in post.headings"
          :key="heading.id"
          :href="`#${heading.id}`"
          :class="{ active: heading.id === active }"
        >
          {{ heading.text }}
        </a>
      </nav>
    </aside>
  </article>
</template>

<style scoped>
.post {
  position: relative;
}

.header {
  margin-bottom: var(--space-8);
  padding-bottom: var(--space-6);
  border-bottom: 1px solid var(--color-border);
}

.title {
  font-size: 2rem;
}

.title a {
  transition: color 0.3s;
}

.title a:hover {
  color: var(--color-accent);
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

.toc {
  display: none;
  position: absolute;
  top: 0;
  bottom: 0;
  left: calc(100% + var(--space-8));
  width: 12rem;
}

.toc-list {
  position: sticky;
  top: var(--space-12);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding-left: var(--space-4);
  font-size: 0.8125rem;
  border-left: 1px solid var(--color-border);
}

.toc-list a {
  transition: color 0.3s;
}

.toc-list a:hover,
.toc-list a.active {
  color: var(--color-accent);
}

@media (min-width: 84rem) {
  .toc {
    display: block;
  }
}
</style>
