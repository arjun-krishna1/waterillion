# Waterlillion — round 2 art critique

Reviewer's shots, crops and comparison sheets are all in `critique/art/`. Phone = 390×844 unless stated.
Key sheets: `sheet-vs-ref.png` (our home + question next to Seatillion's at the same size),
`g-home-vs-ref.png` (greyscale squint test), `motion-*.png` (two frames 1.5 s apart + a diff mask).

---

## 1. Verdict

| View | (a) First impression | (b) Craft | (c) UW-ness |
|---|---|---|---|
| Home (winter) | 7 | 6.5 | 6 |
| Home (summer) | 6 | 5.5 | 6 |
| Ride, p 0–0.6 | 5.5 | 6 | 4 |
| Ride, p 0.75–1 | 7.5 | 6.5 | 8 |
| **Seatillion reference** | **9** | **9** | — |

This is a big step up from round 1. The resolution and the painted-then-quantized approach work. The home sky,
with its lit cloud undersides, and the desktop station at p≈0.9 (`ride-w-desk-p0.9.png`) are both
real pixel art. It is **not at the bar yet**. Seatillion wins because each frame has **one hero
on a clear value structure**: a dark ferry hull on bright water, or a big detailed destination skyline sitting in
the middle band. Our home skyline is the same mid-value as the sky (see the squint sheet). The facades
are lit as if the sun were behind the viewer, so the hero is unclear: is it the tower, the stack or the
tram? The ride spends its most-played range (p 0.25–0.85) on generic snowy track, wires and a glowing
dot at the vanishing point. **The single thing holding it back most is that the ride's destination
is not a visible, recognisable, growing goal.** Seatillion's question screen sells the city from
second one; ours sells railway ties.

---

## 2. Home view — fixes, ranked

UI reality on a phone (`game-home2.png`): the title takes 0–25 % and the panel starts at **68 %**. The
visible picture is the 25–68 % band only. The lake, reflection and footprints are invisible on phones
and appear only on desktop.

1. **Fix the light logic: backlight the skyline.** `g-home-vs-ref.png`, `z-home-dc-dp.png`. The sun
   has set *behind* campus, yet Dana Porter, E7 and the pink block show bright, front-lit faces as
   light as the sky behind them. Push every viewer-facing facade down 2 ramp steps into cool
   blue-violet. Put a 1-px warm rim on the edges that face the glow (roof lips, the left/right edge
   nearest the sun). Let the **windows** become the brightest pixels on the buildings. Brighten the halo
   directly behind the skyline at y≈38–52 % so the silhouettes read dark-on-light. The squint test
   should then show three values: dark buildings, bright glow, mid snow. *Impact: high.*
2. **Dana Porter must be a cube on a podium, not an office tower.** `z-home-skyline.png`. It's
   currently ~2.4:1 tall. Make the ribbed block about 1.1:1 (w:h), standing on a wider, lower 2-storey
   podium with a dark recessed band between them. Draw the facade as **regular white precast
   vertical fins with dark slot windows**. Right now it's a random barcode of orange and yellow dashes
   (`z-home-dc-dp.png`): that is noise, not mullions. For exam season, light a few *whole rows* warm
   ("library open till 2 am"), not random pixels. The smokestack then becomes the tallest vertical,
   which is true to campus and gives a cleaner hero pair: cube + stack. *Impact: high.*
3. **DC is a barrel vault, not a golden dome.** `z-home-dc-dp.png`, lower-left at y≈50–56 %. The
   half-sphere in saturated gold reads as an observatory or a mosque. Redraw it as a long glass
   **barrel vault seen three-quarter**: an arched end-gable plus receding ribs along its length, in cool
   glass with warm interior light. Show 2–3 pixels of the **red/yellow/blue ducts** through the glass.
   The teal band under it is fine. *Impact: high.*
4. **Choose and stage one hero.** On a phone the tram at y≈61–65 % sits right against the panel top and is
   chopped by masts and the platform roof. Either lift the track and tram band ~4 % (≈16 logical px) so
   it clears the panel with a strip of snow below, or keep it where it is and give it a **dark
   backdrop** (a continuous dark spruce/hedge band behind it) plus a headlight cone on the snow. Lit
   tram against dark trees is our ferry. Remove or thin the catenary mast that cuts the tram's front
   third. *Impact: high.*
5. **Find MC and hang the Pink Tie.** On the home view I can't identify MC. The grey block behind the stack
   at y≈48–56 % is anonymous. Give MC its brutalist read: a long, low, heavy concrete mass, deep
   window reveals, a darker underside and a blank rooftop mechanical box. It's the widest building
   on screen. During Orientation (or year-round as a small easter egg), **a giant pink tie hangs down
   its face**: 5×14 px, pink ramp with a darker knot, catching the rim light. *Impact: high for UW-ness.*
6. **Clouds: break the stamp.** `home-w.png` y≈20–40 %. Every cloud is the same horizontal sausage
   with the same lit underside thickness and a heavy checkerboard dither. Vary scale (one big
   towering bank behind the skyline, small cloudlets higher up). Make the undersides warmest nearest the
   sun and cooler at the edges, and cut the 50 % checker dither inside clouds to 25 %/75 % patterns or flat
   clusters. The two thin streaks at y≈10–12 % read like UI bars: break them into 3–4 dashes of
   different lengths or remove them. *Impact: med.*
7. **Reflection band (desktop and summer).** `z-home-fore.png`, `z-home-s-pond.png`, y≈68–82 %. The
   reflection is smeared, quantization-mud noise. It doesn't mirror the stack or the tower, and in
   summer it's a grey-teal glitch field. Either do a real reflection (flip the skyline layer, shift each
   row by ±1–2 px on a slow sine, darken 2 steps, add warm horizontal glints under every lit window and a
   long glint column under the sunset gap) or, for winter, make it **frozen Laurel Lake**: a clean ice
   sheen with 2–3 long specular streaks, wind-scoured snow patches and a couple of skaters. Seatillion's
   water is the best thing in its picture. Ours is the worst thing in ours. *Impact: high on desktop,
   low on phone.*
