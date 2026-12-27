export type SpriteColors = Record<string, string>

export type Fill = (x: number, y: number, width: number, height: number, color: string) => void

export interface Sprite {
  image: HTMLCanvasElement
  width: number
  height: number
}

export function paintSprite(width: number, height: number, paint: (fill: Fill) => void): Sprite {
  const image = document.createElement("canvas")
  image.width = width
  image.height = height

  const context = image.getContext("2d")
  if (context) {
    paint((x, y, w, h, color) => {
      context.fillStyle = color
      context.fillRect(x, y, w, h)
    })
  }

  return { image, width, height }
}

export function paintTile(width: number, height: number, paint: (fill: Fill) => void): Sprite {
  return paintSprite(width, height, (fill) =>
    paint((x, y, w, h, color) => {
      for (const shift of [-width, 0, width]) fill(x + shift, y, w, h, color)
    }),
  )
}

export function paintRows(fill: Fill, rows: string[], colors: SpriteColors, left = 0, top = 0) {
  rows.forEach((row, y) => {
    for (const [x, key] of [...row].entries()) {
      const color = colors[key]
      if (color) fill(left + x, top + y, 1, 1, color)
    }
  })
}

export function createSprite(rows: string[], colors: SpriteColors): Sprite {
  const width = Math.max(...rows.map((row) => row.length))
  return paintSprite(width, rows.length, (fill) => paintRows(fill, rows, colors))
}
