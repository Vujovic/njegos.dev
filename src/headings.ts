export interface Heading {
  id: string
  text: string
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

export function readHeadings(source: string): Heading[] {
  return [...source.replace(/^```[\s\S]*?^```/gm, "").matchAll(/^## (.+)$/gm)].flatMap((match) => {
    const text = match[1]?.replace(/[`*_]/g, "").trim()
    return text ? [{ id: slugify(text), text }] : []
  })
}