8. **Geese read as brown lumps.** `z-home-midband.png`. At this size a Canada goose is about a **black
   neck plus white chinstrap** on a grey-brown body. Make the neck 1 px longer and pure ink, add a 1-px
   white cheek patch, lighten the breast, and give the tail a white undertail pixel. Vary the poses: two
   heads down grazing, one neck-up sentinel, one mid-honk with its beak open. *Impact: med.*
9. **Foreground on desktop is empty.** `home-w-desk.png`. The bottom 20 % has a bench, a lamp and one
   goose. Add a snow-buried bike rack, a ring-road bollard row, a trampled diagonal "desire path" toward
   campus with boot prints (the footprints already exist; route them toward the station), and a
   long cool shadow from the lamp. *Impact: med (desktop only).*
10. **Summer palette.** `home-s.png`, `home-s-desk.png`. Grass is one saturated green with flat banding,
    and the pond is noise (see 7). Use 2 more greens with a warm sunset-facing highlight on the crest of
    each grass swell, and dark cool green in the troughs. The summer sky is just the winter sky. Try warmer
    and hazier (peach and lilac, fewer stars, maybe fireflies over the grass instead of snow). *Impact: med.*
11. **Background "cranes and towers" layer.** Nice and true: Waterloo is cranes. They're slightly too
    contrasty on desktop. Push them one more haze step so the 6 depth planes stay distinct. *Impact: low.*
12. **E7 and QNC detail.** E7's teal box has a diagonal stripe that reads as a glare streak; make it an
    intentional facade pattern of staggered panels. QNC's hexes are good. Make them one step darker so the
    honeycomb reads in silhouette, not as polka dots. *Impact: low.*

---

## 3. Ride view — fixes, ranked

UI reality (`game-question.png`, `game-reveal.png`): the question card covers 0–22 %, the dock covers 86 %+,
and **the reveal card covers 0–47 %**. At reveal the horizon and the campus sit *exactly* under the card's bottom
edge, so the moment the tram advances is invisible on a phone (coordinators: the UI team should know this).

1. **Make the campus a big, legible goal from p = 0.** `z-ride-p0-vp.png`, `ride-w-p0.png`. At
   p=0 the destination is an 8-px glow with a blue bar. Treat it like Seatillion's skyline. Even at
   p=0, paint the UW silhouette on the horizon about **35–45 % of screen width**: the stack with its steam plume
   (the beacon), the Dana Porter cube and the MC slab, plus a glow halo behind them. Do it as a far, hazy,
   flat-value layer that **grows** with p and gains detail as it nears, rather than starting as a speck. The
   current `Z0=360 → Z1=28` scale curve is too far at the start. Compress it so the size roughly doubles
   between p=0 and 0.5 and again by 0.85. *Impact: high.*
2. **Lower the horizon on phones to ≈55–58 %.** Then the campus band (≈45–58 %) sits below the reveal
   card and above the dock, and the over-long track in the bottom third shrinks. Track ties are the least
   rewarding thing on screen; give that space to the destination. *Impact: high.*
