<script setup lang="ts">
import type { ContextType, ParamSchema, SketchManager } from "@canvascraft/core"
import { Sketch } from "@canvascraft/vue"
import { useHead, useSeoMeta } from "@unhead/vue"
import { onBeforeUnmount, onMounted, ref, shallowRef } from "vue"
import { useRoute } from "vue-router"

import { loadSketch, type SketchModule } from "../../sketches"
import { games } from "../../games"
import { setSoundOn } from "../../games/sound"
import { usePageMeta } from "../../site/meta"
import { site } from "../../site/site"

const route = useRoute("/games/[name]")
const game = games.find((entry) => entry.slug === route.params.name)
const sketch = shallowRef<SketchModule>()
const manager = shallowRef<SketchManager<ContextType, ParamSchema>>()
const soundOn = ref(false)
const installed = ref(false)
let music: Blob | undefined

usePageMeta(game ? `${game.name} · ${site.name}` : site.name, game?.description)

if (game) {
  const files = `/apps/${game.slug}`
  useHead({
    link: [
      { rel: "manifest", href: `${files}/manifest.webmanifest` },
      { rel: "apple-touch-icon", sizes: "180x180", href: `${files}/icon-180.png` },
    ],
    meta: [
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: game.name },
      {
        name: "viewport",
        content: () =>
          `width=device-width, initial-scale=1.0${installed.value ? ", viewport-fit=cover" : ""}`,
      },
    ],
  })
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
  installed.value = window.matchMedia("(display-mode: standalone)").matches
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
    <h1 class="title">{{ game.name }}</h1>
    <div class="status-strip" aria-hidden="true" />
    <div class="stage">
      <ClientOnly>
        <Sketch v-if="sketch" :sketch="sketch.default" @ready="manager = $event">
          <button
            v-if="sketch.createMusic"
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
        </Sketch>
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
  position: relative;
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

.status-strip {
  display: none;
}

.sound {
  position: absolute;
  top: calc(0.25rem + var(--safe-top, 0px));
  right: calc(0.25rem + var(--safe-right, 0px));
  padding: 0.5rem;
  border: 0;
  color: #9ca8b4;
  background: none;
  cursor: pointer;
  touch-action: manipulation;
}

.sound.on {
  color: #ffac33;
}

.sound svg {
  display: block;
  width: 1.5rem;
  height: 1.5rem;
  fill: currentColor;
  background: #121518;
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

@media (display-mode: standalone) {
  :global(html) {
    overscroll-behavior: none;
    background: #121518;
  }

  .status-strip {
    display: block;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 2;
    height: 12px;
    background: #121518;
    pointer-events: none;
  }

  .stage {
    --safe-top: env(safe-area-inset-top, 0px);
    --safe-right: env(safe-area-inset-right, 0px);
    --safe-left: env(safe-area-inset-left, 0px);
    position: fixed;
    inset: 0;
    z-index: 1;
    width: auto;
    height: auto;
    min-height: 0;
    max-height: none;
    aspect-ratio: auto;
    border: 0;
    border-radius: 0;
    background: #121518;
  }
}
</style>
