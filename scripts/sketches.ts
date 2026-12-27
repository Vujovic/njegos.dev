import { readdirSync } from "node:fs"
import { basename, join } from "node:path"

import { games } from "../src/games/index.ts"

const sketchesDir = join(import.meta.dirname, "../src/sketches")
const galleryDir = join(sketchesDir, "gallery")
const embedsDir = join(sketchesDir, "embeds")

export function readGallerySketches(): string[] {
  return readdirSync(galleryDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
}

export function readAllSketches(): string[] {
  const embeds = readdirSync(embedsDir)
    .filter((file) => file.endsWith(".ts"))
    .map((file) => basename(file, ".ts"))
  return [...readGallerySketches(), ...embeds, ...games.map((game) => game.slug)]
}
