import { writeFileSync } from "node:fs"
import { join } from "node:path"

import { readPosts, readTags } from "./posts.ts"

const site = "https://njegos.dev"
const author = "Njegoš Vujović"
const outDir = join(import.meta.dirname, "../dist")

function escape(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

function rss() {
  const items = readPosts().map(
    (post) => `    <item>
      <title>${escape(post.title)}</title>
      <link>${site}/journal/${post.slug}</link>
      <guid>${site}/journal/${post.slug}</guid>
      <pubDate>${post.date.toUTCString()}</pubDate>
      <description>${escape(post.description)}</description>
${post.tags.map((tag) => `      <category>${escape(tag)}</category>`).join("\n")}
    </item>`,
  )

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${author} · Journal</title>
    <link>${site}/</link>
    <description>Notes on creative coding, canvascraft and the web.</description>
    <language>en</language>
    <atom:link href="${site}/rss.xml" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>
`
}

function sitemap(pages: string[]) {
  const urls = [
    ...pages.map((path) => ({ path, lastmod: undefined })),
    ...readPosts().map((post) => ({
      path: `/journal/${post.slug}`,
      lastmod: post.date.toISOString().slice(0, 10),
    })),
    ...readTags().map((tag) => ({ path: `/tags/${tag}`, lastmod: undefined })),
  ]

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    ({ path, lastmod }) =>
      `  <url><loc>${site}${path}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</url>`,
  )
  .join("\n")}
</urlset>
`
}

export function writeFeeds(pages: string[]) {
  writeFileSync(join(outDir, "rss.xml"), rss())
  writeFileSync(join(outDir, "sitemap.xml"), sitemap(pages))
}
