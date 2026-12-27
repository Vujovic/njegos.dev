import { clamp } from "@canvascraft/core"

interface Instrument {
  wave: OscillatorType
  overtone: number
  seconds: number
  volume: number
}

const LOWEST = 130.81
const OCTAVES = 3
const SCALE = [0, 2, 4, 7, 9]
const INSTRUMENTS: Instrument[] = [
  { wave: "triangle", overtone: 2, seconds: 0.9, volume: 0.5 },
  { wave: "sine", overtone: 4, seconds: 0.5, volume: 0.7 },
  { wave: "sine", overtone: 3, seconds: 2, volume: 0.45 },
  { wave: "triangle", overtone: 1, seconds: 0.35, volume: 0.6 },
  { wave: "sine", overtone: 2.76, seconds: 1.4, volume: 0.4 },
]

const pitchAt = (height: number) => {
  const note = Math.round(clamp(height) * SCALE.length * OCTAVES)
  const octave = Math.floor(note / SCALE.length)
  return LOWEST * 2 ** (octave + SCALE[note % SCALE.length]! / 12)
}

export function createBand() {
  const audio = new AudioContext()
  const output = audio.createDynamicsCompressor()
  const volume = audio.createGain()
  volume.gain.value = 0.35
  volume.connect(output).connect(audio.destination)

  const ring = (
    wave: OscillatorType,
    pitch: number,
    loudness: number,
    start: number,
    end: number,
  ) => {
    const tone = audio.createOscillator()
    const fade = audio.createGain()
    tone.type = wave
    tone.frequency.value = pitch
    fade.gain.setValueAtTime(0, start)
    fade.gain.linearRampToValueAtTime(loudness, start + 0.008)
    fade.gain.exponentialRampToValueAtTime(0.0001, end)
    tone.connect(fade).connect(volume)
    tone.start(start)
    tone.stop(end)
  }

  return {
    play: (player: number, height: number, delay: number) => {
      if (audio.state !== "running") return
      const { wave, overtone, seconds, volume } = INSTRUMENTS[player % INSTRUMENTS.length]!
      const pitch = pitchAt(height)
      const start = audio.currentTime + delay
      ring(wave, pitch, volume, start, start + seconds)
      ring("sine", pitch * overtone, volume * 0.25, start, start + seconds * 0.4)
    },
    wake: () => void audio.resume(),
    close: () => void audio.close(),
  }
}
