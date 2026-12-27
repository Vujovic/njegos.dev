import { defineSketch } from "@canvascraft/core"

const WORLD_HEIGHT = 266
const GROUND = 236

export default defineSketch({
  settings: { background: "#121518", hotkeys: false },
  sketch: () => {
    return ({ context, width, height }) => {
      const pixel = height / WORLD_HEIGHT

      context.fillStyle = "#9ca8b4"
      context.fillRect(0, GROUND * pixel, width, pixel)
    }
  },
})
