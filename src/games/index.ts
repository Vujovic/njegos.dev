export type Game = {
  slug: string
  name: string
  description: string
}

export const games: Game[] = [
  {
    slug: "flappy",
    name: "Flappy Pigeon",
    description:
      "Tap to fly over Sarajevo old town. Mind the cable cars. And yes, I know pigeons aren't nocturnal. Why do you think he keeps crashing?",
  },
  {
    slug: "tram",
    name: "Tram",
    description:
      "It's a classic snake game but it's a tram (*blows your mind*). I already had a tram design from Flappy Pigeon. It's called optimizing workflow. Yes there's pigeons too.",
  },
]
