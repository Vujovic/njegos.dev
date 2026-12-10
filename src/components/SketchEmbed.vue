<script setup lang="ts" generic="T extends ContextType, P extends ParamSchema">
import type { ContextType, ParamSchema, SketchDefinition, SketchManager } from "@canvascraft/core"
import { Sketch } from "@canvascraft/vue"
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef } from "vue"

const props = defineProps<{ sketch: SketchDefinition<T, P> }>()

const embedded = computed(() => ({
  ...props.sketch,
  settings: { ...props.sketch.settings, playing: false, hotkeys: false },
}))

const root = useTemplateRef<HTMLElement>("root")
const manager = shallowRef<SketchManager<T, P>>()
const visible = ref(false)
let observer: IntersectionObserver | undefined

const sync = () => {
  if (visible.value) manager.value?.play()
  else manager.value?.pause()
}

const onReady = (current: SketchManager<T, P>) => {
  manager.value = current
  sync()
}

onMounted(() => {
  observer = new IntersectionObserver(([entry]) => {
    visible.value = entry?.isIntersecting ?? false
    sync()
  })
  if (root.value) observer.observe(root.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="root" class="sketch-embed">
    <ClientOnly>
      <Sketch :sketch="embedded" @ready="onReady" />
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
