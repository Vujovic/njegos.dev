import { createRandom, defineSketch, snapToPixel } from "@canvascraft/core"

import { createSprite, type Sprite } from "../sprite"
import { COLORS } from "./colors"
import { createClouds } from "./scenery/clouds"
import { createRiver, createWall } from "./scenery/floor"
import { createHill } from "./scenery/hill"
import { createHouses } from "./scenery/houses"
import { createMoon } from "./scenery/moon"
import { glyphs } from "./sprites/glyphs"
import { gondola } from "./sprites/gondola"
import { pigeon } from "./sprites/pigeon"
import { pylon } from "./sprites/pylon"
import { tram } from "./sprites/tram"

const TARGET_HEIGHT = 266
const GROUND_HEIGHT = 30
const GRAVITY = 480
const FLAP_SPEED = -150
const MAX_FALL_SPEED = 260
const WING_FRAME_TIME = 0.07
const RESTART_DELAY = 0.4

const START_SPEED = 62
const SPEED_PER_POINT = 0.5
const TOP_SPEED = 82
const OBSTACLE_SPACING = 90
const OBSTACLE_WIDTH = 24
const OBSTACLE_MARGIN = 24
const GAP_HEIGHT = 58
const MAX_GAP_SHIFT = 70
const CABLE_LEFT = 11
const CABLE_WIDTH = 2
const TOWER_LEFT = 4

const HITBOX = { left: 5, right: 18, top: 4, bottom: 13 }
const BEST_KEY = "flappy-best"

const CLOUD_PACE = 0.08
const HILL_PACE = 0.2
const HOUSE_PACE = 0.5
const RIVER_DRIFT = 6
const TRAM_SPEED = 30
const FIRST_TRAM = [4, 10] as const
const NEXT_TRAM = [15, 25] as const

const CLOUDS_TOP = 32
const MOON_LEFT = 12
const MOON_TOP = 10

const SHAKE_TIME = 0.3
const SHAKE_SIZE = 3
const FLASH_TIME = 0.1
const FLASH_COLOR = "rgb(255 255 255 / 0.25)"
const START_TEXT = "TAP TO FLY"
const END_TEXT = "GAME OVER"

const TRAM_COLORS = {
  "#": COLORS.tram,
  o: COLORS.soft,
  ".": COLORS.background,
  y: COLORS.moon,
}
const LINE_COLORS = { "#": COLORS.line, o: COLORS.muted, ".": COLORS.background }

type State = "ready" | "flying" | "falling" | "crashed"

interface Box {
  left: number
  right: number
  top: number
  bottom: number
}

interface Obstacle {
  x: number
  gapTop: number
  passed: boolean
}

function loadBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0
  } catch {
    return 0
  }
}

function saveBest(best: number) {
  try {
    localStorage.setItem(BEST_KEY, String(best))
  } catch {
    return
  }
}

