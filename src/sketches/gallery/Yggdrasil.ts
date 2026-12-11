import {
  clamp,
  createQuadtree,
  createRandom,
  defineSketch,
  easeInQuad,
  easeOutBack,
  poissonDisk,
} from "@canvascraft/core"

import type { Point, Quadtree } from "@canvascraft/core"

interface Node {
  position: Point
  parent: number
  born: number
  weight: number
}

interface Leaf {
  position: Point
  angle: number
  length: number
  delay: number
  color: string
  spin: number
  drift: number
}

const STEPS_PER_SECOND = 14
const BLOOM = 3
const HOLD = 6
const FALL = 3.5
const LEAF_COLORS = ["#5fae8c", "#7cc2a0", "#4d9a86", "#8fcfae"]

export default defineSketch({
  settings: { background: "#0b0f12", animate: true },
  sketch: () => {
    const root = createRandom("veins")
    let round = 0
    let random = root.fork("round-0")
    let nodes: Node[] = []
    let attractors: Point[] = []
    let leaves: Leaf[] = []
    let tree: Quadtree<number> = createQuadtree([
      [0, 0],
      [1, 1],
    ])
    let step = 3
    let influence = 60
    let kill = 6
    let clock = 0
    let finished = -1
    let wasDown = false

    const addNode = (position: Point, parent: number, time: number) => {
      const index = nodes.length
      nodes.push({ position, parent, born: time, weight: 1 })
      tree.insert(position, index)
      for (let up = parent; up >= 0; up = nodes[up]!.parent) nodes[up]!.weight++
      return index
    }

    const start = (width: number, height: number, time: number) => {
      random = root.fork(`round-${round++}`)
      const size = Math.min(width, height)
      step = Math.max(2, size * 0.006)
      influence = size * 0.12
      kill = step * 2
      const margin = size * 0.06
      attractors = poissonDisk({
        width: width - margin * 2,
        height: height - margin * 2,
        minDistance: size * 0.035,
        random: random.value,
      }).map(([x, y]) => [x + margin, y + margin])
      nodes = []
      leaves = []
      tree = createQuadtree([
        [-width, -height],
        [width * 2, height * 2],
      ])
      const angle = random.range(Math.PI * 2)
      const offset = random.range(size * 0.15)
      addNode(
        [width / 2 + Math.cos(angle) * offset, height / 2 + Math.sin(angle) * offset],
        -1,
        time,
      )
      clock = 0
      finished = -1
    }

    const grow = (time: number) => {
      const pulls = new Map<number, Point>()
      for (const attractor of attractors) {
        const nearest = tree.nearest(attractor, influence)
        if (nearest === undefined) continue
        const [nx, ny] = nodes[nearest]!.position
        const dx = attractor[0] - nx
        const dy = attractor[1] - ny
        const length = Math.hypot(dx, dy) || 1
        const pull = pulls.get(nearest) ?? [0, 0]
        pull[0] += dx / length
        pull[1] += dy / length
        pulls.set(nearest, pull)
      }

      if (pulls.size === 0) {
        if (attractors.length === 0 || nodes.length > 1) return false
        const [x, y] = nodes[0]!.position
        const target = attractors.reduce((a, b) =>
          Math.hypot(a[0] - x, a[1] - y) < Math.hypot(b[0] - x, b[1] - y) ? a : b,
        )
        pulls.set(0, [target[0] - x, target[1] - y])
      }

      for (const [index, [px, py]] of pulls) {
        const jitter = random.range(-0.15, 0.15)
        const angle = Math.atan2(py, px) + jitter
        const [x, y] = nodes[index]!.position
        addNode([x + Math.cos(angle) * step, y + Math.sin(angle) * step], index, time)
      }

      attractors = attractors.filter((attractor) => tree.nearest(attractor, kill) === undefined)
      return true
    }

    const sprout = () => {
      const [rootX, rootY] = nodes[0]!.position
      const far = Math.max(
        ...nodes.map(({ position: [x, y] }) => Math.hypot(x - rootX, y - rootY)),
        1,
      )
      for (const node of nodes) {
        if (node.parent < 0) continue
        const tip = node.weight === 1
        if (!(tip ? random.chance(0.9) : node.weight <= 4 && random.chance(0.18))) continue
        const parent = nodes[node.parent]!
        const direction = Math.atan2(
          node.position[1] - parent.position[1],
          node.position[0] - parent.position[0],
        )
        const side = random.chance(0.5) ? 1 : -1
        const [x, y] = node.position
        leaves.push({
          position: [x, y],
          angle: direction + (tip ? random.range(-0.25, 0.25) : side * random.range(0.5, 0.9)),
          length: step * random.range(5, 8),
          delay: (Math.hypot(x - rootX, y - rootY) / far) * (BLOOM - 0.8) + random.range(0.3),
          color: random.pick(LEAF_COLORS),
          spin: random.range(-2, 2),
          drift: random.range(-1, 1),
        })
      }
    }

    return {
      resize: ({ width, height, time }) => start(width, height, time),
      render: ({ context, width, height, time, deltaTime, pointer }) => {
        if (pointer.down && !wasDown && finished < 0) {
          for (let i = 0; i < 30; i++) {
            const angle = random.range(Math.PI * 2)
            const distance = Math.sqrt(random.value()) * influence * 0.9
            attractors.push([
              pointer.x + Math.cos(angle) * distance,
              pointer.y + Math.sin(angle) * distance,
            ])
          }
        }
        wasDown = pointer.down

        if (finished < 0) {
          clock += Math.min(deltaTime, 0.1) * STEPS_PER_SECOND
          while (clock >= 1) {
            clock--
            if (!grow(time)) {
              finished = time
              sprout()
              break
            }
          }
        } else if (time - finished > BLOOM + HOLD + FALL) {
          start(width, height, time)
        }

        const since = finished < 0 ? 0 : time - finished
        const falling = clamp((since - BLOOM - HOLD) / FALL)
        const fade = 1 - falling

        context.fillStyle = `rgb(200 230 235 / ${0.12 * fade})`
        for (const [x, y] of attractors) {
          context.beginPath()
          context.arc(x, y, 1.4, 0, Math.PI * 2)
          context.fill()
        }

        context.lineCap = "round"
        for (const node of nodes) {
          if (node.parent < 0) continue
          const parent = nodes[node.parent]!
          const fresh = clamp((time - node.born) / 0.6)
          context.lineWidth = Math.min(6, 0.6 + Math.sqrt(node.weight) * 0.22)
          context.strokeStyle = `rgb(150 215 222 / ${(0.35 + 0.5 * fresh) * fade})`
          context.beginPath()
          context.moveTo(parent.position[0], parent.position[1])
          context.lineTo(node.position[0], node.position[1])
          context.stroke()
        }

        for (const leaf of leaves) {
          const grown = easeOutBack(clamp((since - leaf.delay) / 0.7))
          if (grown <= 0) continue
          const drop = easeInQuad(clamp(falling * 1.3 - (leaf.delay / BLOOM) * 0.3))
          const length = leaf.length * grown
          const half = length * 0.32
          context.save()
          context.translate(
            leaf.position[0] + leaf.drift * drop * height * 0.08,
            leaf.position[1] + drop * height * 0.35,
          )
          context.rotate(leaf.angle + leaf.spin * drop)
          context.globalAlpha = 0.8 * (1 - drop)
          context.fillStyle = leaf.color
          context.beginPath()
          context.moveTo(0, 0)
          context.quadraticCurveTo(length * 0.45, half, length, 0)
          context.quadraticCurveTo(length * 0.45, -half, 0, 0)
          context.fill()
          context.globalAlpha = 0.35 * (1 - drop)
          context.strokeStyle = "#0b0f12"
          context.lineWidth = 0.6
          context.beginPath()
          context.moveTo(length * 0.1, 0)
          context.lineTo(length * 0.85, 0)
          context.stroke()
          context.restore()
        }
      },
    }
  },
})
