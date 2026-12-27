export function embeddedSketches(source: string) {
  return [...source.matchAll(/<SketchEmbed\s+name="([^"]+)"/g)].flatMap((match) => match[1] ?? [])
}
