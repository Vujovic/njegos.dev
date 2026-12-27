import { createRandom, defineSketch, snapToPixel } from "@canvascraft/core"

import { playSound } from "../sound"
import { createSprite, type Sprite } from "../sprite"
import { COLORS } from "./colors"
import { createClouds } from "./scenery/clouds"
import { createRiver, createWall } from "./scenery/floor"
import { createHill } from "./scenery/hill"
import { createHouses, createWindowLights } from "./scenery/houses"
import { createMoon } from "./scenery/moon"
import { createCoo } from "./sounds/coo"
import { createFlap } from "./sounds/flap"
import { glyphs } from "./sprites/glyphs"
import { gondola } from "./sprites/gondola"
import { pigeon } from "./sprites/pigeon"
import { createPoplar, type Poplar } from "./sprites/poplar"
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
const FIRST_OBSTACLE = 160
const RISE_TIME = 0.5
const OBSTACLE_WIDTH = 24
const OBSTACLE_MARGIN = 24
const GAP_HEIGHT = 58
const MAX_GAP_SHIFT = 70
const CABLE_LEFT = 11
const CABLE_WIDTH = 2

const HITBOX = { left: 5, right: 18, top: 4, bottom: 13 }
const BEST_KEY = "flappy-best"

const CLOUD_PACE = 0.08
const HILL_PACE = 0.2
const HOUSE_PACE = 0.5
const RIVER_DRIFT = 6
const RIVER_RUSH = 50
const TRAM_SPEED = 30
const FIRST_TRAM = [4, 10] as const
const NEXT_TRAM = [15, 25] as const

const CLOUDS_TOP = 32
const MOON_LEFT = 12
const MOON_TOP = 10
const SCORE_WIDTH = 20
const SOUND_BUTTON_SPACE = 48
const SCORE_MIDDLE = 23

const FLAP_VOLUME = 0.5
const COO_VOLUME = 0.8
const LIGHT_STEPS = 4

const SHAKE_TIME = 0.3
const SHAKE_SIZE = 3
const FLASH_TIME = 0.1
const FLASH_COLOR = "rgb(255 255 255 / 0.25)"
const START_TEXT = "TAP TO FLY"
const END_TEXT = "GAME OVER"
const TITLE_SIZE = 3
const TITLE_GAP = 26
const PULSE_SPEED = 3.5
const PULSE_STEPS = 5
const WAVE_SPEED = 5
const POP_FRAME_TIME = 0.05
const POP_SIZES = [-2, -1, 0, 1, 1]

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
  poplar: Poplar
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

