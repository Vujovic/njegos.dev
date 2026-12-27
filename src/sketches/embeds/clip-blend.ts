import { defineSketch } from "@canvascraft/core"

const stripes = ["deepskyblue", "white", "hotpink"]

const panels = [
  { label: "canvas", blend: "multiply" },
  { label: "SVG before the fix", blend: "source-over" },
] as const

export default defineSketch({
  settings: { background: "#121518", animate: true, duration: 6 },
  sketch: () => {
    return ({ context, width, height, playhead }) => {
      const angle = playhead * Math.PI * 2
      const x = 40 + Math.cos(angle) * 30
      const y = 40 + Math.sin(angle) * 30
      const fontSize = Math.max(11, height * 0.045)
      const gap = width * 0.06
      const size = Math.min((width - gap * 3) / 2, height - fontSize * 5)
      const left = (width - size * 2 - gap) / 2
      const top = (height - size - fontSize * 2) / 2

      panels.forEach(({ label, blend }, i) => {
        const offset = left + i * (size + gap)

        context.save()
        context.translate(offset, top)
        context.scale(size / 200, size / 200)
        stripes.forEach((color, stripe) => {
          context.fillStyle = color
          context.fillRect((stripe * 200) / 3, 0, 200 / 3, 200)
        })
        context.beginPath()
        context.arc(100, 100, 80, 0, Math.PI * 2)
        context.clip()
        context.globalCompositeOperation = blend
        context.fillStyle = "gold"
        context.fillRect(x, y, 120, 120)
        context.restore()

        context.fillStyle = "#9CA8B4"
        context.font = `${fontSize}px "Source Code Pro Variable", monospace`
        context.textAlign = "center"
        context.textBaseline = "top"
        context.fillText(label, offset + size / 2, top + size + fontSize * 0.8)
      })
    }
  },
})
