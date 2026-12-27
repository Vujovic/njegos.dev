const wingUp = [
  ".....ww...............",
  ".....wwww.............",
  "......wwwww...........",
  "......wwwwww...www....",
  ".......wwwwww.wweww...",
  ".......wwwwww.wwwwoo..",
  "........wwwwwwwww.....",
  "........wwwwwwwwwb....",
  "....bbbbwwwwwwwwwbb...",
  "wwwbbbbbbwwwbbwwbbb...",
  "wwwwwbbbbbbbbbbbbbb...",
  ".....bbbbbbbbbbbbb....",
  ".......bbbbbbbbb......",
  "..........o.o.........",
]

const wingLevel = [
  "......................",
  "......................",
  "......................",
  "...............www....",
  "..............wweww...",
  "..............wwwwoo..",
  ".............wwww.....",
  ".....wwwwwwwbwwwwb....",
  "...wwdwwdwwwwwwwwbb...",
  "wwwdwwdwwwwbbwwbbbb...",
  "wwwwwwwwwwbbbbbbbbb...",
  ".....bbbbbbbbbbbbb....",
  ".......bbbbbbbbb......",
  "..........o.o.........",
]

const wingDown = [
  "......................",
  "......................",
  "......................",
  "...............www....",
  "..............wweww...",
  "..............wwwwoo..",
  ".............wwww.....",
  "......bbbbbbbwwwwb....",
  "....bbbwwwwwwwwwwbb...",
  "wwwbbbwwwwwwbbwwbbb...",
  "wwwwwbwwwwwbbbbbbbb...",
  ".....wwwwwbbbbbbbb....",
  ".....wwwwbbbbbbb......",
  "....wwww..............",
  "....ww................",
]

const asleep = wingLevel.map((row) => row.replace("we", "dd"))

export const pigeon = {
  height: 14,
  frames: { wingUp, wingLevel, wingDown, asleep },
  colors: {
    b: "#d3d8dd",
    w: "#9ca8b4",
    d: "#656d75",
    e: "#121518",
    o: "#ffac33",
  } as Record<string, string>,
}
