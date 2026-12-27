<script setup lang="ts">
import type { ContextType, ParamSchema, SketchManager } from "@canvascraft/core"
import { Sketch } from "@canvascraft/vue"
import { useSeoMeta } from "@unhead/vue"
import { onBeforeUnmount, onMounted, ref, shallowRef } from "vue"
import { useRoute } from "vue-router"

import { loadSketch, type SketchModule } from "../../gallery"
import { games } from "../../games"
import { setSoundOn } from "../../games/sound"
import { usePageMeta } from "../../meta"
import { site } from "../../site"

const route = useRoute("/games/[name]")
const game = games.find((entry) => entry.slug === route.params.name)
const sketch = shallowRef<SketchModule>()
const manager = shallowRef<SketchManager<ContextType, ParamSchema>>()
const soundOn = ref(false)
let music: Blob | undefined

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

const toggleSound = async () => {
  soundOn.value = !soundOn.value
  setSoundOn(soundOn.value)
  if (soundOn.value) music ??= sketch.value?.createMusic?.()
  await manager.value?.audio.setSource(soundOn.value ? music : undefined)
  if (soundOn.value) manager.value?.seek(0)
}

const onVisibilityChange = () => {
  if (document.hidden) manager.value?.pause()
  else manager.value?.play()
}

onMounted(async () => {
  document.addEventListener("visibilitychange", onVisibilityChange)
  if (game) sketch.value = await loadSketch(game.slug)
})

onBeforeUnmount(() => {
  document.removeEventListener("visibilitychange", onVisibilityChange)
  setSoundOn(false)
})
</script>

<template>
  <RouterLink to="/projects" class="back">← Projects</RouterLink>
  <template v-if="game">
    <div class="heading">
      <h1 class="title">{{ game.name }}</h1>
      <button
        v-if="sketch?.createMusic"
        type="button"
        class="sound"
        :class="{ on: soundOn }"
        :aria-pressed="soundOn"
        aria-label="Sound"
        @click="toggleSound"
      >
        <svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">
          <path d="M0 4h2v4h-2zM2 3h1v6h-1zM3 2h1v8h-1zM4 1h1v10h-1z" />
          <path v-if="soundOn" d="M7 4h1v4h-1zM9 2h1v1h1v6h-1v1h-1v-1h1v-6h-1z" />
          <path v-else d="M7 4h1v1h-1zM8 5h1v2h-1zM7 7h1v1h-1zM9 4h1v1h-1zM9 7h1v1h-1z" />
        </svg>
      </button>
    </div>
    <div class="stage">
      <ClientOnly>
        <Sketch v-if="sketch" :sketch="sketch.default" @ready="manager = $event" />
      </ClientOnly>
    </div>
  </template>
</template>

<style scoped>
.heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-8);
}

.title {
  font-size: 1.5rem;
}

.sound {
  padding: var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  color: var(--color-text);
  background: none;
  cursor: pointer;
}

.sound.on {
  color: var(--color-accent);
}

.sound svg {
  display: block;
  width: 1.5rem;
  height: 1.5rem;
  fill: currentColor;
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
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
}

@media (max-width: 48rem) {
  .heading {
    margin-bottom: var(--space-4);
  }

  .stage {
    width: 100%;
    height: auto;
    max-height: calc(100svh - var(--space-8));
  }
}
</style>
