import { readdirSync } from "node:fs"
import { basename, join } from "node:path"

const galleryDir = join(import.meta.dirname, "../src/sketches/gallery")

export function readGallerySketches(): string[] {
  return readdirSync(galleryDir)
    .filter((file) => file.endsWith(".ts"))
    .map((file) => basename(file, ".ts"))
}
