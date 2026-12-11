<script setup lang="ts">
import type { ContextType, ParamSchema, SketchManager } from "@canvascraft/core"
import { Sketch } from "@canvascraft/vue"
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef } from "vue"

import { loadSketch, type GallerySketch } from "../gallery"

const props = defineProps<{ name: string }>()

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

const sync = () => {
  if (visible.value) manager.value?.play()
  else manager.value?.pause()
}

const onReady = (current: SketchManager<ContextType, ParamSchema>) => {
  manager.value = current
  sync()
}

onMounted(async () => {
  observer = new IntersectionObserver(([entry]) => {
    visible.value = entry?.isIntersecting ?? false
    sync()
  })
  if (root.value) observer.observe(root.value)
  definition.value = (await loadSketch(props.name))?.default
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="root" class="sketch-embed">
    <ClientOnly>
      <Sketch v-if="embedded" :sketch="embedded" @ready="onReady" />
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
}
</style>
