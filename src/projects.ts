export type Project = {
  slug: string
  name: string
  description: string
}

export const projects: Project[] = [
  {
    slug: "canvascraft",
    name: "canvascraft",
    description:
      "Creative coding in TypeScript: animation loops, typed params, seeded randomness and noise, and export to PNG, SVG and GIF.",
  },
]
