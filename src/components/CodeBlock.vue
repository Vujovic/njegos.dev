<script setup lang="ts">
import { ref, useTemplateRef } from "vue"

const root = useTemplateRef("root")
const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copy() {
  const code = root.value?.querySelector("code")?.textContent ?? ""
  await navigator.clipboard.writeText(code)
  copied.value = true
  clearTimeout(timer)
  timer = setTimeout(() => (copied.value = false), 1500)
}
</script>

<template>
  <div ref="root" class="code-block">
    <slot />
    <button type="button" class="copy" :class="{ copied }" @click="copy">
      {{ copied ? "Copied" : "Copy" }}
    </button>
  </div>
</template>

<style scoped>
.code-block {
  position: relative;
}

.copy {
  position: absolute;
  top: var(--space-2);
  right: var(--space-2);
  padding: var(--space-1) var(--space-2);
  font: 0.75rem/1.4 var(--font-mono);
  color: var(--color-text);
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  cursor: pointer;
  opacity: 0;
  transition:
    opacity 0.3s,
    color 0.3s,
    border-color 0.3s;
}

.code-block:hover .copy,
.copy:focus-visible,
.copy.copied {
  opacity: 1;
}

.copy:hover {
  color: var(--color-heading);
  border-color: var(--color-text);
}

.copy.copied {
  color: var(--color-accent);
  border-color: var(--color-accent);
}

@media (hover: none) {
  .copy {
    opacity: 1;
  }
}
</style>
