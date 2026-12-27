import { readFileSync } from "node:fs"

import vue from "@vitejs/plugin-vue"
import { codeToHtml } from "shiki"
import Markdown from "unplugin-vue-markdown/vite"
import VueRouter from "vue-router/vite"
import { defineConfig } from "vite"

import { writeFeeds } from "./scripts/feeds.ts"
import { readTags } from "./scripts/posts.ts"
import { readGallerySketches } from "./scripts/sketches.ts"
import { embeddedSketches } from "./src/journal/embeds.ts"
import { games } from "./src/games/index.ts"
import { readHeadings, slugify } from "./src/journal/headings.ts"

let pages: string[] = []

export default defineConfig({
  plugins: [
    VueRouter({ caseSensitive: true, extensions: [".vue", ".md"] }),
    vue({ include: [/\.vue$/, /\.md$/] }),
    Markdown({
      wrapperClasses: "prose",
      frontmatterPreprocess(frontmatter, options, id, defaults) {
        const source = readFileSync(id, "utf8")
        const gallery = readGallerySketches()
        const sketch = embeddedSketches(source).find((name) => gallery.includes(name))
        return {
          head: defaults(frontmatter, options),
          frontmatter: {
            ...frontmatter,
            ...(sketch && { sketch }),
            headings: readHeadings(source),
          },
        }
      },
      markdownSetup(md) {
        md.renderer.rules.heading_open = (tokens, idx, options, env, self) => {
          const id = slugify(tokens[idx + 1]?.content ?? "")
          tokens[idx]?.attrSet("id", id)
          return `${self.renderToken(tokens, idx, options, env)}<a href="#${id}">`
        }
        md.renderer.rules.heading_close = (tokens, idx, options, env, self) =>
          `</a>${self.renderToken(tokens, idx, options, env)}`
        md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
          const token = tokens[idx]
          if (token?.attrGet("href")?.startsWith("http")) {
            token.attrSet("target", "_blank")
            token.attrSet("rel", "noopener noreferrer")
          }
          return self.renderToken(tokens, idx, options, env)
        }
        const fence = md.renderer.rules.fence
        md.renderer.rules.fence = async (...args) =>
          `<CodeBlock>${await fence?.(...args)}</CodeBlock>`
      },
      markdownOptions: {
        highlight: (code, lang) =>
          codeToHtml(code, {
            lang: lang || "text",
            theme: "one-dark-pro",
            colorReplacements: { "#282c34": "#121518" },
          }),
      },
    }),
  ],
  server: { port: 3000 },
  ssgOptions: {
    includedRoutes: (paths) => {
      const staticPaths = paths.filter((path) => !path.includes(":") && path !== "/games")
      pages = staticPaths.filter((path) => !/^\/(journal|tags)(\/|$)/.test(path))
      return [
        ...staticPaths,
        "/404",
        ...readTags().map((tag) => `/tags/${tag}`),
        ...readGallerySketches().map((name) => `/sketches/${name}`),
        ...games.map((game) => `/games/${game.slug}`),
      ]
    },
    onFinished: () => writeFeeds(pages),
  },
})
