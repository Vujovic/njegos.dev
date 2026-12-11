import {
  clamp,
  color,
  createRandom,
  createSpatialHash,
  defineSketch,
  easeOutCubic,
  lerp,
  poissonDisk,
} from "@canvascraft/core"

import type { Point } from "@canvascraft/core"

interface Dot {
  position: Point
  born: number
  life: number
}

interface Leg {
  dot: Dot
  grabbed: number
  released: number
}

const MAX_LEGS = 8
const GRAB_TIME = 0.25
const RELEASE_TIME = 0.35

export default defineSketch({
  settings: { background: "#121518", animate: true },
  sketch: () => {
    const random = createRandom("spider")
    let dots: Dot[] = []
    let legs: Leg[] = []
    let reach = 90
    let hash = createSpatialHash<Dot>(reach)
    let spawnEvery = 0.2
    let spawnTimer = 0
    const body: Point = [0, 0]
    let heading = random.range(Math.PI * 2)

    const fade = (dot: Dot, time: number) => {
      const age = time - dot.born
      return clamp(Math.min(age / 1.5, (dot.life - age) / 1.5))
    }

    return {
      resize: ({ width, height, time }) => {
        reach = Math.min(width, height) * 0.18
        hash = createSpatialHash<Dot>(reach)
        dots = poissonDisk({
          width,
          height,
          minDistance: reach * 0.4,
          random: random.fork("dots").value,
        }).map((position) => {
          const life = random.range(10, 18)
          return { position, born: time - random.range(life), life }
        })
        spawnEvery = 14 / dots.length
        legs = []
        body[0] = width / 2
        body[1] = height / 2
      },
      render: ({ context, width, height, time, deltaTime }) => {
        const dt = Math.min(deltaTime, 1 / 30)

        spawnTimer -= dt
        while (spawnTimer <= 0) {
          spawnTimer += spawnEvery * random.range(0.5, 1.5)
          dots.push({
            position: [random.range(width), random.range(height)],
            born: time,
            life: random.range(10, 18),
          })
        }
        dots = dots.filter((dot) => time - dot.born < dot.life)
        hash.clear()
        for (const dot of dots) hash.insert(dot.position, dot)

        const toCenter = Math.atan2(height / 2 - body[1], width / 2 - body[0])
        const edge = clamp(
          Math.max(Math.abs(body[0] / width - 0.5), Math.abs(body[1] / height - 0.5)) * 4 - 1,
        )
        const turn =
          random.noise1D(time * 0.15) * 0.6 +
          Math.atan2(Math.sin(toCenter - heading), Math.cos(toCenter - heading)) * edge * 1.5
        heading += turn * dt
        const speed = reach * 0.35
        body[0] += Math.cos(heading) * speed * dt
        body[1] += Math.sin(heading) * speed * dt

        const distanceTo = (dot: Dot) =>
          Math.hypot(dot.position[0] - body[0], dot.position[1] - body[1])

        for (const leg of legs) {
          const gone = time - leg.dot.born > leg.dot.life - 0.6
          if (leg.released < 0 && (gone || distanceTo(leg.dot) > reach)) leg.released = time
        }
        legs = legs.filter((leg) => leg.released < 0 || time - leg.released < RELEASE_TIME)

        const holding = new Set(legs.map((leg) => leg.dot))
        const active = legs.filter((leg) => leg.released < 0).length
        const free = hash
          .query(body, reach * 0.85)
          .filter((dot) => !holding.has(dot) && fade(dot, time) > 0.6)
          .sort((a, b) => distanceTo(a) - distanceTo(b))
        for (const dot of free.slice(0, MAX_LEGS - active))
          legs.push({ dot, grabbed: time, released: -1 })

        for (const dot of dots) {
          const held = holding.has(dot)
          context.fillStyle = held
            ? color.toCss(color.gradient(["#e75a51", "#3457d5"], dot.position[0] / width))
            : `rgb(156 168 180 / ${fade(dot, time) * 0.3})`
          context.beginPath()
          context.arc(dot.position[0], dot.position[1], held ? 2.8 : 2.2, 0, Math.PI * 2)
          context.fill()
        }

        context.lineWidth = 1.2
        context.lineCap = "round"
        context.lineJoin = "round"
        context.strokeStyle = "rgb(156 168 180 / 0.6)"
        const segment = reach * 0.58

        for (const leg of legs) {
          const out = easeOutCubic(clamp((time - leg.grabbed) / GRAB_TIME))
          const back =
            leg.released < 0 ? 0 : easeOutCubic(clamp((time - leg.released) / RELEASE_TIME))
          const t = out * (1 - back)
          const foot: Point = [
            lerp(body[0], leg.dot.position[0], t),
            lerp(body[1], leg.dot.position[1], t),
          ]

          const dx = foot[0] - body[0]
          const dy = foot[1] - body[1]
          const length = Math.hypot(dx, dy)
          if (length < 0.5) continue
          const rise = Math.sqrt(Math.max(0, segment ** 2 - (length / 2) ** 2)) * 0.6
          const side = Math.sign(Math.cos(heading) * dy - Math.sin(heading) * dx) || 1
          const knee: Point = [
            body[0] + dx / 2 - (dy / length) * rise * side,
            body[1] + dy / 2 + (dx / length) * rise * side,
          ]

          context.beginPath()
          context.moveTo(body[0], body[1])
          context.lineTo(knee[0], knee[1])
          context.lineTo(foot[0], foot[1])
          context.stroke()
        }

        context.fillStyle = "#ffffff"
        context.beginPath()
        context.arc(body[0], body[1], reach * 0.06, 0, Math.PI * 2)
        context.fill()
        context.beginPath()
        context.arc(
          body[0] + Math.cos(heading) * reach * 0.09,
          body[1] + Math.sin(heading) * reach * 0.09,
          reach * 0.035,
          0,
          Math.PI * 2,
        )
        context.fill()
      },
    }
  },
})
