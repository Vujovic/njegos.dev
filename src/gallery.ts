import type { ContextType, ParamSchema, SketchDefinition } from "@canvascraft/core"

export type GallerySketch = SketchDefinition<ContextType, ParamSchema>

export interface SketchModule {
  default: GallerySketch
  panel?: boolean
  createMusic?: () => Blob
}

const modules = import.meta.glob<SketchModule>("./sketches/**/*.ts")
const games = import.meta.glob<SketchModule>("./games/*/index.ts")

const nameOf = (file: string) => file.slice(file.lastIndexOf("/") + 1, -".ts".length)

const folderOf = (file: string) => file.split("/").at(-2) ?? ""

const loaders = new Map([
  ...Object.entries(modules).map(([file, load]) => [nameOf(file), load] as const),
  ...Object.entries(games).map(([file, load]) => [folderOf(file), load] as const),
])

export const sketches = Object.keys(modules)
  .filter((file) => file.startsWith("./sketches/gallery/"))
  .map(nameOf)

export function loadSketch(name: string) {
  return loaders.get(name)?.()
}
