import { createRandom } from "@canvascraft/core"

import { pigeon } from "../flappy/sprites/pigeon"
import { createSprite, type Sprite } from "../sprite"
import { CELL, type Grid, type Spot } from "./grid"

const COUNT = 3
const SCARE_DISTANCE = 2.5
const LANDING_DISTANCE = 4
const LANDING_TIME = 1.4
const LANDING_HEIGHT = 130
const FLY_SPEED = 90
const FLAP_FRAME_TIME = 0.07
const AWAY_TIME = [3, 8] as const
const TURN_TIME = [1, 4] as const

interface Pigeon extends Spot {
  state: "away" | "landing" | "sitting" | "leaving"
  x: number
  y: number
  side: 1 | -1
  wait: number
}

type Draw = (sprite: Sprite, x: number, y: number) => void

const createFrames = (rows: string[]) => ({
  right: createSprite(rows, pigeon.colors),
  left: createSprite(
    rows.map((row) => [...row].toReversed().join("")),
    pigeon.colors,
  ),
})

export function createPigeons() {
  const random = createRandom()
  const { wingUp, wingLevel, wingDown } = pigeon.frames
  const sitting = createFrames(wingLevel)
  const flying = [wingUp, wingLevel, wingDown, wingLevel].map(createFrames)
  let pigeons: Pigeon[] = []
  let clock = 0

  const clear = () => {
    pigeons = Array.from({ length: COUNT }, () => ({
      state: "away",
      column: 0,
      row: 0,
      x: 0,
      y: 0,
      side: 1,
      wait: random.range(...AWAY_TIME),
    }))
  }

  const leave = (bird: Pigeon, head: Spot) => {
    bird.state = "leaving"
    if (bird.column !== head.column) bird.side = bird.column > head.column ? 1 : -1
  }

  const scareAll = (head: Spot) => {
    for (const bird of pigeons) {
      if (bird.state === "sitting" || bird.state === "landing") leave(bird, head)
    }
  }

  const update = (dt: number, driving: boolean, grid: Grid, track: Spot[], waiting?: Spot) => {
    clock += dt
    const head = track[0]!

    const distanceTo = (spot: Spot) => {
      const columns = Math.abs(spot.column - head.column)
      const rows = Math.abs(spot.row - head.row)
      return Math.hypot(Math.min(columns, grid.columns - columns), Math.min(rows, grid.rows - rows))
    }

    const isTaken = ({ column, row }: Spot) =>
      [...track, ...(waiting ? [waiting] : [])].some(
        (spot) => spot.column === column && spot.row === row,
      )

    for (const bird of pigeons) {
      bird.wait -= dt

      if (bird.state === "away" && driving && bird.wait <= 0) {
        bird.column = random.rangeFloor(0, grid.columns)
        bird.row = random.rangeFloor(0, grid.rows)
        const shared = pigeons.some(
          (other) => other !== bird && other.column === bird.column && other.row === bird.row,
        )
        if (shared || isTaken(bird) || distanceTo(bird) < LANDING_DISTANCE) continue
        bird.state = "landing"
        bird.side = random.boolean() ? 1 : -1
        bird.wait = LANDING_TIME
      }

      if (bird.state === "landing") {
        const left = Math.max(0, bird.wait / LANDING_TIME)
        bird.x = bird.column * CELL - bird.side * left * LANDING_HEIGHT
        bird.y = bird.row * CELL - left ** 1.5 * (LANDING_HEIGHT + bird.row * CELL)
        if (left === 0) bird.state = "sitting"
      }

      if (bird.state === "sitting" && bird.wait <= 0) {
        bird.side = random.boolean() ? 1 : -1
        bird.wait = random.range(...TURN_TIME)
      }

      if (bird.state === "leaving") {
        bird.x += bird.side * FLY_SPEED * dt
        bird.y -= FLY_SPEED * dt
        const gone = bird.x < -CELL * 2 || bird.x > (grid.columns + 2) * CELL || bird.y < -CELL * 4
        if (!gone) continue
        bird.state = "away"
        bird.wait = random.range(...AWAY_TIME)
      }

      const onGround = bird.state === "sitting" || bird.state === "landing"
      if (onGround && (isTaken(bird) || distanceTo(bird) < SCARE_DISTANCE)) leave(bird, head)
    }
  }

  const drawSitting = (draw: Draw, left: number, top: number) => {
    for (const { state, side, x, y } of pigeons) {
      if (state === "sitting") draw(side > 0 ? sitting.right : sitting.left, left + x, top + y + 8)
    }
  }

  const drawFlying = (draw: Draw, left: number, top: number) => {
    for (const [index, { state, side, x, y }] of pigeons.entries()) {
      if (state !== "landing" && state !== "leaving") continue
      const frame = flying[Math.floor(clock / FLAP_FRAME_TIME + index) % flying.length]!
      draw(side > 0 ? frame.right : frame.left, left + x, top + y + 8)
    }
  }

  clear()
  return { clear, scareAll, update, drawSitting, drawFlying }
}
