import type { ContextType, ParamSchema, SketchDefinition } from "@canvascraft/core"

export type GallerySketch = SketchDefinition<ContextType, ParamSchema>

export interface SketchModule {
  default: GallerySketch
  panel?: boolean
  createMusic?: () => Blob
}

const gallery = import.meta.glob<SketchModule>("./gallery/*/index.ts")
const embeds = import.meta.glob<SketchModule>("./embeds/*.ts")
const games = import.meta.glob<SketchModule>("../games/*/index.ts")

const nameOf = (file: string) => file.slice(file.lastIndexOf("/") + 1, -".ts".length)

const folderOf = (file: string) => file.split("/").at(-2) ?? ""

const loaders = new Map([
  ...Object.entries(gallery).map(([file, load]) => [folderOf(file), load] as const),
  ...Object.entries(embeds).map(([file, load]) => [nameOf(file), load] as const),
  ...Object.entries(games).map(([file, load]) => [folderOf(file), load] as const),
])

export const sketches = Object.keys(gallery).map(folderOf)

export function loadSketch(name: string) {
  return loaders.get(name)?.()
}
