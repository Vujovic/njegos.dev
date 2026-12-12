import type { Heading } from "./headings.ts"

export interface Frontmatter {
  title: string
  date: string | Date
  description: string
  tags?: string[]
  draft?: boolean
  sketch?: string
  headings?: Heading[]
}

export interface Post {
  slug: string
  path: string
  title: string
  date: Date
  description: string
  tags: string[]
  draft: boolean
  sketch?: string
  headings: Heading[]
}

export function toPost(slug: string, frontmatter: Frontmatter): Post {
  return {
    slug,
    path: `/journal/${slug}`,
    title: frontmatter.title,
    date: new Date(frontmatter.date),
    description: frontmatter.description,
    tags: frontmatter.tags ?? [],
    draft: frontmatter.draft ?? false,
    sketch: frontmatter.sketch,
    headings: frontmatter.headings ?? [],
  }
}
