import { createRandom } from "@canvascraft/core"

import { createSamples } from "../../sound"

const LENGTH = 0.13

export function createFlap() {
  const random = createRandom("flap")
  let air = 0

  return createSamples(LENGTH, (time) => {
    const progress = time / LENGTH
    const swell = Math.sin(Math.PI * progress ** 0.6) ** 2
    const softness = 0.45 - progress * 0.33
    air += (random.range(-1, 1) - air) * softness
    const thump = Math.sin(2 * Math.PI * (190 * time - 420 * time ** 2)) * (1 - progress) ** 2
    return (air * 0.9 + thump * 0.35) * swell
  })
}
