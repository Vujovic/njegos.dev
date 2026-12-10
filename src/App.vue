<script setup lang="ts">
import { Sketch } from "@canvascraft/vue"

import Nav from "./components/Nav.vue"

import sketch from "./sketch.ts"
</script>

<template>
  <Nav />
  <div style="height: 400px; width: 400px">
    <ClientOnly>
      <Sketch :sketch="sketch" panel />
    </ClientOnly>
  </div>
  <main>
    <RouterView />
  </main>
</template>
