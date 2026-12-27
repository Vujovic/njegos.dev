import { createRandom, defineSketch, snapToPixel } from "@canvascraft/core"

import { playSound } from "../sound"
import type { Sprite } from "../sprite"
import { COLORS } from "./colors"
import { listenToControls } from "./controls"
import { CELL, isSideways, nextSpot, oppositeOf, type Direction, type Spot } from "./grid"
import { createPigeons } from "./pigeons"
import { centerOf, poseAt, turnsRight, type Pose } from "./pose"
import { createGround } from "./scenery/ground"
import { createBest, createScore, loadBest, saveBest } from "./score"
import { createBell } from "./sounds/bell"
import { createCrunch } from "./sounds/crunch"
import { createPassenger } from "./sprites/passenger"
import { createTram } from "./sprites/tram"
import { createTitle } from "./title"

const TARGET_WIDTH = 230
const TARGET_HEIGHT = 400
const START_STEP_TIME = 0.2
const FASTEST_STEP_TIME = 0.13
const FASTER_PER_PASSENGER = 0.002
const START_LENGTH = 5
const MAX_PLANNED_TURNS = 2
const CATCH_UP_PART = 0.4
const PASSENGER_DISTANCE = 3
const CRASH_PART = 0.5
const EDGE_CRASH_PART = 0.85
const BLINK_TIME = 0.12
const BLINKS = 3
const RESTART_DELAY = 0.8
const TOP_BAR = 46
const ROOF = 9
const SOUND_BUTTON_SPACE = 48
const SCORE_GAP = 8
const BELL_VOLUME = 0.45
const CRUNCH_VOLUME = 0.9

interface Track extends Spot {
  from: Direction
  to: Direction
}

export { createSong as createMusic } from "./sounds/song"

