<script setup lang="ts">
import { Sketch } from "@canvascraft/vue"

import sketch from "./sketch.ts"
</script>

<template>
    <div style="height: 400px; width: 400px">
        <Sketch :sketch="sketch" panel />
    </div>
</template>
