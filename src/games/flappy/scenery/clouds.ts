import { paintRows, paintTile } from "../../sprite"
import { COLORS } from "../colors"

const cloud = [
  "        ######         ",
  "                       ",
  "     ###      ####     ",
  "                       ",
  " ####             #### ",
  "                       ",
  "#######################",
]

const positions = [
  [14, 12],
  [96, 40],
  [170, 2],
  [236, 30],
] as const

export function createClouds() {
  return paintTile(300, 48, (fill) => {
    for (const [x, y] of positions) paintRows(fill, cloud, { "#": COLORS.soft }, x, y)
  })
}
