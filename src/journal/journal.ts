import { toPost, type Frontmatter } from "./post"

const modules = import.meta.glob<Frontmatter>("../pages/journal/*.md", { eager: true })

export const allPosts = Object.entries(modules)
  .map(([file, frontmatter]) =>
    toPost(file.slice(file.lastIndexOf("/") + 1, -".md".length), frontmatter),
  )
  .sort((a, b) => b.date.getTime() - a.date.getTime())

export const posts = allPosts.filter((post) => !post.draft)

export function formatDate(date: Date) {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
}
