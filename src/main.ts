import { ViteSSG } from "vite-ssg"
import { routes } from "vue-router/auto-routes"

import App from "./App.vue"
import CodeBlock from "./components/CodeBlock.vue"
import SketchEmbed from "./components/SketchEmbed.vue"

import "@fontsource-variable/source-code-pro"
import "@fontsource-variable/montserrat"
import "@fontsource-variable/montserrat/wght-italic.css"
import "./style.css"

export const createApp = ViteSSG(
  App,
  {
    routes: [{ path: "/journal", redirect: "/" }, { path: "/tags", redirect: "/" }, ...routes],
  },
  ({ app }) => {
    app.component("CodeBlock", CodeBlock)
    app.component("SketchEmbed", SketchEmbed)
  },
)
