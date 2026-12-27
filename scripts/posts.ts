import { readdirSync, readFileSync } from "node:fs"
import { basename, join } from "node:path"

import matter from "gray-matter"

import { toPost, type Frontmatter, type Post } from "../src/journal/post.ts"

const journalDir = join(import.meta.dirname, "../src/pages/journal")

export function readPosts(): Post[] {
  return readdirSync(journalDir)
    .filter((file) => file.endsWith(".md"))
    .map((file) =>
      toPost(
        basename(file, ".md"),
        matter(readFileSync(join(journalDir, file), "utf8")).data as Frontmatter,
      ),
    )
    .filter((post) => !post.draft)
    .toSorted((a, b) => b.date.getTime() - a.date.getTime())
}

export function readTags(): string[] {
  return [...new Set(readPosts().flatMap((post) => post.tags))].toSorted()
}
