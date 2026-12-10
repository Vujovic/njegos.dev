---
title: Testing markdown
date: 2026-12-10
description: I gasped...
tags:
  - test
---

<script setup lang="ts">
import orbit from "../../sketches/orbit"
</script>

## Testing a live canvascraft sketch

<SketchEmbed :sketch="orbit" />

I gasped....

## A highlighted code block with a copy button

```ts
import { defineSketch } from "@canvascraft/core"

export default defineSketch({
  settings: { animate: true, duration: 4 },
  sketch: () => {
    return ({ context, width, height }) => {
      context.fillStyle = "#121518"
      context.fillRect(0, 0, width, height)
    }
  },
})
```

I gasped....
