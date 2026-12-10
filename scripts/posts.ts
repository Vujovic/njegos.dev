import { readdirSync, readFileSync } from "node:fs"
import { basename, join } from "node:path"

import matter from "gray-matter"

export interface PostData {
  slug: string
  title: string
  date: Date
  description: string
  tags: string[]
  draft: boolean
}

const journalDir = join(import.meta.dirname, "../src/pages/journal")

export function readPosts(): PostData[] {
  return readdirSync(journalDir)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const { data } = matter(readFileSync(join(journalDir, file), "utf8"))
      return {
        slug: basename(file, ".md"),
        title: data.title,
        date: new Date(data.date),
        description: data.description,
        tags: data.tags ?? [],
        draft: data.draft ?? false,
      }
    })
    .filter((post) => !post.draft)
    .toSorted((a, b) => b.date.getTime() - a.date.getTime())
}

export function readTags(): string[] {
  return [...new Set(readPosts().flatMap((post) => post.tags))].toSorted()
}
