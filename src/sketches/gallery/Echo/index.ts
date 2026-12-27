import {
  clamp,
  createRandom,
  defineSketch,
  easeOutCubic,
  lerp,
  linspace,
  mod,
  param,
} from "@canvascraft/core"

import type { Point } from "@canvascraft/core"

import { lengthOf, pointAt, randomLoop, tuneLine } from "./lines"
import { createBand } from "./band"

interface Line {
  player: number
  points: Point[]
  laps: number
  start: number
  notes: number[]
}

const ROUND = 16
const STEPS = 16
const GRID = 0.25
const AHEAD = 0.05
const TAIL = 0.14
const TAIL_STEPS = 48
const RING = 0.9
const PREVIEW_LINES = 3
const BUTTONS = ["Undo", "Clear"]
const BUTTON_WIDTH = 64
const BUTTON_HEIGHT = 44
const INK = "#ffffff"
const TEXT = "#9ca8b4"
const BACKGROUND = "#121518"
const COLORS = ["#e75a51", "#4fa3d9", "#ffac33", "#6fbf9a", "#c25b94"]

const colorOf = (player: number) => COLORS[player % COLORS.length]!

const unitOf = (width: number, height: number) => Math.sqrt(Math.min(width, height)) * 0.17

export const panel = true

export default defineSketch({
  settings: {
    name: "Echo",
    background: BACKGROUND,
    animate: true,
    duration: ROUND,
    persistParams: false,
    hotkeys: { undo: false, redo: false },
  },
  params: { sound: param.boolean(false, { label: "Sound" }) },
  sketch: ({ canvas, params, settings }) => {
    const preview = settings.playing === false
    let lines: Line[] = []
    let past: Line[][] = []
    let drawn: Point[] = []
    let onButton = false
    let size: Point | undefined
    let band: ReturnType<typeof createBand> | undefined

    const change = (next: Line[]) => {
      past.push(lines)
      lines = next
    }

    const undo = () => {
      lines = past.pop() ?? lines
    }

    const clear = () => {
      if (lines.length > 0) change([])
    }

    const addLine = (path: Point[], width: number, height: number, time: number) => {
      const unit = unitOf(width, height)
      const side = Math.min(width, height)
      const length = lengthOf(path)
      if (length < unit * 8) return
      const [ax, ay] = path[0]!
      const [bx, by] = path.at(-1)!
      const closed = Math.hypot(bx - ax, by - ay) < Math.min(side * 0.12, length * 0.2)
      const trip = closed ? length : length * 2
      const laps = trip > side * 3 ? 1 : trip > side * 1.2 ? 2 : 4
      const start = ((Math.ceil(time / GRID) * GRID) / ROUND) * laps
      const player = (lines.at(-1)?.player ?? -1) + 1
      change([...lines, { player, laps, start, ...tuneLine(path, closed, STEPS, unit * 1.5) }])
    }

    const onPointerDown = ({ offsetX, offsetY }: PointerEvent) => {
      const button = Math.floor(offsetX / BUTTON_WIDTH)
      onButton = past.length > 0 && offsetY < BUTTON_HEIGHT && button < BUTTONS.length
      if (onButton) [undo, clear][button]?.()
    }

    const onPointerUp = () => band?.wake()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "z" || event.shiftKey || !(event.metaKey || event.ctrlKey)) return
      event.preventDefault()
      undo()
    }

    if (!preview) {
      canvas.style.touchAction = "none"
      canvas.addEventListener("pointerdown", onPointerDown)
      canvas.addEventListener("pointerup", onPointerUp)
      window.addEventListener("keydown", onKeyDown)
    }

    return {
      resize: ({ width, height }) => {
        if (preview && !size) {
          const random = createRandom("echo")
          for (let count = 0; count < PREVIEW_LINES; count++) {
            const path = randomLoop(random).map(([x, y]): Point => [x * width, y * height])
            addLine(path, width, height, 0)
          }
        }
        const [oldWidth, oldHeight] = size ?? [width, height]
        size = [width, height]
        for (const line of new Set([lines, ...past].flat())) {
          line.points = line.points.map(([x, y]) => [
            (x / oldWidth) * width,
            (y / oldHeight) * height,
          ])
        }
      },
      unload: () => {
        canvas.removeEventListener("pointerdown", onPointerDown)
        canvas.removeEventListener("pointerup", onPointerUp)
        window.removeEventListener("keydown", onKeyDown)
        band?.close()
      },
      render: ({ context, width, height, playhead, time, deltaTime, pointer, exporting }) => {
        const unit = unitOf(width, height)

        if (params.sound && !band) {
          band = createBand()
          band.wake()
        }

        if (!pointer.down) {
          if (drawn.length > 0) addLine(drawn, width, height, time)
          drawn = []
          onButton = false
        } else if (!preview && !onButton) {
          const next: Point = [clamp(pointer.x, 0, width), clamp(pointer.y, 0, height)]
          const last = drawn.at(-1)
          if (!last || Math.hypot(next[0] - last[0], next[1] - last[1]) > unit) drawn.push(next)
        }

        const circle = ([x, y]: Point, radius: number) => {
          context.beginPath()
          context.arc(x, y, radius, 0, Math.PI * 2)
        }
        context.lineCap = "round"
        context.lineJoin = "round"

        context.globalAlpha = 0.3
        context.lineWidth = unit * 0.8
        for (const { player, points } of lines) {
          context.strokeStyle = colorOf(player)
          context.beginPath()
          for (const [x, y] of points) context.lineTo(x, y)
          context.closePath()
          context.stroke()
        }
        context.globalAlpha = 1

        for (const { player, points, laps, start, notes } of lines) {
          const head = playhead * laps - start
          context.strokeStyle = colorOf(player)
          context.fillStyle = colorOf(player)

          for (const step of linspace(TAIL_STEPS)) {
            context.lineWidth = unit * lerp(0.8, 2, step)
            context.beginPath()
            context.moveTo(...pointAt(points, head - TAIL * (1 - step)))
            context.lineTo(...pointAt(points, head - TAIL * (1 - step - 1 / TAIL_STEPS)))
            context.stroke()
          }

          for (const note of notes) {
            const place = pointAt(points, note)
            const since = (mod(head - note, 1) * ROUND) / laps
            const until = (mod(note - head, 1) * ROUND) / laps
            if (params.sound && !exporting && until < AHEAD && until >= AHEAD - deltaTime)
              band?.play(player, 1 - place[1] / height, until)
            const ring = easeOutCubic(clamp(since / RING))
            circle(place, unit * lerp(2.4, 1.3, ring))
            context.fill()
            circle(place, unit * lerp(2, 7, ring))
            context.globalAlpha = 1 - ring
            context.lineWidth = unit * 0.6
            context.stroke()
            context.globalAlpha = 1
          }

          circle(pointAt(points, head), unit * 2.4)
          context.fill()
        }

        if (drawn.length > 0) {
          context.strokeStyle = colorOf((lines.at(-1)?.player ?? -1) + 1)
          context.fillStyle = INK
          context.lineWidth = unit * 2
          context.beginPath()
          for (const [x, y] of drawn) context.lineTo(x, y)
          context.stroke()
          circle(drawn.at(-1)!, unit * 2.4)
          context.fill()
        }

        if (preview || exporting) return
        context.fillStyle = TEXT
        context.font = '14px "Source Code Pro Variable", monospace'
        context.textAlign = "center"
        context.textBaseline = "middle"
        if (lines.length === 0 && drawn.length === 0)
          context.fillText("Draw something", width / 2, height / 2)
        if (past.length === 0) return
        for (const [index, label] of BUTTONS.entries())
          context.fillText(label, (index + 0.5) * BUTTON_WIDTH, BUTTON_HEIGHT / 2)
      },
    }
  },
})