3. **Ride through the actual ION route.** The game tells players "At Mill", "Next stop: Borden",
   "Got off at Grand River Hospital" (config `STATIONS`), but the art shows empty snowfields. Give
   the middle of the ride (p 0.25–0.85, where most games live) **landmark beats on the sides,
   keyed to the station band** (use `stationFor()` thresholds):
   Kitchener Market (the market hall) → Queen/downtown Kitchener brick storefronts → Kitchener City
   Hall's clock tower → Central Station / the Breithaupt Block → Grand River Hospital → Allen → Waterloo
   Public Square (in winter, the skating rink with string lights) → Waterloo Park (snowy Silver Lake,
   with Laurier's purple to the left) → UW. Each beat is a single side-billboard sprite (one building
   or element) plus a station platform with its name on a blue ION sign as you pass. This is the biggest
   lore win available and makes the middle the most beautiful part. *Impact: high (cost: high).*
4. **Port the home sky into the ride.** `ride-w-p0.5.png` vs `home-w.png`. The ride sky is a few flat
   red blobs on a dark gradient, much poorer than the home sky. Use the same cloud painter, the same banks
   lit from below and the same glow halo, centred on the vanishing point (the sun set behind campus, so the
   glow sits *exactly* over the track's end). That one move makes p 0–0.5 sing. *Impact: high.*
5. **Calm the overhead wires.** `z-ride-wires-under-ui.png`. Three or four long ink-black lines slice from
   the top edge through the sky to the VP, and there's a ladder of cantilevers on the left. Draw the
   wires 1 px in **dark sky colour** (one step darker than the local sky, not ink). Let them catch a
   warm 1-px highlight where they cross the glow, and fade them at distance. Use one contact wire per track,
   not a fan. Halve the left cantilever density. *Impact: high.*
6. **Tone down the piano-key ties.** `z-ride-p05-ties.png`. The ties are full-contrast black on white
   stripes, the highest contrast on screen, at the bottom where nothing should pull the eye. Snow should
   lie *on* the ties with dark gaps between them. Compress the value range to mid-cool, add ballast tone,
   and keep the warm railhead glint, but make it brightest toward the VP and fading toward the viewer
   (reflected sunset). *Impact: high.*
7. **p = 1 track bed reads as a hole.** `z-ride-p1-low.png`. The station slab mirrors building
   windows between the rails, so the track looks like it floats over a pit or a glass floor. Keep wet-slab
   reflections to short vertical warm streaks under the lights (2–4 px long, broken). Make the slab between
   the rails a solid dark concrete or embedded-track value, with the rails as bright lines on it.
   *Impact: high (it's the winning frame).*
8. **p = 1 sign is cropped.** `ride-w-p1.png`. "UNIVERSITY OF WATERLOO" is cut at the left frame on
   phones. Cap its scale at about 90 % of the inner frame width, or stop the approach a few metres earlier.
   On desktop (`ride-w-desk-p0.9.png`) the sign is perfect: small, legible, with the crest. *Impact: med.*
9. **Spruces are sawtooth stamps.** `z-ride-desk-spruce.png`, `ride-w-desk-p0.4.png`. The near spruces
   are stacked identical zig-zags, and the far ones are identical cones in a row. Vary the height and
   lean, make the snow load **clumped on the upper side of each bough tier** with a dark cool underside,
   and give each tree its own silhouette. Keep the far ones as flat haze-value shapes. *Impact: med.*
10. **Far skyline at p 0.25–0.5 (desktop) is generic.** `ride-w-desk-p0.4.png`. Low "window-grid"
    blocks run left to right across the horizon. Replace them with the Kitchener and Uptown skylines
    (the Charlie West and Station Park towers, cranes, the clock tower), hazed. *Impact: med.*
11. **Summer people wear parkas and toques.** `z-ride-summer-people.png`. Give summer riders
    t-shirts, shorts and backpacks, and one with a co-op suitcase. *Impact: med (it's a visible error).*
12. **Summer track bed is neon slime.** `ride-s-desk.png`, `ride-s-p0.5.png`. Saturated green stripes between
    the rails and on the slab. Use weedy ballast instead: grey-brown with sparse dull-green tufts. Keep the strong
    greens for the canopy. *Impact: med.*
13. **Mid-ride buildings (p≈0.5).** `z-ride-p05-mid.png`. The right-hand block is a uniform window
    grid with random lit cells and no roofline detail. Add cornices, rooftop units, a few dark windows in
    runs (not single pixels) and a warm spill on the snow below the lit windows. Also add a long cool
    shadow toward the viewer. *Impact: med.*
14. **Motion: mast pop and strobing.** `motion-ride-w-p0.5.png`. Near masts appear full-height in one
    frame (the right-hand mast in frame 2). At 30 fps, near objects jump >40 px per frame. Add 1–2
    frames of motion-smear (a 2–3 px horizontal ghost in a darker tone) for the nearest mast and fence
    posts, or slow the cruise speed. While a question is open the tram could cruise slower, then surge on a
    correct reveal. That ties the motion to the score. *Impact: med.*
15. **Cab frame.** The pink rim around the windscreen at phone size competes with the scene. Make
    it a dark cab colour with one warm highlight line along the top. The plush goose on the dash is
    charming: keep it. *Impact: low.*
16. **Per-progress notes:**
    - **p=0**: see fixes 1, 2 and 4. Right now it's track, wires and a dot.
    - **p=0.25**: the bare trees are lovely up close, but at middle distance their twig dither turns to grain. Use
      flatter tree masses with a few clean branch lines.
    - **p=0.5**: the first real campus read (stack and steam). This should be the money shot: add the
      home-style sky, a station beat, and the campus at ~50 % width.
    - **p=0.75**: the strongest phone frame. The station, the sign, red-coated riders and a lit glass bridge
      are all good. The jump from 0.5 to 0.75 is abrupt; the station should be visible as a far shape from ≈0.6.
    - **p=0.9 (desktop)**: excellent. This is the quality bar for the rest.
    - **p=1**: fixes 7 and 8.

---

## 4. Shared notes

- **Palette:** good warm/cool split. The amber windows and the teal accent work. Problems are in how
  values are used, not in the hues (see Home 1). Summer needs 2 more greens (a warm-lit grass and a
  dark-trough grass) and a dull ballast brown. Propose them as in-family ramp additions.
- **Dither:** the 50 % checkerboard is overused (clouds, bare trees at middle distance, the reflection
  band, the summer pond). At a pixel size of 2 it reads as grain on a phone. Rule: allow checkerboard only
  in large soft gradients (sky). Elsewhere, cluster the pixels or use flat steps.
- **Consistency:** the home and ride skies differ a lot in richness. The home's warm-glow-behind-campus
  story should match the ride's glow-at-the-VP. The same buildings should look the same in both views:
  the ride's arrival should show the Dana Porter cube and the stack the home view shows.
- **Animation:** the home view changes only ~2.4 % of its pixels over 1.5 s (tram, geese, snow, smoke).
  Add a very slow cloud drift (≈1 logical px per 4 s, with parallax between banks), an occasional window
  turning on or off, a puff from the stack every few seconds, and one goose that stretches its neck and
  honks every 10–15 s. The ride view should also drift its clouds. Respect reduced motion.
- **UI legibility:** the home title is fine over the clouds (dark outline and band). In the question
  view, the wires run up into the card edge. Fade them out above ~24 % so the card has a calm field
  behind it. At reveal (`game-reveal.png`), the visible strip is just track. See ride fixes 1 and 2.

---

## 5. Delight list (true to campus)

1. **The Pink Tie on MC**: hung during Orientation week (September) or as a rare easter egg.
2. **A purple Tool** (the giant Engineering wrench mascot) leaning in an E5 window, or carried on a
   shoulder across the glass bridge.
3. **December exam season**: Dana Porter and DC lit late, a few figures hunched in study-carrel
   windows, and one window where the light keeps turning off and on (the all-nighter).
4. **Co-op exodus**: on the UW platform, a student with a rolling suitcase and a backpack, heading home or to a
   January co-op term.
5. **A Tim Hortons cup** in a waiting rider's hand, with a 1-px steam wisp.
6. **A goose standing on the tram tracks**, refusing to move. At the station, a rider steps around it.
   A goose on a platform bench.
7. **"Goose crossing" or "Caution: nesting geese" sign** (summer only, when they really nest) near the pond.
8. **Waterloo Public Square rink** in the ride's Uptown beat, with string lights and tiny skaters.
9. **The ION route display** on the dash lighting the station name as you pass (already half there with
   the "UW" display. Make it scroll the real stop names).
10. **Cranes everywhere** on the Waterloo horizon, with one red aircraft light blinking on the tallest.
11. **The plush goose on the dash** bobbing on a correct answer and ducking on a miss.
12. **A snowman in a hard hat or a Warriors toque** on the home view's foreground snow (winter only).

---

## 6. Do not touch

- The **home sky's cloud undersides** and the general sunset gradient. They're painterly and correct; just vary
  the shapes.
- The **smokestack** with its steam plume: a perfect, recognisable UW beacon.
- The **desktop p≈0.9 station** (`ride-w-desk-p0.9.png`): glass shelters, yellow tactile edges,
  red-coated riders, the lit glass bridge with walkers and the small crest sign. This is the quality bar.
- The **ION tram sprite** on the home view (white body, blue band, warm windows) and its headlight
  trail.
- The **flying goose V** and the **plush goose on the dash**.
- The **QNC honeycomb** idea and the **background cranes**.
- **Railhead rim light** (warm on the rail tops): keep it, just re-weight it toward the VP.
- The **footprint trail** in the snow (just route it somewhere meaningful).
