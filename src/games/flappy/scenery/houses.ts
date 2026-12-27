import { paintRows, paintTile, type Fill } from "../../sprite"
import { COLORS } from "../colors"

interface House {
  width: number
  lower: number
  upper: number
  overhang: number
  roof: number
  shop?: boolean
  chimney?: boolean
}

const HEIGHT = 64
const SPACING = 8
const EAVES = 3
const ROOF_SLOPE = 1.15

const poplar = [
  "   #   ",
  "  # #  ",
  "  # #  ",
  " #  o# ",
  " # o # ",
  " #   # ",
  "#  o  #",
  "# o   #",
  "#    o#",
  "#  o  #",
  "# o   #",
  "#   o #",
  "#  o  #",
  " #   # ",
  " # o # ",
  "  ###  ",
  "   #   ",
  "   #   ",
  "   #   ",
  "   #   ",
]

const street: (House | "poplar")[] = [
  { width: 36, lower: 19, upper: 20, overhang: 4, roof: 13, shop: true, chimney: true },
  { width: 26, lower: 16, upper: 17, overhang: 3, roof: 10 },
  { width: 38, lower: 20, upper: 20, overhang: 4, roof: 12, shop: true, chimney: true },
  "poplar",
  { width: 32, lower: 22, upper: 0, overhang: 0, roof: 9, shop: true },
  { width: 30, lower: 17, upper: 19, overhang: 3, roof: 11, chimney: true },
  { width: 44, lower: 18, upper: 21, overhang: 5, roof: 13, shop: true, chimney: true },
  "poplar",
  { width: 28, lower: 20, upper: 18, overhang: 4, roof: 10 },
]

const plotWidth = (plot: House | "poplar") =>
  (plot === "poplar" ? poplar[0]!.length : plot.width + plot.overhang * 2) + SPACING

const streetWidth = street.reduce((sum, plot) => sum + plotWidth(plot), 0)

function outline(fill: Fill, x: number, y: number, width: number, height: number) {
  fill(x, y, width, height, COLORS.soft)
  fill(x + 1, y + 1, width - 2, height - 2, COLORS.background)
}

function windowSpots({ width, lower, upper, overhang }: House, plotX: number) {
  if (upper === 0) return []
  const upperWidth = width + overhang * 2
  const count = Math.max(2, Math.floor((upperWidth - 6) / 10))
  const gap = (upperWidth - count * 7) / (count + 1)
  const y = HEIGHT - lower - upper + Math.floor((upper - 10) / 2)
  return Array.from({ length: count }, (_, index) => ({
    x: Math.round(plotX + gap + index * (7 + gap)),
    y,
  }))
}

function drawWindow(fill: Fill, x: number, y: number) {
  outline(fill, x, y, 7, 10)
  fill(x + 3, y, 1, 10, COLORS.soft)
  fill(x, y + 4, 7, 1, COLORS.soft)
}

function drawDoor(fill: Fill, x: number, y: number) {
  fill(x + 1, y, 4, 1, COLORS.soft)
  outline(fill, x, y + 1, 6, 12)
  fill(x + 1, y + 12, 4, 1, COLORS.background)
}

function drawShop(fill: Fill, x: number, y: number, width: number, height: number) {
  outline(fill, x, y, width, height)
  for (let slat = x + 4; slat < x + width - 1; slat += 4) fill(slat, y, 1, height, COLORS.soft)
  fill(x - 1, y + height, width + 2, 2, COLORS.soft)
}

function drawRoof(fill: Fill, left: number, bottom: number, width: number, height: number) {
  for (let row = 0; row < height; row++) {
    const inset = Math.floor(row * ROOF_SLOPE)
    const x = left + inset
    const y = bottom - 1 - row
    const rowWidth = width - inset * 2
    const edge = row === 0 || row === height - 1
    fill(x, y, rowWidth, 1, COLORS.soft)
    if (edge) continue
    fill(x + 1, y, rowWidth - 2, 1, COLORS.background)
    if (row % 3 !== 2) continue
    const start = x + 3 + (Math.floor(row / 3) % 2) * 2
    for (let tile = start; tile < x + rowWidth - 3; tile += 5) fill(tile, y, 2, 1, COLORS.faint)
  }
}

function drawHouse(fill: Fill, house: House, plotX: number) {
  const { width, lower, upper, overhang, roof, shop, chimney } = house
  const x = plotX + overhang
  const lowerTop = HEIGHT - lower
  const upperTop = lowerTop - upper
  const upperWidth = width + overhang * 2

  outline(fill, x, lowerTop, width, lower + 1)

  if (upper > 0) {
    outline(fill, plotX, upperTop, upperWidth, upper)
    for (let step = 0; step < overhang; step++) {
      fill(plotX + step, lowerTop + step, 1, 1, COLORS.soft)
      fill(plotX + upperWidth - 1 - step, lowerTop + step, 1, 1, COLORS.soft)
    }
    for (const { x: windowX, y } of windowSpots(house, plotX)) drawWindow(fill, windowX, y)
  }

  if (chimney) {
    const chimneyX = plotX + Math.floor(upperWidth / 3)
    outline(fill, chimneyX, upperTop - roof - 4, 5, 8)
    fill(chimneyX - 1, upperTop - roof - 5, 7, 2, COLORS.soft)
  }
  drawRoof(fill, plotX - EAVES, upperTop, upperWidth + EAVES * 2, roof)

  if (shop) drawShop(fill, x + 3, lowerTop + 5, Math.floor(width / 2) + 1, lower - 12)
  drawDoor(fill, x + width - 9, HEIGHT - 12)
}

export function createHouses() {
  return paintTile(streetWidth, HEIGHT, (fill) => {
    let x = 0
    for (const plot of street) {
      if (plot === "poplar") {
        const colors = { "#": COLORS.soft, o: COLORS.faint }
        paintRows(fill, poplar, colors, x, HEIGHT - poplar.length)
      } else {
        drawHouse(fill, plot, x)
      }
      x += plotWidth(plot)
    }
  })
}

export function createWindowLights(groups: number) {
  return Array.from({ length: groups }, (_, group) =>
    paintTile(streetWidth, HEIGHT, (fill) => {
      let plotX = 0
      let count = 0
      for (const plot of street) {
        const spots = plot === "poplar" ? [] : windowSpots(plot, plotX)
        for (const { x, y } of spots) {
          if (count++ % groups !== group) continue
          for (const left of [x + 1, x + 4]) {
            fill(left, y + 1, 2, 3, COLORS.moon)
            fill(left, y + 5, 2, 4, COLORS.moon)
          }
        }
        plotX += plotWidth(plot)
      }
    }),
  )
}
