import { Sketch } from "@canvascraft/vue"
import { createApp, h } from "vue"

import { loadSketch } from "./gallery"

const name = new URLSearchParams(location.search).get("name") ?? ""
const sketch = await loadSketch(name)

if (sketch) createApp(() => h(Sketch, { sketch: sketch.default })).mount("#stage")
