import vue from "@vitejs/plugin-vue"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
    devtools: {
        apply: "serve",
    },
    plugins: [vue()],
    server: { port: 3000 },
})
