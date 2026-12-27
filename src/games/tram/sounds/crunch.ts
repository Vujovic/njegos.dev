import { createRandom } from "@canvascraft/core"

import { createSamples } from "../../sound"

const LENGTH = 0.6
const CRACKS = [0, 0.05, 0.09, 0.16, 0.21, 0.3]
const METAL = [310, 473, 742]

export function createCrunch() {
  const random = createRandom("crunch")
  let grit = 0

  return createSamples(LENGTH, (time) => {
    const progress = time / LENGTH
    grit += (random.range(-1, 1) - grit) * (0.6 - progress * 0.45)
    const cracks = CRACKS.reduce(
      (sum, start) => sum + (time >= start ? Math.exp(-(time - start) * 45) : 0),
      0,
    )
    const thump = Math.sin(2 * Math.PI * (120 * time - 70 * time ** 2)) * Math.exp(-time * 12)
    const metal = METAL.reduce((sum, pitch) => sum + Math.sin(2 * Math.PI * pitch * time), 0)
    const sound = grit * cracks * 0.7 + thump * 0.6 + metal * Math.exp(-time * 14) * 0.1
    return sound * (1 - progress)
  })
}
