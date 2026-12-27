import { createRandom } from "@canvascraft/core"

import { paintTile, type Fill } from "../../sprite"
import { COLORS } from "../colors"

const WIDTH = 320
const HEIGHT = 96

function ridge(x: number) {
  const turn = (x / WIDTH) * Math.PI * 2
  return Math.round(28 - Math.sin(turn) * 14 - Math.sin(turn * 3 + 1) * 6)
}

function drawCottage(fill: Fill, x: number, y: number, width: number) {
  fill(x, y - 5, width, 8, COLORS.background)
  for (let row = 0; row < 4; row++) {
    fill(x - 1 + row, y - 6 - row, width + 2 - row * 2, 1, COLORS.faint)
  }
  for (let window = x + 1; window < x + width - 1; window += 3) {
    fill(window, y - 3, 1, 2, COLORS.faint)
  }
}

export function createHill() {
  const random = createRandom("mahala")

  return paintTile(WIDTH, HEIGHT, (fill) => {
    for (let x = 0; x < WIDTH; x++) {
      const y = ridge(x)
      const step = Math.max(1, Math.abs(y - ridge(x - 1)))
      fill(x, y, 1, HEIGHT - y, COLORS.background)
      fill(x, Math.min(y, ridge(x - 1)), 1, step, COLORS.faint)
    }

    for (const [depth, spacing] of [
      [8, 20],
      [23, 16],
      [39, 20],
    ] as const) {
      for (let slot = 0; slot < WIDTH; slot += spacing) {
        const x = slot + random.rangeFloor(0, 5)
        drawCottage(fill, x, ridge(x) + depth + random.rangeFloor(-3, 5), random.rangeFloor(7, 11))
      }
    }
  })
}
