import type { Direction } from "./grid"

const SWIPE_LENGTH = 18

const KEYS: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowRight: "right",
  ArrowDown: "down",
  ArrowLeft: "left",
}

interface Actions {
  start: () => void
  steer: (direction: Direction) => void
}

export function listenToControls(canvas: HTMLCanvasElement, { start, steer }: Actions) {
  const events = new AbortController()
  const { signal } = events
  let origin: { x: number; y: number } | undefined
  let swiped = false

  canvas.addEventListener(
    "pointerdown",
    (event) => {
      if (!event.isPrimary || event.button !== 0) return
      origin = { x: event.clientX, y: event.clientY }
      swiped = false
      canvas.setPointerCapture(event.pointerId)
    },
    { signal },
  )

  canvas.addEventListener(
    "pointermove",
    (event) => {
      if (!origin || !event.isPrimary) return
      const x = event.clientX - origin.x
      const y = event.clientY - origin.y
      if (Math.max(Math.abs(x), Math.abs(y)) < SWIPE_LENGTH) return
      if (Math.abs(x) > Math.abs(y)) steer(x > 0 ? "right" : "left")
      else steer(y > 0 ? "down" : "up")
      origin = { x: event.clientX, y: event.clientY }
      swiped = true
    },
    { signal },
  )

  canvas.addEventListener(
    "pointerup",
    (event) => {
      if (!origin || !event.isPrimary) return
      origin = undefined
      if (!swiped) start()
    },
    { signal },
  )

  canvas.addEventListener("pointercancel", () => (origin = undefined), { signal })

  canvas.addEventListener(
    "touchend",
    (event) => {
      if (event.cancelable) event.preventDefault()
    },
    { signal, passive: false },
  )

  window.addEventListener(
    "keydown",
    (event) => {
      const direction = KEYS[event.key]
      if (!direction || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      event.preventDefault()
      if (event.repeat) return
      start()
      steer(direction)
    },
    { signal },
  )

  return () => events.abort()
}
