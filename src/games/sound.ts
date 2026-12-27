const SAMPLE_RATE = 22050
const HEADER_SIZE = 44

export type Samples = Float32Array<ArrayBuffer>

let context: AudioContext | undefined
let soundOn = false

export function createSamples(seconds: number, sampleAt: (time: number) => number): Samples {
  const samples = new Float32Array(Math.round(seconds * SAMPLE_RATE))
  for (let index = 0; index < samples.length; index++) {
    samples[index] = sampleAt(index / SAMPLE_RATE)
  }
  return samples
}

export function addNote(
  samples: Samples,
  start: number,
  seconds: number,
  sampleAt: (time: number) => number,
) {
  const from = Math.round(start * SAMPLE_RATE)
  const to = Math.min(samples.length, Math.round((start + seconds) * SAMPLE_RATE))
  for (let index = from; index < to; index++) {
    samples[index]! += sampleAt((index - from) / SAMPLE_RATE)
  }
}

export function createWav(samples: Samples) {
  const view = new DataView(new ArrayBuffer(HEADER_SIZE + samples.length * 2))
  const write = (offset: number, text: string) => {
    for (const [index, character] of [...text].entries()) {
      view.setUint8(offset + index, character.charCodeAt(0))
    }
  }

  write(0, "RIFF")
  view.setUint32(4, view.byteLength - 8, true)
  write(8, "WAVEfmt ")
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, SAMPLE_RATE, true)
  view.setUint32(28, SAMPLE_RATE * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  write(36, "data")
  view.setUint32(40, samples.length * 2, true)
  samples.forEach((sample, index) => {
    const limited = Math.max(-1, Math.min(1, sample))
    view.setInt16(HEADER_SIZE + index * 2, limited * 32767, true)
  })

  return new Blob([view], { type: "audio/wav" })
}

export function setSoundOn(on: boolean) {
  soundOn = on
  if (!on) return
  context ??= new AudioContext()
  void context.resume()
}

export function playSound(samples: Samples, volume = 1, rate = 1) {
  if (!soundOn || !context) return
  const buffer = context.createBuffer(1, samples.length, SAMPLE_RATE)
  buffer.copyToChannel(samples, 0)
  const player = context.createBufferSource()
  const gain = context.createGain()
  player.buffer = buffer
  player.playbackRate.value = rate
  gain.gain.value = volume
  player.connect(gain).connect(context.destination)
  player.start()
}
