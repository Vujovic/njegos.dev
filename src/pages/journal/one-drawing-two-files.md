---
title: One drawing, two files
date: 2026-12-11
description: My adventure with implementing an SVG export of a canvas drawing
tags:
  - canvascraft
  - svg
---

While building [canvascraft](https://canvascraft.njegos.dev), I got curious whether SVG can be exported from a canvas. I had an idea in my head, so I checked out similar tools (canvas-sketch, p5.js-svg) to see if they did it like I imagined. The answer was definitely not, but I got curious as to why, and so my adventure of adding SVG export to canvascraft began. The steps it took to get a working export were not exactly what I expected, and not everything went smoothly.

The first version came together rather quickly. I made a stand-in for the canvas context that writes down every drawing call: **`moveTo`**, **`lineTo`** and **`arc`** build up a path, and every **`fill`** or **`stroke`** turns the path into an SVG **`<path>`** with the current color and line width. I tried it out with a sketch, exported it as SVG, opened it in Figma, and there it was, the same picture as on the canvas. The excitement grew, but a thought kept nagging at me: _It can't be that easy, or everyone would do it this way_. So it was time to start looking for trouble. And if the goal was to find issues with this approach, I did exceedingly well.

## Obstacle 1 - The context

In order to draw on a canvas in the browser, you ask it for a "context". That's the object with all the drawing methods (**`context.lineTo()`**, **`context.fill()`**, etc.). A canvascraft sketch is built with two parts. We have a setup function that only runs once and returns a render function, which runs every frame, getting the context each time.

My first idea was simple. For one frame, instead of passing in the real canvas context, I'd swap in my fake one (the one that writes everything down instead of drawing it on a screen). That worked great for sketches that use whatever context you give them on each frame:

```ts
sketch: () => {
  return ({ context }) => {
    context.fillRect(0, 0, 100, 100)
  }
}
```

But most sketches don't. They grab the context once during setup, hold it in a variable and ignore what you pass into render later:

```ts
sketch: ({ context }) => {
  return () => {
    context.fillRect(0, 0, 100, 100)
  }
}
```

Those never noticed the swap and kept drawing the pixels on the real canvas, and their shapes never made it to the SVG.

Alright, swapping the context was a no-go, so instead of swapping it, I set up a "forwarding address" on the one the sketch already has. For one render, every drawing call sent to the real canvas is quietly redirected to the recorder. When the frame is done, I cancel the forwarding and the canvas goes back to normal. The sketch never knows its mail took a detour.

```ts
// Simplified for the post
function redirectContext(target, recorder) {
  // every method and property a 2D context has: fillRect, lineTo, fillStyle...
  const keys = Object.getOwnPropertyNames(CanvasRenderingContext2D.prototype).filter(
    (key) => key !== "constructor" && key !== "canvas",
  )

  for (const key of keys) {
    // put a forwarding rule for each one on the sketch's own context
    Object.defineProperty(target, key, {
      configurable: true,
      // reading context.fillRect gives back the recorder's fillRect
      get: () => {
        const value = recorder[key]
        return typeof value === "function" ? value.bind(recorder) : value
      },
      // setting context.fillStyle sets it on the recorder instead
      set: (value) => {
        recorder[key] = value
      },
    })
  }

  // cancel the forwarding and the real methods show through again
  return () => {
    for (const key of keys) delete target[key]
  }
}
```

As a bonus the same trick later made [supersampling possible](https://canvascraft.njegos.dev/guide/sketches.html#seams-between-shapes).

## Obstacle 2 - Path2D

Canvas lets you build a shape up front as a **`Path2D`** and draw it later as many times as you want:

```ts
const triangle = new Path2D()
triangle.moveTo(50, 0)
triangle.lineTo(100, 100)
triangle.lineTo(0, 100)
triangle.closePath()

context.fill(triangle)
```

However, once **`Path2D`** is built, there is no way to read what's inside of it, no points, no list of commands, nothing. So when my poor recorder took a peek, all it saw was **`context.fill(triangle)`**, with no idea what the triangle is.

Since swapping went so great the first time (it didn't), I used the same approach again. For the export frame, I swap the browser's **`Path2D`** for my own. It still works exactly like the original but it also writes down every call made on it. When the sketch calls **`context.fill(triangle)`**, the recorder reads the notes and gets the shape.

```ts
// Simplified for the post
const BrowserPath2D = globalThis.Path2D

// works like the browser's Path2D, but also keeps notes
class RecordingPath2D extends BrowserPath2D {
  notes = []

  lineTo(x, y) {
    this.notes.push(["lineTo", x, y])
    super.lineTo(x, y)
  }

  // ...same for moveTo, arc, closePath and the rest
}

// for the export frame, new Path2D() makes a recording one
globalThis.Path2D = RecordingPath2D

render()

// and the browser gets its own Path2D back
globalThis.Path2D = BrowserPath2D
```

There is one catch that I couldn't get around. If the path is built outside of render (setup, resize or cached in an earlier frame) it was made before the swap, and it has no notes. Those can't be exported, so the best I could do is have the export stop with an error that tells you why (_♪ Ain't nothing but a heartache ♪_).

## Obstacle 3 - Clipping and blending

Both of these are fine on their own. **`context.clip()`** turns the current path into a stencil, and everything drawn in it shows up inside that shape. So I simply wrapped everything after the clip into a group with a **`clip-path`**.

With blending (**`globalCompositeOperation = "multiply"`**), a shape doesn't simply cover what's under it but also mixes its colors with it. In SVGs you get the same result with **`mix-blend-mode: multiply`** on the shape, and it mixes with everything drawn before it.

The struggles start when you use both at once:

```ts
context.fillStyle = "deepskyblue"
context.fillRect(0, 0, 67, 200)
context.fillStyle = "white"
context.fillRect(67, 0, 66, 200)
context.fillStyle = "hotpink"
context.fillRect(133, 0, 67, 200)

context.beginPath()
context.arc(100, 100, 80, 0, Math.PI * 2)
context.clip()

context.globalCompositeOperation = "multiply"
context.fillStyle = "gold"
context.fillRect(70, 40, 120, 120)
```

In SVGs, a group with **`clip-path`** is its own layer (same goes for **`opacity`**, **`filter`** and **`mask`**). Everything inside it gets blended together first, and only then is the group put on the picture. So my object was multiplying with nothing (story of my life).

<SketchEmbed name="clip-blend" />

Alright, no groups for blended shapes then. A shape with a blend mode now carries the clip itself, so it sits right next to the background and can mix with it.

```html
<path fill="deepskyblue" d="…" />
<path fill="white" d="…" />
<path fill="hotpink" d="…" />
<path clip-path="url(#clip-1)" style="mix-blend-mode: multiply" fill="gold" d="…" />
```

Clips inside of clips still need to work, so each **`clipPath`** points to the one it sits in and the browser combines them. Before the fix, 2.25% of the pixels were wrong, and after it, none were (or at least <0.02%). How I counted them comes later in this tale.

## Obstacle 4 - Shadow math

The next big obstacle were shadows. SVG has shadows, but they work very differently from canvas shadows (**`shadowBlur`**, **`shadowColor`**, **`shadowOffsetX`**...). Closest to this an SVG has is a **`<filter>`**, basically a recipe of steps like blur this, move it a bit, color it and put the shape back on top. Every shape with a shadow points to one of those recipes.

But a hundred circles that all have the same shadow shouldn't end up with a hundred identical recipes in the file. So I reused them.

```ts
// Simplified for the post
const filters = new Map()

function filterFor(shadow) {
  // the whole recipe as SVG text: blur, move, color, put the shape back
  const recipe = shadowRecipe(shadow)

  // seen this exact recipe before? point to that one
  if (filters.has(recipe)) return filters.get(recipe)

  // otherwise give it a new id and remember it
  const id = `filter-${filters.size + 1}`
  filters.set(recipe, id)
  return id
}
```

```html
<path filter="url(#filter-1)" d="…" />
<path filter="url(#filter-1)" d="…" />
<path filter="url(#filter-2)" d="…" />
```

The first surprise was that canvas shadows ignore the transform. If you **`scale(2)`** before drawing, the shape gets twice as big, but it's **`shadowOffsetX`** and **`shadowBlur`** stay exactly the same. They're always measured in real canvas pixels. My recorder works in sketch units though, so, for example, in an A4 sketch that's millimetres. A shadow offset of 10 isn't 10mm, it's 10px on the canvas (_meaning real canvas pixels, on a retina screen a **`shadowOffsetX = 10`** is only 5 CSS pixels_), so the recorder has to know how many pixels make up a unit to convert it back.

The second surprise was that canvas and SVG don't agree on what blur means. Canvas **`shadowBlur`** is twice the value SVG wants for its blur so a **`shadowBlur`** of 20 becomes 10 in the SVG:

```ts
const blur = shadowBlur / 2 / pixelsPerUnit
const dx = shadowOffsetX / pixelsPerUnit
const dy = shadowOffsetY / pixelsPerUnit
```

Then there's the other way to get a shadow on canvas, the CSS-style:

```ts
filter = "drop-shadow(4px 4px 10px black)"
```

Naturally, I halved its blur too. It looked right, and I almost shipped it. But after some investigation I found out that **`drop-shadow()`** doesn't follow the canvas rule. Its blur is already the SVG value, so halving it made every drop shadow a little to sharp. The difference was 0.04% of the pixels, far too small to spot by eye (mine at least).

So how did I catch it? That's where the pixel counting comes in.

## Testing it

Now that we established that my eyes can't be trusted, I needed something that could. Every feature got a test that runs in a real browser and does the same thing each time:

1. Draw a scene on a canvas
2. Draw the same scene through the recorder and load the SVG it makes
3. Put both on a 200 x 200 canvas and compare them pixel by pixel

On a canvas, every pixel is four numbers from 0 to 255. They represent red, green, blue and alpha (yes even alpha is 0 to 255). Since both are drawn on white, every pixel is fully opaque, so only red, green and blue need checking. Canvas and SVG never smooth the edges of a shape in exactly the same way, so a tiny difference has to do. A pixel only counts as wrong when one of its numbers is off by more than 64:

```ts
// Simplified for the post
function wrongPixels(canvasPixels, svgPixels) {
  let wrong = 0

  // four numbers per pixel: red, green, blue, alpha (skipped, always opaque on white)
  for (let i = 0; i < canvasPixels.length; i += 4) {
    const off = [0, 1, 2].some(
      (channel) => Math.abs(canvasPixels[i + channel] - svgPixels[i + channel]) > 64,
    )
    if (off) wrong++
  }

  // the share of pixels that are wrong
  return wrong / (canvasPixels.length / 4)
}
```

A test fails when more than 0.5% of the pixels are wrong. The one with text gets 1%, because text edges differ the most, and filters and blend modes only get 0.02%. Most scenes came out at exactly 0 (yay).

Sometimes a test doesn't check what you think it does, so I broke each feature on purpose and made sure the tests went red. This is where I got the 2.25% back in Obstacle 3, and the shadows blur at 0.04%, small enough for my eyes, but not for the test.

## Smaller surprises

Not everything was an odyssey. Some things were small annoying surprises which I will also list here in case someone ever goes on a similar journey.

### textBaseline

In canvas, **`textBaseline`** decides which part of the text sits on the **`y`** you give it (top, middle, bottom, alphabetic line). SVG has **`dominant-baseline`** which does the same thing so I mapped one to the other but, of course, they don't agree everywhere so sometimes the text ended up a few pixels higher or lower than on the canvas. So I had to forget about the mapping and ask the canvas where the alphabetic line is and move the text by that much:

```ts
// ask canvas how far the letters' baseline is from the one you picked
const { alphabeticBaseline } = context.measureText(text)

// SVG text sits on the alphabetic baseline by default, so just shift it
const svgY = y - alphabeticBaseline
```

### clearRect

Most animations start every frame by wiping the canvas:

```ts
context.clearRect(0, 0, width, height)
```

In the recorder I simply throw away every shape recorded so far. But **`clearRect`** can also clear just part of the canvas, like punching a hole in what's already drawn. SVG has no simple way to do that (it would need a mask over everything drawn so far, but not after), so a partial **`clearRect`** goes on the list of things that stop the export with an error.

## The takeaway

Canvas and SVG look like they speak the same language, but they keep disagreeing on the small stuff like where the text sits, what a blur means, what a group does to blending...

So was this whole thing worth it? Yes, ranting aside, I had a blast figuring out how they both work in some of these things you wouldn't normally think about. And I can draw in a canvas and export it to SVG without worrying if something is left out.

And if you're wondering what canvascraft can and can't export as SVG you can [read it here](https://canvascraft.njegos.dev/guide/export.html#save-as-svg).