export default defineSketch({
  settings: { background: COLORS.background, animate: true, hotkeys: false },
  sketch: ({ canvas }) => {
    const random = createRandom()
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const wingUp = createSprite(pigeon.frames.wingUp, pigeon.colors)
    const wingLevel = createSprite(pigeon.frames.wingLevel, pigeon.colors)
    const wingDown = createSprite(pigeon.frames.wingDown, pigeon.colors)
    const asleep = createSprite(pigeon.frames.asleep, pigeon.colors)
    const flapCycle = [wingUp, wingLevel, wingDown, wingLevel]
    const cabin = createSprite(gondola, LINE_COLORS)
    const pylonTop = createSprite(pylon.top, LINE_COLORS)
    const pylonSegment = createSprite(pylon.segment, LINE_COLORS)
    const tramCar = createSprite(tram, TRAM_COLORS)
    const moon = createMoon()
    const clouds = createClouds()
    const hill = createHill()
    const houses = createHouses()
    const wall = createWall()
    const river = createRiver(GROUND_HEIGHT - wall.height + 1)

    let state: State = "ready"
    let pixel = 1
    let worldWidth = 0
    let ground = TARGET_HEIGHT - GROUND_HEIGHT
    let birdX = 0
    let birdY = 0
    let speed = 0
    let sinceFlap = 0
    let sinceCrash = 0
    let sinceHit = SHAKE_TIME
    let distance = 0
    let tramX: number | undefined
    let nextTram = random.range(...FIRST_TRAM)
    let obstacles: Obstacle[] = []
    let score = 0
    let best = loadBest()

    const restingY = () => Math.round(ground * 0.45)

    const setState = (next: State) => {
      state = next
      canvas.style.touchAction = next === "flying" || next === "falling" ? "none" : "pan-y"
    }

    const flap = () => {
      speed = FLAP_SPEED
      sinceFlap = 0
    }

    const start = () => {
      if (state === "crashed" && sinceCrash < RESTART_DELAY) return
      birdY = restingY()
      obstacles = []
      score = 0
      setState("flying")
      canvas.scrollIntoView({ block: "nearest" })
      flap()
    }

    const onPointerDown = (event: PointerEvent) => {
      if (state === "flying" && event.button === 0) flap()
    }

    const onPointerUp = (event: PointerEvent) => {
      if ((state === "ready" || state === "crashed") && event.button === 0) start()
    }

    setState("ready")
    canvas.addEventListener("pointerdown", onPointerDown)
    canvas.addEventListener("pointerup", onPointerUp)

    const updateObstacles = () => {
      for (const obstacle of obstacles) {
        if (obstacle.passed) continue
        if (obstacle.x - distance + OBSTACLE_WIDTH < birdX + HITBOX.left) {
          obstacle.passed = true
          score++
        }
      }
      obstacles = obstacles.filter((obstacle) => obstacle.x - distance + OBSTACLE_WIDTH > 0)

      const last = obstacles.at(-1)
      const edge = Math.ceil(distance) + worldWidth
      if (!last || last.x + OBSTACLE_SPACING <= edge) {
        const highest = OBSTACLE_MARGIN
        const lowest = ground - GAP_HEIGHT - OBSTACLE_MARGIN
        const from = last ? Math.max(highest, last.gapTop - MAX_GAP_SHIFT) : highest
        const to = last ? Math.min(lowest, last.gapTop + MAX_GAP_SHIFT) : lowest
        obstacles.push({
          x: last ? last.x + OBSTACLE_SPACING : edge + OBSTACLE_WIDTH,
          gapTop: random.rangeFloor(from, to + 1),
          passed: false,
        })
      }
    }

    const boxesOf = ({ x: worldX, gapTop }: Obstacle): Box[] => {
      const x = worldX - distance
      const cabinTop = gapTop - cabin.height
      const pylonTopEdge = gapTop + GAP_HEIGHT
      const towerTop = pylonTopEdge + pylonTop.height
      const cable = x + CABLE_LEFT
      const tower = x + TOWER_LEFT
      return [
        { left: cable, right: cable + CABLE_WIDTH, top: 0, bottom: cabinTop },
        { left: x, right: x + OBSTACLE_WIDTH, top: cabinTop, bottom: gapTop },
        { left: x, right: x + OBSTACLE_WIDTH, top: pylonTopEdge, bottom: towerTop },
        { left: tower, right: tower + pylonSegment.width, top: towerTop, bottom: ground },
      ]
    }

    const hitsObstacle = () =>
      obstacles
        .flatMap(boxesOf)
        .some(
          (box) =>
            birdX + HITBOX.right > box.left &&
            birdX + HITBOX.left < box.right &&
            birdY + HITBOX.top < box.bottom &&
            birdY + HITBOX.bottom > box.top,
        )

    const endRun = () => {
      sinceHit = 0
      if (score <= best) return
      best = score
      saveBest(best)
    }

    const updateTram = (dt: number, scrolled: number) => {
      if (tramX === undefined) {
        nextTram -= dt
        if (nextTram <= 0) tramX = worldWidth
        return
      }
      tramX -= TRAM_SPEED * dt + scrolled
      if (tramX + tramCar.width > 0) return
      tramX = undefined
      nextTram = random.range(...NEXT_TRAM)
    }

    const move = (dt: number) => {
      sinceFlap += dt
      sinceHit += dt
      if (state === "crashed") sinceCrash += dt
      if (state === "ready" || state === "flying") {
        distance += Math.min(START_SPEED + score * SPEED_PER_POINT, TOP_SPEED) * dt
      }
      if (state !== "flying" && state !== "falling") return

      speed = Math.min(speed + GRAVITY * dt, MAX_FALL_SPEED)
      birdY = Math.max(birdY + speed * dt, 0)

      if (state === "flying") {
        updateObstacles()
        if (hitsObstacle()) {
          speed = Math.max(speed, 0)
          setState("falling")
          endRun()
        }
      }

      if (birdY + pigeon.height >= ground) {
        birdY = ground - pigeon.height
        sinceCrash = 0
        if (state === "flying") endRun()
        setState("crashed")
      }
    }

    const update = (dt: number) => {
      const before = distance
      move(dt)
      updateTram(dt, distance - before)
    }

    const birdFrame = (time: number) => {
      if (state === "crashed") return asleep
      if (state === "falling") return wingUp
      const elapsed = state === "ready" ? time / 2 : sinceFlap
      const step = Math.floor(elapsed / WING_FRAME_TIME)
      if (state === "ready") return flapCycle[step % flapCycle.length]!
      return flapCycle[step] ?? (speed > 0 ? wingUp : wingLevel)
    }

    return {
      resize: ({ width, height, canvasHeight, scaleY }) => {
        const previous = `${worldWidth} ${ground}`
        pixel = Math.max(1, Math.round(canvasHeight / TARGET_HEIGHT)) / scaleY
        worldWidth = Math.ceil(width / pixel)
        ground = Math.floor(height / pixel) - GROUND_HEIGHT
        birdX = Math.round(worldWidth * 0.2)
        if (previous === `${worldWidth} ${ground}`) return
        obstacles = []
        birdY = restingY()
        setState("ready")
      },
      render: ({ context, time, deltaTime, scaleX, scaleY }) => {
        update(Math.min(deltaTime, 1 / 30))

        const shake = calm ? 0 : Math.max(0, 1 - sinceHit / SHAKE_TIME) * SHAKE_SIZE
        const shakeX = Math.round(Math.sin(sinceHit * 90) * shake)
        const shakeY = Math.round(Math.cos(sinceHit * 70) * shake)

        const place = (x: number, y: number, w: number, h: number) => {
          const left = snapToPixel((x + shakeX) * pixel, scaleX)
          const top = snapToPixel((y + shakeY) * pixel, scaleY)
          const right = snapToPixel((x + shakeX + w) * pixel, scaleX)
          const bottom = snapToPixel((y + shakeY + h) * pixel, scaleY)
          return [left, top, right - left, bottom - top] as const
        }

        const block = (x: number, y: number, w: number, h: number, color: string) => {
          context.fillStyle = color
          context.fillRect(...place(x, y, w, h))
        }

        const drawSprite = (sprite: Sprite, x: number, y: number, rows = sprite.height) => {
          const { image, width } = sprite
          context.drawImage(image, 0, 0, width, rows, ...place(x, y, width, rows))
        }

        const drawLayer = (layer: Sprite, y: number, offset: number) => {
          const shift = Math.round(offset) % layer.width
          for (let x = -shift; x < worldWidth; x += layer.width) drawSprite(layer, x, y)
        }

        const drawObstacle = ({ x: worldX, gapTop }: Obstacle) => {
          const x = worldX - Math.round(distance)
          const cabinTop = gapTop - cabin.height
          const pylonTopEdge = gapTop + GAP_HEIGHT

          block(x + CABLE_LEFT, 0, CABLE_WIDTH, cabinTop, COLORS.line)
          drawSprite(cabin, x, cabinTop)
          drawSprite(pylonTop, x, pylonTopEdge)

          let y = pylonTopEdge + pylonTop.height
          while (y < ground) {
            drawSprite(pylonSegment, x + TOWER_LEFT, y, Math.min(pylonSegment.height, ground - y))
            y += pylonSegment.height
          }
        }

        const drawText = (text: string, x: number, y: number, color: string, size = 1) => {
          const boxWidth = (text.length * 4 - 1) * size + 4
          block(x - 2, y - 2, boxWidth, 5 * size + 4, COLORS.background)
          for (const [index, character] of [...text].entries()) {
            glyphs[character]?.forEach((row, rowIndex) => {
              for (const [column, cell] of [...row].entries()) {
                if (cell !== "#") continue
                block(x + (index * 4 + column) * size, y + rowIndex * size, size, size, color)
              }
            })
          }
        }

        context.imageSmoothingEnabled = false
        drawSprite(moon, MOON_LEFT, MOON_TOP)
        drawLayer(clouds, CLOUDS_TOP, distance * CLOUD_PACE)
        drawLayer(hill, ground - hill.height, distance * HILL_PACE)
        drawLayer(houses, ground - houses.height, distance * HOUSE_PACE)
        if (tramX !== undefined) drawSprite(tramCar, Math.round(tramX), ground - tramCar.height)
        obstacles.forEach(drawObstacle)
        drawLayer(wall, ground, distance)
        drawLayer(river, ground + wall.height, distance + time * RIVER_DRIFT)

        const bob = state === "ready" ? Math.sin(time * 4) * 3 : 0
        const top = Math.round(birdY + bob)
        drawSprite(birdFrame(time), birdX, top)

        const drawTitle = (text: string) => {
          const titleWidth = (text.length * 4 - 1) * 2
          const x = Math.round((worldWidth - titleWidth) / 2)
          drawText(text, x, restingY() - 34, COLORS.line, 2)
        }

        if (state === "ready") drawTitle(START_TEXT)
        if (state === "crashed") drawTitle(END_TEXT)

        const scoreX = worldWidth - 26
        if (best > 0) drawText(`HI ${String(best).padStart(5, "0")}`, scoreX - 36, 7, COLORS.muted)
        drawText(String(score).padStart(5, "0"), scoreX, 7, COLORS.line)

        if (!calm && sinceHit < FLASH_TIME) {
          block(0, 0, worldWidth, ground + GROUND_HEIGHT + 1, FLASH_COLOR)
        }
      },
      unload: () => {
        canvas.removeEventListener("pointerdown", onPointerDown)
        canvas.removeEventListener("pointerup", onPointerUp)
      },
    }
  },
})
