import { createSprite, type Sprite } from "../../sprite"
import { COLORS } from "../colors"
import { isSideways, type Direction } from "../grid"
import { headAbove, jointAbove, tailAbove, windowsAbove } from "./above"
import { cornerDown, cornerUp } from "./corner"
import { headSide, jointSide, tailSide, windowsSide } from "./side"

const TRAM_COLORS = {
  "#": COLORS.line,
  o: COLORS.soft,
  ".": COLORS.background,
  y: COLORS.window,
  Y: COLORS.light,
}

const mirror = (rows: string[]) => rows.map((row) => [...row].toReversed().join(""))
const flip = (rows: string[]) => rows.toReversed()
const paint = (rows: string[]) => createSprite(rows, TRAM_COLORS)

const createEnd = (side: string[], above: string[]): Record<Direction, Sprite> => ({
  right: paint(side),
  left: paint(mirror(side)),
  up: paint(above),
  down: paint(flip(above)),
})

export function createTram() {
  const windows = { side: paint(windowsSide), above: paint(windowsAbove) }
  const joints = { side: paint(jointSide), above: paint(jointAbove) }
  const corners = {
    right: { up: paint(cornerUp), down: paint(cornerDown) },
    left: { up: paint(mirror(cornerUp)), down: paint(mirror(cornerDown)) },
  }

  return {
    head: createEnd(headSide, headAbove),
    tail: createEnd(tailSide, tailAbove),
    middle: (index: number, heading: Direction) => {
      const piece = index % 2 === 0 ? windows : joints
      return isSideways(heading) ? piece.side : piece.above
    },
    corner: (from: Direction, to: Direction) => {
      const side = from === "left" || to === "left" ? corners.left : corners.right
      return from === "up" || to === "up" ? side.up : side.down
    },
  }
}
