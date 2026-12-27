import { COLORS } from "./colors"
import { createText } from "./score"

const SIZE = 4
const MARGIN = 4
const SIDE_SPACE = 12
const PULSE_SPEED = 3.5
const PULSE_STEPS = 5
const WAVE_SPEED = 5
const POP_FRAME_TIME = 0.05
const POP_SIZES = [-2, -1, 0, 1, 1]

interface Place {
  context: CanvasRenderingContext2D
  pixel: number
  worldWidth: number
  middle: number
  time: number
}

export function createTitle(text: string, enter: "wave" | "pop") {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const columns = text.length * 4 - 1
  const letters = [...text].map((letter) => ({
    plain: createText(letter, COLORS.line, 1),
    lit: createText(letter, COLORS.light, 1),
  }))

  return ({ context, pixel, worldWidth, middle, time }: Place) => {
    const grow = enter === "pop" && !calm ? (POP_SIZES[Math.floor(time / POP_FRAME_TIME)] ?? 0) : 0
    const size = Math.max(
      1,
      Math.min(SIZE, Math.floor((worldWidth - SIDE_SPACE * 2) / columns)) + grow,
    )
    const left = Math.round((worldWidth - columns * size) / 2)
    const top = Math.round(middle - size * 2.5)
    const pulse = calm ? 0 : 0.5 - 0.5 * Math.cos(time * PULSE_SPEED)

    context.fillStyle = COLORS.background
    context.fillRect(
      (left - MARGIN) * pixel,
      (top - MARGIN) * pixel,
      (columns * size + MARGIN * 2) * pixel,
      (size * 5 + MARGIN * 2) * pixel,
    )

    for (const [index, { plain, lit }] of letters.entries()) {
      const wave = Math.sin(time * WAVE_SPEED - index * 0.6)
      const lift = enter === "wave" && !calm ? Math.round(wave) : 0
      const x = (left + index * 4 * size) * pixel
      const y = (top + lift) * pixel
      context.drawImage(plain.image, x, y, 3 * size * pixel, 5 * size * pixel)
      context.globalAlpha = Math.round(pulse * PULSE_STEPS) / PULSE_STEPS
      context.drawImage(lit.image, x, y, 3 * size * pixel, 5 * size * pixel)
      context.globalAlpha = 1
    }
  }
}
