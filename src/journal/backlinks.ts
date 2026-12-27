import { embeddedSketches } from "./embeds"
import { posts } from "./journal"

const sources = import.meta.glob<string>("../pages/journal/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
})

export function postsUsing(sketch: string) {
  return posts.filter((post) =>
    embeddedSketches(sources[`../pages/journal/${post.slug}.md`] ?? "").includes(sketch),
  )
}
