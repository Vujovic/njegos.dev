import vue from "@vitejs/plugin-vue"
import VueRouter from "vue-router/vite"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    apply: "serve",
  },
  plugins: [VueRouter({ caseSensitive: true }), vue()],
  server: { port: 3000 },
})
