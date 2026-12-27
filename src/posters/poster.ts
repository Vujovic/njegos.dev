import { Sketch } from "@canvascraft/vue"
import { createApp, h } from "vue"

import { loadSketch } from "../sketches"

const name = new URLSearchParams(location.search).get("name") ?? ""
const sketch = await loadSketch(name)

if (sketch) {
  const definition = {
    ...sketch.default,
    settings: { ...sketch.default.settings, playing: false },
  }
  createApp(() => h(Sketch, { sketch: definition })).mount("#stage")
}
