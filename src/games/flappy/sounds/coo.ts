import { createSamples } from "../../sound"

interface Syllable {
  start: number
  length: number
  from: number
  peak: number
  to: number
  roll: number
}

const LENGTH = 0.95
const ROLL_SPEED = 24
const PEAK_AT = 0.4

const syllables: Syllable[] = [
  { start: 0, length: 0.17, from: 390, peak: 450, to: 420, roll: 0.2 },
  { start: 0.21, length: 0.44, from: 420, peak: 560, to: 430, roll: 0.75 },
  { start: 0.69, length: 0.24, from: 430, peak: 440, to: 340, roll: 0.3 },
]

export function createCoo() {
  let phase = 0
  let previous = 0

  return createSamples(LENGTH, (time) => {
    const step = time - previous
    previous = time
    const syllable = syllables.find(({ start, length }) => time >= start && time < start + length)
    if (!syllable) return 0

    const progress = (time - syllable.start) / syllable.length
    const rising = progress < PEAK_AT
    const edge = rising ? syllable.from : syllable.to
    const nearPeak = rising ? progress / PEAK_AT : (1 - progress) / (1 - PEAK_AT)
    const pitch = edge + (syllable.peak - edge) * Math.sin((Math.PI / 2) * nearPeak)
    phase += 2 * Math.PI * pitch * step

    const swell = Math.min(1, progress / 0.15, (1 - progress) / 0.3)
    const roll = 1 - syllable.roll * (0.5 + 0.5 * Math.sin(2 * Math.PI * ROLL_SPEED * time))
    const tone = Math.sin(phase) + 0.35 * Math.sin(phase * 2) + 0.12 * Math.sin(phase * 3)
    return tone * swell * roll * 0.6
  })
}
