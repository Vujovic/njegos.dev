import vue from "@vitejs/plugin-vue"
import { codeToHtml } from "shiki"
import Markdown from "unplugin-vue-markdown/vite"
import VueRouter from "vue-router/vite"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    apply: "serve",
  },
  plugins: [
    VueRouter({ caseSensitive: true, extensions: [".vue", ".md"] }),
    vue({ include: [/\.vue$/, /\.md$/] }),
    Markdown({
      wrapperClasses: "prose",
      markdownSetup(md) {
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
})
