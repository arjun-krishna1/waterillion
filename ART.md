# Waterlillion — art direction, round 2

The owner's verdict on round 1: the art must get **much better — as good as or better than
Seatillion's** (see `ref/seatillion-home.jpg`, `ref/seatillion-question.jpg`: lush, painterly pixel
art, ~250 logical px wide on a phone, rich clouds, a detailed skyline, warm light on cool water,
hundreds of tiny highlights). Round 1 (`js/scene-v1.js`, shots in `shots/scene-*.png`) was charming
but chunky (130 px wide), flat and nearly monochrome purple. Round 2 doubles the resolution and
switches technique. Our art is our own — never copy Seatillion's composition or subject; beat its
richness.

## Technique: paint in full colour, finish as pixel art (`js/scene/core.js` — read it)
- One logical pixel = `PIXEL` (2) CSS px. Canvas backing store = logical size
  (`ceil(cssW/2) × ceil(cssH/2)`, e.g. 195×422 on a phone, 720×450 on a laptop), stretched by CSS
  with `image-rendering: pixelated`.
- Paint static layers into float buffers (`createBuffer`, `put`, `rect`, `glow`, `sample`, `fbm`…):
  real gradients, noise-shaped clouds lit from below, per-pixel shading on buildings, baked window
  glow and light spill, atmospheric haze, reflections. Then `quantize()` snaps the layer to the
  palette with ordered dithering. `shots/core-test.png` is a 40-line proof of the look.
- Quantize each layer only against the ramps that belong in it (`colors: [...pal.sky, ...pal.cloud,
  ...pal.glow]` for the sky) — otherwise muddy mixes land on unrelated colours.
- Small moving things (tram, geese, snow, steam, twinkling windows, glints, speed lines) are drawn
  per frame straight in palette colours on top of the cached layers. Nothing static is recomputed
  per frame. Budget: ≤ 6 ms per frame at 720×450 on a laptop; cap at 30 fps; pause when hidden.
- No canvas shadows, arcs, anti-aliased strokes or smoothing on the logical canvas. Integer coords.
- Palette = `palette(season)` in core.js. Warm sky vs. cool blue-violet shadows, amber windows,
  teal accent. If you need a colour that isn't there, say so in your report rather than adding
  off-palette pixels (you may propose additions; small ramp extensions inside your own file that
  stay in family are fine).

## What "better than Seatillion" means here
1. **Depth**: at least six distinct depth planes with atmospheric perspective (far = hazier, warmer,
   lower contrast).
2. **Light**: one clear light story — the sun has just set behind campus. Rim light on roof edges
   and snow crests facing the glow, long cool shadows toward the viewer, warm window light spilling
   onto snow, a visible glow halo behind the skyline.
3. **Detail density**: every 20×20 px patch has something deliberate in it — mullions, roof units,
   railings, vents, signage, footprints, branches, drifts, reflections — without noise for its own sake.
4. **Recognisable Waterloo**: Dana Porter's ribbed white cube on its podium; MC's brutalist bulk;
   DC's glass vault and coloured ducts; E5/E7 (E7 is now the Pearl Sullivan Engineering building)
   and the glass bridge over the rail line; the brick smokestack; QNC's honeycomb; the Northdale
   towers behind; the ION (white low-floor 5-segment tram, blue band, warm windows, pantograph).
   Geese everywhere. A UW student should grin within a second.
5. **Life**: steam, snowfall with depth, geese flying a V and waddling, people-sized silhouettes in
   the bridge and on platforms, flickering windows, the tram's headlight sweeping the rails.

## Module contract
`js/scene.js` keeps its public API exactly (SPEC.md §6): `createScene(canvas, {season})` →
`setView, setProgress, celebrate, miss, setReducedMotion, start, stop, resize`.
It owns the canvas, the frame loop, season choice, the results dimming, and delegates to two views:

```js
// js/scene/home.js → export function createHomeView({ pal, season })
// js/scene/ride.js → export function createRideView({ pal, season })
view.resize(w, h)               // logical size changed: rebuild cached layers (may be lazy/chunked)
view.setProgress(p, animate)    // ride only: 0..1 toward campus; the view eases internally
view.draw(ctx, t, fx)           // paint one frame into the logical canvas' 2D context.
                                // t = seconds since start; fx = { celebrate: {tier, age}|null,
                                // miss: {age}|null, reduced: bool, dim: 0..1 (results screen) }
```
UI overlays to respect — home: title in the top 30 %, a button panel over the bottom ~26 % on
phones (so the hero band is 30–72 %); ride: question card over the top ~22 %, input dock over the
bottom ~13 %, so the focal band is 26–84 % and the horizon belongs near 50 %.

## Checking your work
`node tools/shot.mjs --page tools/scene-test.html --hash "view=home&season=winter" --out shots/x.png --w 390 --h 844 --wait 1500`
then Read the PNG and compare side by side with the reference JPGs. Iterate many rounds. Also check
1440×900, 320×568 and 844×390. `tools/scene-test.html` reads view, p, season, reduced from the hash.
