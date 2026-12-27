import { clamp, lerp, linspace, mod } from "@canvascraft/core"

import type { Point, Random } from "@canvascraft/core"

interface Bend {
  place: number
  step: number
  turn: number
}

const DETAIL = 480
const REACH = 12
const SHARP = 0.45

export const lengthOf = (points: Point[]) =>
  points.reduce((sum, [x, y], index) => {
    const [px, py] = points[Math.max(0, index - 1)]!
    return sum + Math.hypot(x - px, y - py)
  }, 0)

export const pointAt = (points: Point[], t: number): Point => {
  const place = mod(t, 1) * points.length
  const index = Math.floor(place) % points.length
  const from = points[index]!
  const to = points[(index + 1) % points.length]!
  return [lerp(from[0], to[0], place % 1), lerp(from[1], to[1], place % 1)]
}

export const randomLoop = (random: Random): Point[] => {
  const wave = () => {
    const parts = [1, 2, 3].map((turns) => ({
      turns,
      size: random.range(0.4, 1) / turns,
      shift: random.range(Math.PI * 2),
    }))
    const values = linspace(DETAIL).map((t) =>
      parts.reduce(
        (sum, { turns, size, shift }) => sum + size * Math.sin(t * turns * Math.PI * 2 + shift),
        0,
      ),
    )
    const low = Math.min(...values)
    const high = Math.max(...values)
    const span = random.range(0.55, 0.85)
    const start = random.range(0.08, 0.92 - span)
    return values.map((value) => start + ((value - low) / (high - low)) * span)
  }
  const ys = wave()
  return wave().map((x, index) => [x, ys[index]!])
}

const spaceEvenly = (points: Point[]): Point[] => {
  const closed = [...points, points[0]!]
  const lengths = [0]
  for (let i = 1; i < closed.length; i++) {
    const [ax, ay] = closed[i - 1]!
    const [bx, by] = closed[i]!
    lengths.push(lengths[i - 1]! + Math.hypot(bx - ax, by - ay))
  }
  let next = 1
  return linspace(DETAIL).map((t) => {
    const target = t * lengths.at(-1)!
    while (lengths[next]! < target) next++
    const part = (target - lengths[next - 1]!) / (lengths[next]! - lengths[next - 1]!)
    const from = closed[next - 1]!
    const to = closed[next]!
    return [lerp(from[0], to[0], part), lerp(from[1], to[1], part)]
  })
}

const smooth = (points: Point[], reach: number): Point[] =>
  points.map((_, index) => {
    let x = 0
    let y = 0
    for (let offset = -reach; offset <= reach; offset++) {
      const near = points[mod(index + offset, points.length)]!
      x += near[0]
      y += near[1]
    }
    return [x / (reach * 2 + 1), y / (reach * 2 + 1)]
  })

const findBends = (points: Point[], steps: number): Bend[] => {
  const turns = points.map(([x, y], index) => {
    const [ax, ay] = points[mod(index - REACH, points.length)]!
    const [bx, by] = points[mod(index + REACH, points.length)]!
    const turn = Math.atan2(by - y, bx - x) - Math.atan2(y - ay, x - ax)
    return Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)))
  })
  const sharpest = new Map<number, Bend>()
  for (const [index, turn] of turns.entries()) {
    const near = linspace(REACH * 2 + 1).map(
      (t) => turns[mod(index - REACH + Math.round(t * (REACH * 2 + 1)), points.length)]!,
    )
    if (turn < SHARP || turn < Math.max(...near)) continue
    const place = index / points.length
    const step = Math.round(place * steps) / steps
    if (turn > (sharpest.get(step)?.turn ?? 0)) sharpest.set(step, { place, step, turn })
  }
  return [...sharpest.values()]
}

export const tuneLine = (path: Point[], closed: boolean, steps: number, softness: number) => {
  const there = closed ? path : [...path, ...path.toReversed().slice(1, -1)]
  const even = spaceEvenly(there)
  const reach = Math.round(clamp((softness * DETAIL) / lengthOf(even), 1, DETAIL / 16))
  const points = smooth(smooth(even, reach), reach)

  const found = findBends(points, steps)
  const start = { place: 0, step: 0 }
  const end = { place: 1, step: 1 }
  const ways = found
    .filter(({ step }) => step > 0 && step < (closed ? 1 : 0.5))
    .map(({ place, step }) => ({ place, step }))
  const bends = closed
    ? ways
    : [
        ...ways,
        { place: 0.5, step: 0.5 },
        ...ways.toReversed().map(({ place, step }) => ({ place: 1 - place, step: 1 - step })),
      ]
  const stops = [start, ...bends, end]
  const onTime = linspace(DETAIL).map((t) => {
    const next = stops.findIndex(({ step }) => step > t)
    const from = stops[next - 1]!
    const to = stops[next]!
    return pointAt(points, lerp(from.place, to.place, (t - from.step) / (to.step - from.step)))
  })
  const notes = closed && bends.length < 2 ? linspace(4) : [0, ...bends.map(({ step }) => step)]
  return { points: onTime, notes }
}
