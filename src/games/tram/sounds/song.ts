import { createRandom } from "@canvascraft/core"

import { addNote, createSamples, createWav, type Samples } from "../../sound"

const STEP = 0.115
const STEPS_PER_BAR = 16
const VOLUME = 0.55

const PITCHES: Record<string, number> = {
  E: 64,
  "G#": 68,
  A: 69,
  B: 71,
  C: 72,
  D: 74,
  "E+": 76,
  "F+": 77,
  "G+": 79,
  "A+": 81,
}

const CHORDS: Record<string, { bass: [number, number]; notes: number[] }> = {
  Am: { bass: [45, 40], notes: [60, 64, 69] },
  Dm: { bass: [38, 45], notes: [62, 65, 69] },
  E: { bass: [40, 47], notes: [59, 64, 68] },
  C: { bass: [48, 43], notes: [60, 64, 67] },
  G: { bass: [43, 38], notes: [59, 62, 65] },
  F: { bass: [41, 48], notes: [60, 65, 69] },
}

const bars: [chord: string, melody: string][] = [
  ["Am", "A - C - E+ - C - E+ D C B A - E -"],
  ["Am", "A - C - E+ - C - D C B C A - - -"],
  ["Dm", "D - F+ - A+ - F+ - A+ G+ F+ E+ D - A -"],
  ["E", "E+ - D C B - G# - B - - - . . . ."],
  ["Am", "A - C - E+ - C - E+ D C B A - E -"],
  ["Dm", "D - E+ F+ E+ - D - C - D E+ D - C -"],
  ["E", "B - C D C - B - A - B C B - G# -"],
  ["Am", "A - - - E - - - A - - - . . . ."],
  ["C", "E+ - E+ F+ G+ - E+ - C - E+ - G+ - - -"],
  ["G", "D - D E+ F+ - D - B - D - F+ - - -"],
  ["Am", "C - C D E+ - C - A - C - E+ - - -"],
  ["E", "B - C D E+ - D - B - G# - B - - -"],
  ["F", "A+ - G+ F+ E+ - F+ - A+ - G+ F+ E+ - F+ -"],
  ["Dm", "F+ - E+ D C - D - F+ - E+ D C - D -"],
  ["E", "E+ D C B D C B A C B A G# B A G# E"],
  ["E", "B - D - E+ - D - B - G# - E - - -"],
]

const frequency = (note: number) => 440 * 2 ** ((note - 69) / 12)

const pulse = (phase: number, width: number) => (phase % 1 < width ? 1 : -1) + 1 - 2 * width

const triangle = (phase: number) => 1 - 4 * Math.abs((phase % 1) - 0.5)

const fade = (time: number, length: number) =>
  Math.min(1, time / 0.004, Math.max(0, length - time) / 0.02)

function addMelody(samples: Samples, melody: string, barStart: number) {
  const steps = melody.split(" ")
  steps.forEach((name, step) => {
    const note = PITCHES[name]
    if (note === undefined) return
    let held = 1
    while (steps[step + held] === "-") held++
    const length = held * STEP * 0.9
    const pitch = frequency(note)
    addNote(samples, barStart + step * STEP, length, (time) => {
      const reeds = pulse(pitch * time, 0.4) + pulse(pitch * 1.006 * time, 0.4)
      const volume = 0.65 + 0.35 * Math.exp(-time * 8)
      return reeds * volume * fade(time, length) * 0.1
    })
  })
}

function addChord(samples: Samples, chord: string, barStart: number) {
  const { bass, notes } = CHORDS[chord]!
  for (let step = 0; step < STEPS_PER_BAR; step += 4) {
    const low = frequency(bass[(step / 4) % 2]!)
    addNote(samples, barStart + step * STEP, STEP * 2, (time) => {
      return triangle(low * 2 * time) * Math.exp(-time * 6) * fade(time, STEP * 2) * 0.45
    })
    for (const note of notes) {
      const pitch = frequency(note)
      addNote(samples, barStart + (step + 2) * STEP, STEP, (time) => {
        return pulse(pitch * time, 0.5) * Math.exp(-time * 16) * fade(time, STEP) * 0.06
      })
    }
  }
}

export function createSong() {
  const random = createRandom("wheels")
  const barLength = STEP * STEPS_PER_BAR
  const samples = createSamples(bars.length * barLength, () => 0)

  bars.forEach(([chord, melody], bar) => {
    const barStart = bar * barLength
    addMelody(samples, melody, barStart)
    addChord(samples, chord, barStart)
    for (let step = 0; step < STEPS_PER_BAR; step++) {
      const loudness = [0.05, 0.03, 0.14, 0.07][step % 4]!
      addNote(samples, barStart + step * STEP, 0.05, (time) => {
        return random.range(-1, 1) * Math.exp(-time * 80) * loudness
      })
      if (step % 4 !== 0) continue
      addNote(samples, barStart + step * STEP, 0.14, (time) => {
        const phase = 60 * time + 4 * (1 - Math.exp(-time * 30))
        return Math.sin(2 * Math.PI * phase) * Math.exp(-time * 22) * 0.45
      })
    }
  })

  return createWav(samples.map((sample) => sample * VOLUME))
}
