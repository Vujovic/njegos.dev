export const CELL = 24

export type Direction = "up" | "right" | "down" | "left"

export interface Spot {
  column: number
  row: number
}

export interface Grid {
  columns: number
  rows: number
}

const STEPS: Record<Direction, Spot> = {
  up: { column: 0, row: -1 },
  right: { column: 1, row: 0 },
  down: { column: 0, row: 1 },
  left: { column: -1, row: 0 },
}

const OPPOSITES: Record<Direction, Direction> = {
  up: "down",
  right: "left",
  down: "up",
  left: "right",
}

export const oppositeOf = (direction: Direction) => OPPOSITES[direction]

export const isSideways = (direction: Direction) => direction === "left" || direction === "right"

export function nextSpot({ column, row }: Spot, direction: Direction, grid: Grid): Spot {
  const step = STEPS[direction]
  return {
    column: (column + step.column + grid.columns) % grid.columns,
    row: (row + step.row + grid.rows) % grid.rows,
  }
}
