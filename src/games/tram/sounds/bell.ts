import { addNote, createSamples } from "../../sound"

const LENGTH = 0.9
const RINGS = [0, 0.15]
const TONES = [
  { pitch: 1180, volume: 0.5, fade: 6 },
  { pitch: 2390, volume: 0.3, fade: 9 },
  { pitch: 3260, volume: 0.2, fade: 14 },
  { pitch: 4870, volume: 0.12, fade: 24 },
]

export function createBell() {
  const samples = createSamples(LENGTH, () => 0)
  for (const start of RINGS) {
    addNote(samples, start, LENGTH - start, (time) => {
      const ending = Math.min(1, (LENGTH - start - time) / 0.05)
      const ring = TONES.reduce(
        (sum, { pitch, volume, fade }) =>
          sum + Math.sin(2 * Math.PI * pitch * time) * volume * Math.exp(-time * fade),
        0,
      )
      return ring * ending * Math.min(1, time / 0.001) * 0.6
    })
  }
  return samples
}
