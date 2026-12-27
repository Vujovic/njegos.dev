import { createRandom } from "@canvascraft/core"

import { paintSprite, type Sprite } from "../../sprite"
import { COLORS } from "../colors"

const WIDTH = 24
const CENTER = WIDTH / 2
const TRUNK_HEIGHT = 5
const TIP_LENGTH = 46

export interface Poplar extends Sprite {
  edges: { left: number; right: number }[]
}

export function createPoplar(height: number, seed: number): Poplar {
  const random = createRandom(`poplar ${seed}`)
  const crown = height - TRUNK_HEIGHT
  const edges: Poplar["edges"] = []

  let bulgeLeft = 0
  let bulgeRight = 0
  for (let y = 0; y < height; y++) {
    if (y >= crown) {
      edges.push({ left: CENTER - 2, right: CENTER + 2 })
      continue
    }
    if (y % 4 === 0) bulgeLeft = random.rangeFloor(0, 4)
    if (y % 4 === 2) bulgeRight = random.rangeFloor(0, 4)
    const tip = Math.min(1, (y + 1) / TIP_LENGTH) ** 0.6
    const base = Math.min(1, (crown - y) / 6) ** 0.5
    const reach = Math.max(1, 12 * tip * base)
    const ragged = Math.min(1, y / 12)
    edges.push({
      left: Math.round(CENTER - Math.max(1, reach - bulgeLeft * ragged)),
      right: Math.round(CENTER + Math.max(1, reach - bulgeRight * ragged)),
    })
  }

  const inside = (x: number, y: number) => {
    const edge = edges[y]
    return edge !== undefined && x >= edge.left && x < edge.right
  }

  const sprite = paintSprite(WIDTH, height, (fill) => {
    edges.forEach(({ left, right }, y) => {
      for (let x = left; x < right; x++) {
        const neighbours = [inside(x - 1, y), inside(x + 1, y), inside(x, y - 1), inside(x, y + 1)]
        const outline = y < height - 1 && neighbours.includes(false)
        fill(x, y, 1, 1, outline ? COLORS.line : COLORS.background)
      }
    })

    for (let y = 6; y < crown - 3; y += 3) {
      for (let x = 3; x < WIDTH - 4; x += 3) {
        const side = x < CENTER ? 1 : -1
        const fits = [-2, 2].every((step) => inside(x + step, y - 1) && inside(x + step, y + 2))
        if (!fits || !random.chance(0.5)) continue
        fill(x, y, 1, 2, COLORS.muted)
        fill(x + side, y - 1, 1, 1, COLORS.muted)
      }
    }
  })

  return { ...sprite, edges }
}
