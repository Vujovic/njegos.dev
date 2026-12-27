import { createSprite } from "../../sprite"
import { COLORS } from "../colors"

const passenger = [
  "             YYYYYYYYY  ",
  "             YYYYYYYYY  ",
  "             YY.....YY  ",
  "             YYYY.YYYY  ",
  "             YYYY.YYYY  ",
  "             YYYY.YYYY  ",
  "             YYYYYYYYY  ",
  "     oooo    YYYYYYYYY  ",
  "    oooooo       #      ",
  "    ollllo       #      ",
  "    llllll       #      ",
  "    llllll       #      ",
  "     llll        #      ",
  "   YYYYYYYY      #      ",
  "  YYYYYYYYYY     #      ",
  "  YYyYYYYyYY     #      ",
  "  YYyYYYYyYY     #      ",
  "  YYyYYYYyYY     #      ",
  "  llyYYYYyll     #      ",
  "    yyyyyy       #      ",
  "    ##  ##       #      ",
  "    ##  ##       #      ",
  "    ##  ##     #####    ",
  "                        ",
]

export const createPassenger = () =>
  createSprite(passenger, {
    "#": COLORS.line,
    o: COLORS.soft,
    ".": COLORS.background,
    l: COLORS.skin,
    Y: COLORS.light,
    y: COLORS.window,
  })
