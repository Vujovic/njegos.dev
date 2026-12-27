import { createRandom } from "@canvascraft/core"

import { paintTile } from "../../sprite"
import { COLORS } from "../colors"
import { CELL } from "../grid"

const COLUMNS = 10
const ROWS = 8
const STONE_WIDTH = 14
const STONE_HEIGHT = 12

export function createGround() {
  const random = createRandom("cobbles")

  return paintTile(COLUMNS * CELL, ROWS * STONE_HEIGHT, (fill) => {
    for (let row = 0; row < ROWS; row++) {
      for (let column = 0; column < COLUMNS; column++) {
        if (random.chance(0.6)) continue
        const x = column * CELL + (row % 2) * (CELL / 2)
        fill(x, row * STONE_HEIGHT + 5, STONE_WIDTH, 1, COLORS.stone)
      }
    }
  })
}
