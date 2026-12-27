<script setup lang="ts">
import { Sketch } from "@canvascraft/vue"
import { useSeoMeta } from "@unhead/vue"
import { onMounted, shallowRef } from "vue"
import { useRoute } from "vue-router"

import { postsUsing } from "../../journal/backlinks"
import PostList from "../../components/PostList.vue"
import { loadSketch, sketches, type SketchModule } from "../../sketches"
import { usePageMeta } from "../../site/meta"
import { site } from "../../site/site"

const route = useRoute("/sketches/[name]")
const name = route.params.name
const sketch = shallowRef<SketchModule>()
const usedIn = postsUsing(name)

usePageMeta(`${name} · ${site.name}`, `${name}, a live canvascraft sketch.`)

useSeoMeta({
  ogImage: {
    url: `${site.url}/posters/${name}.png`,
    width: 1280,
    height: 720,
    alt: `The ${name} sketch`,
  },
})

onMounted(async () => {
  if (sketches.includes(name)) sketch.value = await loadSketch(name)
})
</script>

<template>
  <RouterLink to="/sketches" class="back">← Sketches</RouterLink>
  <h1 class="title">{{ name }}</h1>
  <div class="stage">
    <ClientOnly>
      <Sketch v-if="sketch" :sketch="sketch.default" :panel="sketch.panel" />
    </ClientOnly>
  </div>
  <section v-if="usedIn.length" class="used-in">
    <h2 class="used-in-title">In the Journal</h2>
    <PostList :posts="usedIn" />
  </section>
</template>

<style scoped>
.title {
  font-size: 1.5rem;
  margin-bottom: var(--space-8);
}

.stage {
  flex: 1;
  min-height: 20rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  overflow: hidden;
}

.used-in {
  max-width: 44rem;
  margin-top: var(--space-12);
}

.used-in-title {
  font-size: 1.125rem;
  margin-bottom: var(--space-4);
}

@media (max-width: 48rem) {
  .stage {
    flex: none;
    min-height: 0;
    aspect-ratio: 1;
  }
}
</style>
