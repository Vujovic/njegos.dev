import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { chromium } from "playwright"
import { createServer } from "vite"

import { readGallerySketches } from "./sketches.ts"

const outDir = join(import.meta.dirname, "../public/posters")

const server = await createServer({ logLevel: "error", server: { port: 0 } })
await server.listen()

const browser = await chromium.launch()
const page = await browser.newPage({ deviceScaleFactor: 2 })
mkdirSync(outDir, { recursive: true })

for (const name of readGallerySketches()) {
  await page.goto(`${server.resolvedUrls?.local[0]}sketches/${name}`)
  const stage = page.locator(".stage")
  await stage.evaluate((element) => {
    element.style.flex = "none"
    element.style.border = "none"
    element.style.width = "640px"
    element.style.height = "360px"
    element.style.minHeight = "0"
  })
  const canvas = stage.locator("canvas")
  await canvas.waitFor()
  await page.waitForTimeout(500)
  const data = await canvas.evaluate((element: HTMLCanvasElement) =>
    element.toDataURL("image/webp", 0.9),
  )
  writeFileSync(join(outDir, `${name}.webp`), Buffer.from(data.split(",")[1] ?? "", "base64"))
  console.log(`public/posters/${name}.webp`)
}

await browser.close()
await server.close()
