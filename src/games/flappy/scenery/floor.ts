import { createRandom } from "@canvascraft/core"

import { paintTile } from "../../sprite"
import { COLORS } from "../colors"

const BRICK_WIDTH = 12
const BRICK_HEIGHT = 5
const BRICK_ROWS = 3
const RIVER_WIDTH = 240

export function createWall() {
  const height = BRICK_ROWS * BRICK_HEIGHT + 5

  return paintTile(BRICK_WIDTH, height, (fill) => {
    fill(0, 0, BRICK_WIDTH, height, COLORS.background)
    fill(0, 0, BRICK_WIDTH, 1, COLORS.line)
    fill(0, 3, BRICK_WIDTH, 1, COLORS.faint)
    for (let row = 0; row < BRICK_ROWS; row++) {
      const y = 4 + row * BRICK_HEIGHT
      fill((row % 2) * (BRICK_WIDTH / 2), y, 1, BRICK_HEIGHT, COLORS.faint)
      fill(0, y + BRICK_HEIGHT - 1, BRICK_WIDTH, 1, COLORS.faint)
    }
    fill(0, height - 1, BRICK_WIDTH, 1, COLORS.muted)
  })
}

export function createRiver(height: number) {
  const random = createRandom("miljacka")

  return paintTile(RIVER_WIDTH, height, (fill) => {
    fill(0, 0, RIVER_WIDTH, height, COLORS.background)
    for (let y = 1; y < height; y += 2) {
      let x = random.rangeFloor(0, 10)
      while (x < RIVER_WIDTH - 12) {
        const length = random.rangeFloor(3, 11)
        fill(x, y, length, 1, random.chance(0.6) ? COLORS.soft : COLORS.faint)
        x += length + random.rangeFloor(6, 20)
      }
    }
  })
}
