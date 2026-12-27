import {
  clamp,
  createRandom,
  defineSketch,
  inverseLerp,
  lerpArray,
  mapRange,
  textToPoints,
} from "@canvascraft/core"

interface Dot {
  homeX: number
  homeY: number
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rgb: string
}

export default defineSketch({
  settings: { background: "#121518", animate: true },
  sketch: () => {
    const random = createRandom("404")
    let dots: Dot[] = []
    let spacing = 8

    return {
      resize: ({ width, height }) => {
        const size = Math.min(width * 0.42, height * 0.6)
        spacing = Math.max(5, size / 22)
        const points = textToPoints("404", {
          font: `600 ${size}px sans-serif`,
          x: width / 2,
          y: height / 2,
          align: "center",
          baseline: "middle",
          spacing,
        })
        const xs = points.map(([x]) => x)
        const left = Math.min(...xs)
        const right = Math.max(...xs)
        dots = points.map(([x, y]) => ({
          homeX: x,
          homeY: y,
          x,
          y,
          vx: 0,
          vy: 0,
          size: random.range(0.6, 1.1),
          rgb: lerpArray([231, 90, 81], [52, 87, 213], inverseLerp(left, right, x))
            .map(Math.round)
            .join(", "),
        }))
      },
      render: ({ context, time, deltaTime, pointer, width }) => {
        const dt = Math.min(deltaTime, 1 / 30)
        const reach = width * 0.4
        const wander = spacing * 6

        for (const dot of dots) {
          dot.vx += (dot.homeX - dot.x) * 10 * dt
          dot.vy += (dot.homeY - dot.y) * 10 * dt

          if (pointer.inside) {
            const dx = dot.x - pointer.x
            const dy = dot.y - pointer.y
            const distance = Math.hypot(dx, dy) || 1
            if (distance < reach) {
              const push = (1 - distance / reach) ** 2 * 2600 * dt
              const [cx, cy] = random.curl2D(dot.homeX, dot.homeY, time * 20, 0.004)
              dot.vx += (dx / distance + cx * 0.4) * push
              dot.vy += (dy / distance + cy * 0.4) * push
            }
          }

          const friction = Math.exp(-5.5 * dt)
          dot.vx *= friction
          dot.vy *= friction
          dot.x += dot.vx * dt
          dot.y += dot.vy * dt

          const away = clamp(Math.hypot(dot.x - dot.homeX, dot.y - dot.homeY) / wander)
          const alpha = mapRange(away, 0, 1, 0.85, 0.25, true)
          const radius = spacing * 0.22 * dot.size

          context.fillStyle = `rgba(${dot.rgb}, ${alpha})`
          context.beginPath()
          context.arc(dot.x, dot.y, radius, 0, Math.PI * 2)
          context.fill()
        }
      },
    }
  },
})
