import { glyphs } from "../glyphs"
import { paintSprite } from "../sprite"
import { COLORS } from "./colors"

const BEST_KEY = "tram-best"
const SIZE = 2

export function loadBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0
  } catch {
    return 0
  }
}

export function saveBest(best: number) {
  try {
    localStorage.setItem(BEST_KEY, String(best))
  } catch {
    return
  }
}

export const createText = (text: string, color: string, size = SIZE) =>
  paintSprite((text.length * 4 - 1) * size, 5 * size, (fill) => {
    for (const [index, character] of [...text].entries()) {
      glyphs[character]?.forEach((row, y) => {
        for (const [x, cell] of [...row].entries()) {
          if (cell === "#") fill((index * 4 + x) * size, y * size, size, size, color)
        }
      })
    }
  })

const pad = (score: number) => String(score).padStart(5, "0")

export const createScore = (score: number) => createText(pad(score), COLORS.line)

export const createBest = (best: number) => createText(`HI ${pad(best)}`, COLORS.muted)
