import { readdirSync } from "node:fs"
import { basename, join } from "node:path"

import { games } from "../src/games/index.ts"

const sketchesDir = join(import.meta.dirname, "../src/sketches")
const galleryDir = join(sketchesDir, "gallery")

export function readGallerySketches(): string[] {
  return readdirSync(galleryDir)
    .filter((file) => file.endsWith(".ts"))
    .map((file) => basename(file, ".ts"))
}

export function readAllSketches(): string[] {
  const sketches = readdirSync(sketchesDir, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".ts"))
    .map((file) => basename(file, ".ts"))
  return [...sketches, ...games.map((game) => game.slug)]
}
