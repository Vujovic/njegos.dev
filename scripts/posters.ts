import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"

import sparticuz from "@sparticuz/chromium"
import { chromium } from "playwright"
import { createServer } from "vite"

import { readGallerySketches } from "./sketches.ts"

const outDir = join(import.meta.dirname, "../public/posters")

const server = await createServer({ logLevel: "error", devtools: false, server: { port: 0 } })
await server.listen()

const browser = await chromium.launch(
  process.env.VERCEL
    ? { executablePath: await sparticuz.executablePath(), args: sparticuz.args }
    : {},
)
const page = await browser.newPage({ deviceScaleFactor: 2 })
rmSync(outDir, { recursive: true, force: true })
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
  const images = await canvas.evaluate((element: HTMLCanvasElement) => ({
    webp: element.toDataURL("image/webp", 0.9),
    png: element.toDataURL("image/png"),
  }))
  for (const [format, data] of Object.entries(images)) {
    writeFileSync(
      join(outDir, `${name}.${format}`),
      Buffer.from(data.split(",")[1] ?? "", "base64"),
    )
    console.log(`public/posters/${name}.${format}`)
  }
}

await page.setViewportSize({ width: 1200, height: 630 })
await page.goto(`${server.resolvedUrls?.local[0]}og.html`)
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: join(outDir, "og.png"), scale: "css" })
console.log("public/posters/og.png")

await browser.close()
await server.close()
