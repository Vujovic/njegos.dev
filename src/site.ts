export const site = {
  url: "https://njegos.dev",
  name: "njegos.dev",
  email: "hello@njegos.dev",
  locale: "en_US",
  journalDescription: "Notes on creative coding, canvascraft and the web.",
  description: "Developer in Sarajevo. Journal, creative coding sketches and canvascraft.",
}

export function yearsOfExperience() {
  const start = new Date(2017, 8)
  const now = new Date()
  return now.getFullYear() - start.getFullYear() - (now.getMonth() < start.getMonth() ? 1 : 0)
}