export default defineSketch({
  settings: { background: COLORS.background, animate: true, hotkeys: false },
  sketch: ({ canvas }) => {
    const random = createRandom()
    const tram = createTram()
    const passenger = createPassenger()
    const ground = createGround()
    const pigeons = createPigeons()
    const bellSound = createBell()
    const crunchSound = createCrunch()
    const startTitle = createTitle("TAP TO DRIVE", "wave")
    const endTitle = createTitle("GAME OVER", "pop")

    let pixel = 1
    let worldWidth = 0
    let worldHeight = 0
    let barHeight = 0
    let scoreRight = 0
    let scoreTop = 0
    let grid = { columns: 0, rows: 0 }
    let left = 0
    let top = 0
    let driving = false
    let crashed = false
    let sinceCrash = 0
    let track: Track[] = []
    let length = START_LENGTH
    let growing = false
    let best = loadBest()
    let bestText = createBest(best)
    let scoreText = createScore(0)
    let waiting: Spot | undefined
    let turns: Direction[] = []
    let stepTime = START_STEP_TIME
    let sinceStep = 0
    let sinceLateTurn = 1
    let lastFrame = 0

    const isSame = (a: Spot, b: Spot) => a.column === b.column && a.row === b.row

    const findStop = () => {
      const head = track[0]!
      const free: Spot[] = []
      for (let row = 0; row < grid.rows; row++) {
        for (let column = 0; column < grid.columns; column++) {
          const spot = { column, row }
          const distance = Math.abs(column - head.column) + Math.abs(row - head.row)
          if (distance < PASSENGER_DISTANCE || track.some((piece) => isSame(piece, spot))) continue
          free.push(spot)
        }
      }
      return free[random.rangeFloor(0, free.length)]
    }

    const drive = (heading: Direction) => {
      const head = track[0]!
      track.unshift({ ...nextSpot(head, head.to, grid), from: oppositeOf(head.to), to: heading })
      growing = waiting !== undefined && isSame(track[0]!, waiting)
      if (growing) length++
      track.length = Math.min(track.length, length)
      if (!growing) return
      playSound(bellSound, BELL_VOLUME, random.range(0.97, 1.03))
      const score = length - START_LENGTH
      waiting = findStop()
      scoreText = createScore(score)
      stepTime = Math.max(FASTEST_STEP_TIME, START_STEP_TIME - score * FASTER_PER_PASSENGER)
    }

    const crashPart = () => {
      const head = track[0]!
      const next = nextSpot(head, head.to, grid)
      if (!track.slice(0, -1).some((piece) => isSame(piece, next))) return Infinity
      const steps = Math.abs(next.column - head.column) + Math.abs(next.row - head.row)
      return steps > 1 ? EDGE_CRASH_PART : CRASH_PART
    }

    const setDriving = (next: boolean) => {
      driving = next
      canvas.style.touchAction = next ? "none" : "pan-y"
    }

    const reset = () => {
      const column = Math.floor(grid.columns / 2) - 2
      const row = Math.floor(grid.rows / 2) + 1
      track = [{ column, row, from: "down", to: "up" }]
      length = START_LENGTH
      scoreText = createScore(0)
      waiting = undefined
      turns = []
      stepTime = START_STEP_TIME
      sinceStep = stepTime / 2
      for (const heading of ["up", "right", "right", "right", "right"] as const) drive(heading)
      waiting = findStop()
      crashed = false
      setDriving(false)
    }

    const crash = (part: number) => {
      sinceStep = stepTime * part
      pigeons.scareAll(track[0]!)
      playSound(crunchSound, CRUNCH_VOLUME, random.range(0.95, 1.05))
      sinceCrash = 0
      crashed = true
      setDriving(false)
      const score = length - START_LENGTH
      if (score <= best) return
      best = score
      bestText = createBest(best)
      saveBest(best)
    }

    const start = () => {
      if (driving || (crashed && sinceCrash < RESTART_DELAY)) return
      if (crashed) reset()
      setDriving(true)
      canvas.scrollIntoView({ block: "nearest" })
    }

    const steer = (direction: Direction) => {
      if (!driving) return
      const head = track[0]!
      if (isSideways(direction) === isSideways(turns.at(-1) ?? head.to)) return
      if (head.to === oppositeOf(head.from) && sinceStep < stepTime / 2) {
        head.to = direction
        sinceLateTurn = 0
        return
      }
      if (turns.length < MAX_PLANNED_TURNS) turns.push(direction)
    }

    const safeSpace = (side: string) =>
      parseFloat(getComputedStyle(canvas).getPropertyValue(`--safe-${side}`)) || 0

    const stopListening = listenToControls(canvas, { start, steer })

    return {
      resize: ({ width, height, canvasWidth, canvasHeight, scaleY }) => {
        const previous = `${grid.columns} ${grid.rows}`
        const fit = Math.min(canvasWidth / TARGET_WIDTH, canvasHeight / TARGET_HEIGHT)
        pixel = Math.max(1, Math.round(fit)) / scaleY
        worldWidth = Math.ceil(width / pixel)
        worldHeight = Math.ceil(height / pixel)
        barHeight = Math.ceil((safeSpace("top") + TOP_BAR) / pixel)
        scoreTop = Math.round((safeSpace("top") + TOP_BAR / 2) / pixel - scoreText.height / 2)
        scoreRight = worldWidth - Math.ceil((safeSpace("right") + SOUND_BUTTON_SPACE) / pixel)
        const fieldHeight = worldHeight - barHeight - ROOF
        grid = {
          columns: Math.max(1, Math.floor(worldWidth / CELL)),
          rows: Math.max(1, Math.floor(fieldHeight / CELL)),
        }
        left = Math.floor((worldWidth - grid.columns * CELL) / 2)
        top = barHeight + ROOF + Math.floor((fieldHeight - grid.rows * CELL) / 2)
        if (previous !== `${grid.columns} ${grid.rows}`) {
          reset()
          pigeons.clear()
        }
      },
      render: ({ context, scaleX, scaleY }) => {
        const now = performance.now() / 1000
        const dt = Math.min(now - lastFrame, 1 / 30)
        lastFrame = now
        sinceLateTurn += dt
        sinceCrash += dt
        if (driving) sinceStep += dt
        if (sinceStep >= stepTime) {
          sinceStep -= stepTime
          drive(turns.shift() ?? track[0]!.to)
        }
        const part = crashPart()
        if (driving && sinceStep >= stepTime * part) crash(part)
        pigeons.update(dt, driving, grid, track, waiting)

        const drawSprite = (sprite: Sprite, x: number, y: number) => {
          context.drawImage(
            sprite.image,
            snapToPixel(x * pixel, scaleX),
            snapToPixel(y * pixel, scaleY),
            sprite.width * pixel,
            sprite.height * pixel,
          )
        }

        const drawInCell = (piece: Track, draw: (x: number, y: number) => void) => {
          const x = left + piece.column * CELL
          const y = top + piece.row * CELL
          draw(x, y)

          const leaves = (side: Direction) => piece.from === side || piece.to === side
          const fieldWidth = grid.columns * CELL
          const fieldHeight = grid.rows * CELL
          if (piece.column === 0 && leaves("left")) draw(x + fieldWidth, y)
          if (piece.column === grid.columns - 1 && leaves("right")) draw(x - fieldWidth, y)
          if (piece.row === 0 && leaves("up")) draw(x, y + fieldHeight)
          if (piece.row === grid.rows - 1 && leaves("down")) draw(x, y - fieldHeight)
        }

        const clipTo = (draw: () => void, outline: () => void) => {
          context.save()
          context.beginPath()
          outline()
          context.clip()
          draw()
          context.restore()
        }

        const progress = sinceStep / stepTime
        const last = track.length - 1
        const tailProgress = growing ? 1 : progress

        const drawStraight = ({ to }: Track, cell: number, x: number, y: number) => {
          const side = to === "right" || to === "down" ? 1 : -1
          clipTo(
            () => {
              for (const index of [cell - 1, cell, cell + 1]) {
                if (index < 1 || index >= last) continue
                const shift = (progress - 0.5 + cell - index) * CELL * side
                const sprite = tram.middle(index, to)
                if (isSideways(to)) drawSprite(sprite, x + shift, y)
                else drawSprite(sprite, x, y + shift)
              }
            },
            () => context.rect(x * pixel, y * pixel, CELL * pixel, CELL * pixel),
          )
        }

        const drawCorner = ({ from, to }: Track, cell: number, x: number, y: number) => {
          const innerX = from === "left" || to === "left" ? 0 : CELL
          const innerY = from === "up" || to === "up" ? 0 : CELL
          const angleAt = (part: number) => {
            const pose = poseAt(from, to, part)
            return Math.atan2(pose.y - innerY, pose.x - innerX)
          }
          const start = angleAt(cell === last ? tailProgress : 0)
          const end = angleAt(cell === 0 ? progress : 1)
          clipTo(
            () => drawSprite(tram.corner(from, to), x, y),
            () => {
              const centerX = (x + innerX) * pixel
              const centerY = (y + innerY) * pixel
              context.moveTo(centerX, centerY)
              context.arc(centerX, centerY, CELL * 2 * pixel, start, end, !turnsRight(from, to))
            },
          )
        }

        const drawEnd = (end: Record<Direction, Sprite>, piece: Track, pose: Pose) => {
          const { image, width, height } = end[pose.heading]
          const above = height - CELL + centerOf(pose.heading)
          drawInCell(piece, (x, y) => {
            context.save()
            context.translate(
              snapToPixel((x + pose.x) * pixel, scaleX),
              snapToPixel((y + pose.y) * pixel, scaleY),
            )
            context.rotate(pose.angle)
            context.drawImage(
              image,
              (-width / 2) * pixel,
              -above * pixel,
              width * pixel,
              height * pixel,
            )
            context.restore()
          })
        }

        const drawBar = () => {
          context.fillStyle = COLORS.background
          context.fillRect(0, 0, worldWidth * pixel, barHeight * pixel)
          context.fillStyle = COLORS.soft
          context.fillRect(0, (barHeight - 1) * pixel, worldWidth * pixel, pixel)
          const scoreLeft = scoreRight - scoreText.width
          drawSprite(scoreText, scoreLeft, scoreTop)
          if (best > 0) drawSprite(bestText, scoreLeft - SCORE_GAP - bestText.width, scoreTop)
        }

        context.imageSmoothingEnabled = false
        for (let y = 0; y < worldHeight; y += ground.height) {
          for (let x = 0; x < worldWidth; x += ground.width) drawSprite(ground, x, y)
        }

        const titleTime = crashed ? sinceCrash - BLINK_TIME * BLINKS * 2 : now
        const showTitle = !driving && titleTime >= 0

        pigeons.drawSitting(drawSprite, left, top)
        if (waiting && !showTitle) {
          drawSprite(passenger, left + waiting.column * CELL, top + waiting.row * CELL)
        }

        const head = track[0]!
        const blink = Math.floor(sinceCrash / BLINK_TIME)
        const hidden = crashed && blink < BLINKS * 2 && blink % 2 === 1
        if (!hidden) {
          for (const [cell, piece] of track.entries()) {
            const draw = oppositeOf(piece.from) === piece.to ? drawStraight : drawCorner
            drawInCell(piece, (x, y) => draw(piece, cell, x, y))
          }
          const tail = track[last]!
          const caughtUp = Math.min(1, sinceLateTurn / (stepTime * CATCH_UP_PART))
          drawEnd(tram.tail, tail, poseAt(tail.from, tail.to, tailProgress))
          drawEnd(tram.head, head, poseAt(head.from, head.to, progress, caughtUp))
        }

        if (showTitle) {
          const middle =
            top + grid.rows * CELL * (head.row < Math.floor(grid.rows / 2) ? 0.75 : 0.25)
          const drawTitle = crashed ? endTitle : startTitle
          drawTitle({ context, pixel, worldWidth, middle, time: titleTime })
        }
        pigeons.drawFlying(drawSprite, left, top)
        drawBar()
      },
      unload: stopListening,
    }
  },
})
