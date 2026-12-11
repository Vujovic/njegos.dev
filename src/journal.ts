interface PostModule {
  title: string
  date: string
  description: string
  tags?: string[]
  draft?: boolean
  sketch?: string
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
}

const modules = import.meta.glob<PostModule>("./pages/journal/*.md", { eager: true })

export const allPosts: Post[] = Object.entries(modules)
  .map(([file, post]) => {
    const slug = file.slice(file.lastIndexOf("/") + 1, -".md".length)
    return {
      slug,
      path: `/journal/${slug}`,
      title: post.title,
      date: new Date(post.date),
      description: post.description,
      tags: post.tags ?? [],
      draft: post.draft ?? false,
      sketch: post.sketch,
    }
  })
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
