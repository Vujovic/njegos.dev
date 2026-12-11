import { posts } from "./journal"

const sources = import.meta.glob<string>("./pages/journal/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
})

export function postsUsing(sketch: string) {
  const embed = new RegExp(`<SketchEmbed\\s+name="${sketch}"`)
  return posts.filter((post) => embed.test(sources[`./pages/journal/${post.slug}.md`] ?? ""))
}
