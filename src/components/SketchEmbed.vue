<script setup lang="ts">
import type { ContextType, ParamSchema, SketchManager } from "@canvascraft/core"
import { Sketch } from "@canvascraft/vue"
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef } from "vue"

import { allSketches, loadSketch, type GallerySketch } from "../gallery"

const props = defineProps<{ name: string }>()

const poster = computed(() =>
  allSketches.includes(props.name) ? `/posters/${props.name}.webp` : undefined,
)

const definition = shallowRef<GallerySketch>()

const embedded = computed(
  () =>
    definition.value && {
      ...definition.value,
      settings: { ...definition.value.settings, playing: false, hotkeys: false },
    },
)

const root = useTemplateRef<HTMLElement>("root")
const manager = shallowRef<SketchManager<ContextType, ParamSchema>>()
const visible = ref(false)
let observer: IntersectionObserver | undefined
let loading = false

const load = async () => {
  if (loading) return
  loading = true
  definition.value = (await loadSketch(props.name))?.default
}

const sync = () => {
  if (visible.value) manager.value?.play()
  else manager.value?.pause()
}

const onReady = (current: SketchManager<ContextType, ParamSchema>) => {
  manager.value = current
  sync()
}

onMounted(() => {
  observer = new IntersectionObserver(([entry]) => {
    visible.value = entry?.isIntersecting ?? false
    if (visible.value) load()
    sync()
  })
  if (root.value) observer.observe(root.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="root" class="sketch-embed">
    <img v-if="poster" :src="poster" alt="" class="poster" />
    <ClientOnly>
      <div v-if="embedded" class="live" :class="{ ready: manager }">
        <Sketch :sketch="embedded" @ready="onReady" />
      </div>
    </ClientOnly>
  </div>
</template>

<style scoped>
.sketch-embed {
  aspect-ratio: 16 / 9;
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  overflow: hidden;
  position: relative;
}

.poster,
.live {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.poster {
  object-fit: cover;
}

.live {
  opacity: 0;
  transition: opacity 0.6s;
}

.live.ready {
  opacity: 1;
}
</style>
