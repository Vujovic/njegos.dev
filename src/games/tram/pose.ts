import { CELL, isSideways, oppositeOf, type Direction } from "./grid"

const CENTER = CELL / 2
const SIDE_CENTER = 11
const CLOCKWISE: Direction[] = ["up", "right", "down", "left"]

export const centerOf = (heading: Direction) => (isSideways(heading) ? SIDE_CENTER : CENTER)

export const turnsRight = (from: Direction, to: Direction) =>
  CLOCKWISE[(CLOCKWISE.indexOf(oppositeOf(from)) + 1) % 4] === to

function straightPose(heading: Direction, progress: number) {
  const distance = progress * CELL
  const along = heading === "right" || heading === "down" ? distance : CELL - distance
  return isSideways(heading) ? { x: along, y: SIDE_CENTER } : { x: CENTER, y: along }
}

export interface Pose {
  x: number
  y: number
  heading: Direction
  angle: number
}

export function poseAt(from: Direction, to: Direction, progress: number, caughtUp = 1): Pose {
  const start = oppositeOf(from)
  const straight = straightPose(start, progress)
  if (start === to) return { ...straight, heading: to, angle: 0 }

  const angle = (progress * Math.PI) / 2
  const [across, down] = isSideways(from)
    ? [Math.sin(angle), Math.cos(angle)]
    : [Math.cos(angle), Math.sin(angle)]
  const onLeft = from === "left" || to === "left"
  const onTop = from === "up" || to === "up"
  const x = onLeft ? CENTER * across : CELL - CENTER * across
  const y = onTop ? SIDE_CENTER * down : CELL - (CELL - SIDE_CENTER) * down
  const turned = angle * caughtUp
  const halfway = turned >= Math.PI / 4
  const rest = halfway ? turned - Math.PI / 2 : turned

  return {
    x: straight.x + (x - straight.x) * caughtUp,
    y: straight.y + (y - straight.y) * caughtUp,
    heading: halfway ? to : start,
    angle: turnsRight(from, to) ? rest : -rest,
  }
}