export { createSong as createMusic } from "./sounds/song"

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
    const tramCar = createSprite(tram, TRAM_COLORS)
    const moon = createMoon()
    const clouds = createClouds()
    const hill = createHill()
    const houses = createHouses()
    const windowLights = createWindowLights(3)
    const flapSound = createFlap()
    const cooSound = createCoo()
    const wall = createWall()
    const river = createRiver(GROUND_HEIGHT - wall.height + 1)

    let state: State = "ready"
    let pixel = 1
    let worldWidth = 0
    let ground = TARGET_HEIGHT - GROUND_HEIGHT
    let birdX = 0
    let safeTop = 0
    let safeRight = 0
    let safeLeft = 0
    let birdY = 0
    let speed = 0
    let sinceFlap = 0
    let sinceStart = 0
    let sinceCrash = 0
    let sinceHit = SHAKE_TIME
    let distance = 0
    let clock = 0
    let lastFrame = 0
    let drift = 0
    let tramX: number | undefined
    let nextTram = random.range(...FIRST_TRAM)
    let obstacles: Obstacle[] = []
    let score = 0
    let best = loadBest()

    const safeSpace = (side: string) => {
      const space = getComputedStyle(canvas).getPropertyValue(`--safe-${side}`)
      return Math.ceil((parseFloat(space) || 0) / pixel)
    }

    const updateSafeSpace = () => {
      safeTop = safeSpace("top")
      safeRight = safeSpace("right")
      safeLeft = safeSpace("left")
    }

    const restingY = () => Math.round(ground * 0.45)

    const setState = (next: State) => {
      state = next
      canvas.style.touchAction = next === "flying" || next === "falling" ? "none" : "pan-y"
    }

    const flap = () => {
      speed = FLAP_SPEED
      sinceFlap = 0
      playSound(flapSound, FLAP_VOLUME, random.range(0.9, 1.1))
    }

    const start = () => {
      if (state === "crashed" && sinceCrash < RESTART_DELAY) return
      birdY = restingY()
      obstacles = []
      score = 0
      sinceStart = 0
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

    const preventZoom = (event: TouchEvent) => {
      if (event.cancelable) event.preventDefault()
    }

    setState("ready")
    canvas.addEventListener("pointerdown", onPointerDown)
    canvas.addEventListener("pointerup", onPointerUp)
    canvas.addEventListener("touchend", preventZoom, { passive: false })

    const updateObstacles = () => {
      for (const obstacle of obstacles) {
        if (obstacle.passed) continue
        if (obstacle.x - distance + OBSTACLE_WIDTH < birdX + HITBOX.left) {
          obstacle.passed = true
          score++
        }
      }
      obstacles = obstacles.filter((obstacle) => obstacle.x - distance + OBSTACLE_WIDTH > 0)

      const start = Math.ceil(distance)
      const edge = start + worldWidth
      const highest = OBSTACLE_MARGIN + safeTop
      const lowest = ground - GAP_HEIGHT - OBSTACLE_MARGIN
      let last = obstacles.at(-1)
      while (!last || last.x + OBSTACLE_SPACING <= edge) {
        const from = last ? Math.max(highest, last.gapTop - MAX_GAP_SHIFT) : highest
        const to = last ? Math.min(lowest, last.gapTop + MAX_GAP_SHIFT) : lowest
        const gapTop = random.rangeFloor(from, to + 1)
        last = {
          x: last
            ? last.x + OBSTACLE_SPACING
            : Math.min(start + birdX + FIRST_OBSTACLE, edge + OBSTACLE_WIDTH),
          gapTop,
          poplar: createPoplar(ground - gapTop - GAP_HEIGHT, random.rangeFloor(0, 1000)),
          passed: false,
        }
        obstacles.push(last)
      }
    }

    const boxesOf = ({ x: worldX, gapTop }: Obstacle): Box[] => {
      const x = worldX - distance
      const cabinTop = gapTop - cabin.height
      const cable = x + CABLE_LEFT
      return [
        { left: cable, right: cable + CABLE_WIDTH, top: 0, bottom: cabinTop },
        { left: x, right: x + OBSTACLE_WIDTH, top: cabinTop, bottom: gapTop },
      ]
    }

    const hitsPoplar = ({ x: worldX, gapTop, poplar }: Obstacle) => {
      const x = worldX - distance
      const top = gapTop + GAP_HEIGHT
      const from = Math.max(0, Math.floor(birdY + HITBOX.top - top))
      const to = Math.max(0, Math.ceil(birdY + HITBOX.bottom - top))
      return poplar.edges
        .slice(from, to)
        .some(
          ({ left, right }) => birdX + HITBOX.right > x + left && birdX + HITBOX.left < x + right,
        )
    }

    const hitsObstacle = () =>
      obstacles.some(hitsPoplar) ||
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
      playSound(cooSound, COO_VOLUME, random.range(0.95, 1.05))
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
      sinceStart += dt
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

    const birdFrame = () => {
      if (state === "crashed") return asleep
      if (state === "falling") return wingUp
      const elapsed = state === "ready" ? clock / 2 : sinceFlap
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
      render: ({ context, audio, scaleX, scaleY }) => {
        const now = performance.now() / 1000
        const dt = lastFrame === 0 ? 0 : Math.min(now - lastFrame, 1 / 30)
        lastFrame = now
        clock += dt
        drift += (RIVER_DRIFT + audio.level * RIVER_RUSH) * dt
        update(dt)
        if (state === "ready") updateSafeSpace()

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

        const drawObstacle = ({ x: worldX, gapTop, poplar }: Obstacle) => {
          const x = worldX - Math.round(distance)
          const hidden = calm ? 0 : Math.max(0, 1 - sinceStart / RISE_TIME) ** 2
          const cabinTop = gapTop - cabin.height - Math.round(gapTop * hidden)
          const sunk = Math.round(poplar.height * hidden)

          if (cabinTop > 0) block(x + CABLE_LEFT, 0, CABLE_WIDTH, cabinTop, COLORS.line)
          drawSprite(cabin, x, cabinTop)
          drawSprite(poplar, x, gapTop + GAP_HEIGHT + sunk, poplar.height - sunk)
        }

        const drawGlyph = (
          character: string,
          x: number,
          y: number,
          color: string,
          size: number,
        ) => {
          glyphs[character]?.forEach((row, rowIndex) => {
            for (const [column, cell] of [...row].entries()) {
              if (cell === "#") block(x + column * size, y + rowIndex * size, size, size, color)
            }
          })
        }

        const drawText = (text: string, x: number, y: number, color: string, size = 1) => {
          const boxWidth = (text.length * 4 - 1) * size + 4
          block(x - 2, y - 2, boxWidth, 5 * size + 4, COLORS.background)
          for (const [index, character] of [...text].entries()) {
            drawGlyph(character, x + index * 4 * size, y, color, size)
          }
        }

        context.imageSmoothingEnabled = false
        drawSprite(moon, MOON_LEFT + safeLeft, MOON_TOP + safeTop)
        drawLayer(clouds, CLOUDS_TOP + safeTop, distance * CLOUD_PACE)
        drawLayer(hill, ground - hill.height, distance * HILL_PACE)
        drawLayer(houses, ground - houses.height, distance * HOUSE_PACE)
        if (!calm && audio.level > 0) {
          for (const [index, loudness] of [audio.bass, audio.mid, audio.treble].entries()) {
            context.globalAlpha = Math.min(
              1,
              Math.round(loudness * 1.6 * LIGHT_STEPS) / LIGHT_STEPS,
            )
            drawLayer(windowLights[index]!, ground - houses.height, distance * HOUSE_PACE)
          }
          context.globalAlpha = 1
        }
        if (tramX !== undefined) drawSprite(tramCar, Math.round(tramX), ground - tramCar.height)
        obstacles.forEach(drawObstacle)
        drawLayer(wall, ground, distance)
        drawLayer(river, ground + wall.height, distance + drift)

        const bob = state === "ready" ? Math.sin(clock * 4) * 3 : 0
        const top = Math.round(birdY + bob)
        drawSprite(birdFrame(), birdX, top)

        const drawTitle = (text: string, wave: number, grow: number) => {
          const columns = text.length * 4 - 1
          const fullSize = Math.min(TITLE_SIZE, Math.floor((worldWidth - 4) / columns))
          const size = Math.max(1, fullSize + grow)
          const left = Math.round((worldWidth - columns * size) / 2)
          const middle = restingY() - TITLE_GAP - fullSize * 2.5
          const y = Math.round(middle - size * 2.5)
          const pulse = calm ? 0 : 0.5 - 0.5 * Math.cos(clock * PULSE_SPEED)

          block(left - 2, y - 3, columns * size + 4, size * 5 + 6, COLORS.background)
          for (const [index, character] of [...text].entries()) {
            const x = left + index * 4 * size
            const lift = calm ? 0 : Math.round(Math.sin(clock * WAVE_SPEED - index * 0.6) * wave)
            drawGlyph(character, x, y + lift, COLORS.line, size)
            context.globalAlpha = Math.round(pulse * PULSE_STEPS) / PULSE_STEPS
            drawGlyph(character, x, y + lift, COLORS.moon, size)
            context.globalAlpha = 1
          }
        }

        if (state === "ready") drawTitle(START_TEXT, 1, 0)
        if (state === "crashed") {
          const popFrame = Math.floor(sinceCrash / POP_FRAME_TIME)
          drawTitle(END_TEXT, 0, calm ? 0 : (POP_SIZES[popFrame] ?? 0))
        }

        const scoreY = safeTop + Math.round(SCORE_MIDDLE / pixel - 2.5)
        const scoreX = worldWidth - safeRight - Math.ceil(SOUND_BUTTON_SPACE / pixel) - SCORE_WIDTH
        if (best > 0)
          drawText(`HI ${String(best).padStart(5, "0")}`, scoreX - 36, scoreY, COLORS.muted)
        drawText(String(score).padStart(5, "0"), scoreX, scoreY, COLORS.line)

        if (!calm && sinceHit < FLASH_TIME) {
          block(0, 0, worldWidth, ground + GROUND_HEIGHT + 1, FLASH_COLOR)
        }
      },
      unload: () => {
        canvas.removeEventListener("pointerdown", onPointerDown)
        canvas.removeEventListener("pointerup", onPointerUp)
        canvas.removeEventListener("touchend", preventZoom)
      },
    }
  },
})
