import { ViteSSG } from "vite-ssg"
import { routes } from "vue-router/auto-routes"

import App from "./App.vue"

import "@fontsource-variable/source-code-pro"
import "@fontsource-variable/montserrat"
import "./style.css"

export const createApp = ViteSSG(App, { routes })
