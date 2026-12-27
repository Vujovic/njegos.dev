import { createSprite } from "../../sprite"
import { COLORS } from "../colors"

const moon = [
  "       ######       ",
  "     ##########     ",
  "   ####oo########   ",
  "  ####oooo########  ",
  "  ####oooo########  ",
  " ######oo######oo## ",
  " #############oooo# ",
  "###############oo###",
  "####################",
  "####oo##############",
  "###oooo#####ooo#####",
  "###oooo####ooooo####",
  "####oo#####ooooo####",
  " ###########ooo#### ",
  " ################## ",
  "  #####oo#########  ",
  "  #####oo####o####  ",
  "   ##############   ",
  "     ##########     ",
  "       ######       ",
]

export function createMoon() {
  return createSprite(moon, { "#": COLORS.moon, o: COLORS.crater })
}
