import canvascraftIcon from "../assets/icons/canvascraft.svg?raw"

export type ProjectTheme = {
  from: string
  to: string
}

export type Project = {
  slug: string
  name: string
  description: string
  icon?: string
  theme?: ProjectTheme
}

export const projects: Project[] = [
  {
    slug: "canvascraft",
    name: "canvascraft",
    description:
      "Creative coding in TypeScript: animation loops, typed params, seeded randomness and noise, and export to PNG, SVG and GIF.",
    icon: canvascraftIcon,
    theme: { from: "#11edf8", to: "#1b8f67" },
  },
]
