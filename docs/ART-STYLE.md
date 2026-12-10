# Art style guide

Use this for every new or repainted sprite, so new art sits beside the existing art without standing out.
The references are:
- **Battle:** Rowan and Mara's frame sheets, `assets/frames/rowan-0.webp` and `assets/frames/mara-0.webp`.
- **Portraits:** `assets/rowanFace.webp` and `assets/maraFace.webp`.
- **Walking:** the Saltmere walk sheets, for example `assets/saltmere/brine-steps.webp`. Every Prologue walk sheet
  was redrawn in this style in December 2026.

## The rules
- **Pixel art, 16-bit JRPG look.** Visible pixels, no smooth gradients, no painterly blur.
- **Outline:** one dark outline around the whole figure, warm near-black (about `#1e1410`). Inner lines use a
  darker shade of the local colour, not black.
- **Light:** from the upper left. Each material has **3–4 flat shading bands** (shadow, base, light, highlight),
  plus a 1-pixel highlight on metal and hair.
- **Proportions:** heads about a quarter of the body's height, big hands and boots, slightly chunky.
- **Pose:** three-quarter view, heroes facing right and foes facing left, feet on one ground line, weapon or
  casting hand forward.
- **Colour:** saturated but warm. Each hero has one signature colour: Rowan red scarf and blue tunic, Mara copper
  hair and brown leather, Ilyan teal coat with gold trim, Tessa straw hat with green scarf. Gold trim stays `#d9a441`-ish.
- **Size:**
  - Hero battle frames: about 350 px tall at source, one canvas per set with the feet at the same point in every
    frame (see `FRAMESETS` in `game.js`).
  - Saltmere battle sprites: about 160–170 px tall (the crane is bigger).
  - Walk sheets: 448×448, a 4×4 grid of 112 px frames (rows: front, side facing right, back, side).
  - Portraits: about 230×230, bust, three-quarter view.
  - Backgrounds: 1376×688 (2:1), with the walkable ground band at roughly 62–80% of the height.
  - Transparent background, no ground shadow (the game adds its own).
- **Props on the ground** (ruts, thorns, harness): the same outline and banding rules, and no hard horizontal or
  vertical edges, which read as screen tearing.

## What's missing, most noticeable first

1. **Pell's and Wenna's battle frames.** Each has one standing sprite (`assets/saltmere/pell.webp`, `wenna.webp`), so
   they can't wind up, strike or guard like the other heroes. They need five frames each on Brine's canvas
   (`assets/saltmere/brine-0.webp` to `brine-4.webp`: 240×170, feet at the same point): 0 battle stance, 1 wind-up,
   2 strike, 3 follow-through, 4 guard.
2. **Portraits** (about 230×230, framed like `rowanFace`) for characters who speak without one: **Linn** (the girl
   at the Lantern & Gull, `assets/saltmere/child-steps.webp`), **the innkeeper** (`assets/saltmere/keeper-steps.webp`),
   **Pip** (`assets/pipSteps.webp`) and, least important, **a garrison cutter** (`assets/saltmere/cutter-steps.webp`).
3. *(Nice to have)* Battle frames for Saltmere's foes, which have one sprite each while the Prologue's foes have
   frame sets: the shore crab (shell raised, shell cracked), the toll cutter (wind-up, slash) and Quell (whistle).

Earlier list, all done:
- Ilyan's battle sprite: replaced by the frame sheet `assets/frames/ilyan-*.webp` (December 2026).
- Cart-road ruts, thorns and harness: repainted (`assets/ruts.webp`, `thorns.webp`, `harness.webp`).
- Riverside Steps background: repainted (`assets/riverside.webp`).

Add anything that stands out here, most noticeable first.

The older single battle sprites these frame sheets replaced (`blade`, `hammer`, `wind`, `tessa`, `harrow`, `wolf`,
`milljaw`) were deleted in December 2026. `tools/paint_ilyan_battle.py`, `tools/restyle_ilyan.py` and
`tools/paint_milljaw.py` still write two of them (`wind.webp`, `milljaw.webp`); the game no longer loads those files.

## Files and compression
- Backgrounds are lossy WebP at about quality 90. Don't re-save them at lower quality: the stone and cloth textures
  soften visibly.
- Walk sheets and small pixel sprites stay lossless, so the walkers stay crisp at whole-pixel scale.
- Large painted sprites with transparency (the bronze sentinel, the crane) are lossy WebP at quality 92 with
  full-quality alpha. They look the same and are about a third of the size.

## Ready prompts (for an image model, with Rowan's and Mara's battle sprites attached as style references)
- **Ilyan, battle:** "16-bit JRPG pixel-art battle sprite, same style, outline and shading as the reference
  characters. A slim young wind mage with long teal hair, a long teal coat with gold trim and gold clasps,
  brown boots, three-quarter view facing right, right hand raised casting a small swirl of wind. Transparent
  background, about 160 px tall, light from the upper left, 3–4 flat shading bands."
- **Ruts:** "Top-down-ish pixel-art strip of two muddy cart-wheel ruts in a dirt road, warm browns, rough
  irregular edges, small stones, no straight edges, transparent background, matching the reference scene."
- **Thorns:** "Pixel-art clump of bramble stems with leaves and red rose hips wound round a wagon wheel rim,
  dark outline, 3–4 shading bands, transparent background."

These were written for the items above, which are now done. Reuse them as a starting point for new sprites. Generate
related images in one session so they come out consistent, and check them in the game before keeping them.
