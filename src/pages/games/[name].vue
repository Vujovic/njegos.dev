<script setup lang="ts">
import { Sketch } from "@canvascraft/vue"
import { useSeoMeta } from "@unhead/vue"
import { onMounted, shallowRef } from "vue"
import { useRoute } from "vue-router"

import { loadSketch, type SketchModule } from "../../gallery"
import { games } from "../../games"
import { usePageMeta } from "../../meta"
import { site } from "../../site"

const route = useRoute("/games/[name]")
const game = games.find((entry) => entry.slug === route.params.name)
const sketch = shallowRef<SketchModule>()

usePageMeta(game ? `${game.name} · ${site.name}` : site.name, game?.description)

if (game) {
  useSeoMeta({
    ogImage: {
      url: `${site.url}/posters/${game.slug}.png`,
      width: 1280,
      height: 720,
      alt: `The ${game.name} game`,
    },
  })
}

onMounted(async () => {
  if (game) sketch.value = await loadSketch(game.slug)
})
</script>

<template>
  <RouterLink to="/projects" class="back">← Projects</RouterLink>
  <template v-if="game">
    <h1 class="title">{{ game.name }}</h1>
    <div class="stage">
      <ClientOnly>
        <Sketch v-if="sketch" :sketch="sketch.default" />
      </ClientOnly>
    </div>
  </template>
</template>

<style scoped>
.title {
  font-size: 1.5rem;
  margin-bottom: var(--space-8);
}

.stage {
  height: calc(100svh - 13rem);
  min-height: 20rem;
  max-height: 48rem;
  aspect-ratio: 9 / 16;
  margin: 0 auto;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  overflow: hidden;
}

@media (max-width: 48rem) {
  .title {
    margin-bottom: var(--space-4);
  }

  .stage {
    width: 100%;
    height: auto;
    max-height: calc(100svh - var(--space-8));
  }
}
</style>
