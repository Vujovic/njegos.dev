import { createRandom } from "@canvascraft/core"

import { addNote, createSamples, createWav, type Samples } from "../../sound"

const STEP = 0.24
const STEPS_PER_BAR = 8
const VOLUME = 0.55
const ACCENTS = [0, 3, 6]

const PITCHES: Record<string, number> = {
  D: 62,
  Eb: 63,
  "F#": 66,
  G: 67,
  A: 69,
  Bb: 70,
  C: 72,
  "D+": 74,
}

const CHORDS: Record<string, number[]> = {
  D: [38, 62, 66, 69],
  Gm: [43, 62, 67, 70],
  Cm: [36, 60, 63, 67],
  Eb: [39, 63, 67, 70],
}

const bars: [chord: string, melody: string][] = [
  ["D", "A - Bb A G F# G -"],
  ["D", "A - - - . F# G A"],
  ["Gm", "Bb - C Bb A G Bb -"],
  ["D", "A - - F# - - . ."],
  ["Eb", "G - Bb G F# Eb G -"],
  ["Cm", "G - F# Eb G - - -"],
  ["Cm", "Eb - G F# Eb - F# Eb"],
  ["D", "D - - - - - . ."],
  ["Gm", "D+ - - C Bb - C -"],
  ["Gm", "Bb - A - G - - -"],
  ["Cm", "C - - Bb G - Bb -"],
  ["D", "A - - - F# - A -"],
  ["Gm", "Bb - A G Bb - A G"],
  ["Eb", "G - F# Eb G - - -"],
  ["Cm", "Eb - G F# Eb - F# Eb"],
  ["D", "D - - - - - . ."],
]

const frequency = (note: number) => 440 * 2 ** ((note - 69) / 12)

const pulse = (phase: number, width: number) => (phase % 1 < width ? 1 : -1) + 1 - 2 * width

const triangle = (phase: number) => 1 - 4 * Math.abs((phase % 1) - 0.5)

const fade = (time: number, length: number) =>
  Math.min(1, time / 0.004, Math.max(0, length - time) / 0.03)

function addMelody(samples: Samples, melody: string, barStart: number) {
  const steps = melody.split(" ")
  steps.forEach((name, step) => {
    const note = PITCHES[name]
    if (note === undefined) return
    let held = 1
    while (steps[step + held] === "-") held++
    const length = held * STEP * 0.95
    const pitch = frequency(note)
    addNote(samples, barStart + step * STEP, length, (time) => {
      const wobble = time > 0.2 ? Math.sin(2 * Math.PI * 5.5 * time) * 0.06 : 0
      const volume = 0.6 + 0.4 * Math.exp(-time * 5)
      return pulse(pitch * time + wobble, 0.25) * volume * fade(time, length) * 0.2
    })
  })
}

function addChord(samples: Samples, chord: string, barStart: number) {
  const [bass = 0, ...notes] = CHORDS[chord] ?? []
  const low = frequency(bass)
  for (const step of ACCENTS) {
    const length = STEP * 1.7
    addNote(samples, barStart + step * STEP, length, (time) => {
      return triangle(low * 2 * time) * Math.exp(-time * 4) * fade(time, length) * 0.45
    })
  }

  for (let step = 0; step < STEPS_PER_BAR; step++) {
    const pitch = frequency(notes[step % notes.length] ?? 0)
    const length = STEP * 0.6
    addNote(samples, barStart + step * STEP, length, (time) => {
      return pulse(pitch * time, 0.5) * Math.exp(-time * 14) * fade(time, length) * 0.07
    })
  }
}

export function createSong() {
  const random = createRandom("drums")
  const barLength = STEP * STEPS_PER_BAR
  const samples = createSamples(bars.length * barLength, () => 0)

  bars.forEach(([chord, melody], bar) => {
    const barStart = bar * barLength
    addMelody(samples, melody, barStart)
    addChord(samples, chord, barStart)
    for (const step of ACCENTS) {
      addNote(samples, barStart + step * STEP, 0.14, (time) => {
        const phase = 60 * time + 4 * (1 - Math.exp(-time * 30))
        return Math.sin(2 * Math.PI * phase) * Math.exp(-time * 22) * 0.5
      })
    }
    for (let step = 1; step < STEPS_PER_BAR; step += 2) {
      addNote(samples, barStart + step * STEP, 0.05, (time) => {
        return random.range(-1, 1) * Math.exp(-time * 90) * 0.12
      })
    }
  })

  return createWav(samples.map((sample) => sample * VOLUME))
}
