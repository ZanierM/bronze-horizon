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
  - Maps: about 1600×990 (`assets/maps/`). Markers and routes are drawn over them in SVG, in the map's own
    coordinates (1000×620 for the world, 840×510 for the coast): keep places where the art shows them.
  - Transparent background, no ground shadow (the game adds its own).
- **Props on the ground** (ruts, thorns, harness): the same outline and banding rules, and no hard horizontal or
  vertical edges, which read as screen tearing.

## What's missing, most noticeable first

Known: the Mill Pond horse's battle frames still wear a blanket where her field sprite has a strap harness (the
colours now match; the shapes need a redraw). A few older Prologue backgrounds are lower resolution than 1376×688 and
look slightly softer (Mill Pond, the gate and sentinel courtyards, the cart road).

Small props pass (December 2026): every field prop, icon sheet and added effect was checked against the scenes. The
ones drawn in code from flat rectangles were replaced with sprites cut and assembled from the painted backgrounds:
the Long Span's walkway, ladders, supports and lamp loft, the service lift, the watch fires, the winter stores, the
five Shared Work benches and their bunting, the brake wheels, sling posts and wind sock, the herb jar and punt, and the
treasure chests and finger signs. `tools/art/build-props.py` builds them all into `assets/props.webp` and
`assets/chests.webp` (needs Pillow and numpy; run it from the repo root, then `node tests/make-offline-list.js`).
**Make new small props there too**, from the same timber, brass, rope, lantern and cloth pieces, not from canvas
rectangles, CSS shapes or smooth SVG. The kites, the 64 px inventory icons and the prompt icons matched and were kept.

The waiting gestures (reading a letter, checking a brass wheel, sitting with a cup) are frames in `assets/idle.webp`,
built from the walk sheets and the camp sprites by `tools/art/build-idle.py`. Add gestures there rather than drawing
limbs or tools in code.

Replaced in December 2026 (art pack 3, made from the hand-off brief):
- Brine's, Pell's and Wenna's battle frames, redrawn at Rowan's scale (a 351 px canvas, `FRAMESETS` top .236) and
  matching their walk sheets and portraits: Pell young in his straw cap, Wenna in her purple starred headscarf.
- Twelve Act I portraits re-framed like the Prologue's (Brine, the Cantor, Quell, Nessa, Ossin, the innkeeper, Linn,
  Pip, the cutter, Ione, Abel, Dace).
- Captain Harrow (walk sheet, portrait, battle frames) and the Grain Road toll guards in the First Warden's livery:
  crimson tabards and a gold bell, instead of blue with sun and tower crests.
- The toll cutter's battle frames with the closed, barred great helm he wears walking.
- Wren's first chalk mark as pixel art (`assets/mark1.png`, was drawn in code) and her fourth as chalk rather than a
  painted board; the requisition notice and the impound seal with the crimson bell.
- The Reedbank at high water (`assets/riverside-highwater.webp`) and the low-water stepping stones (`assets/stones.png`),
  both drawn in code before.
- The four Saltmere villagers' walk sheets, redrawn slimmer and more detailed in the same 4×4, 112 px layout with the
  feet on row 104: Linn (`child-steps`), the innkeeper (`keeper-steps`), Nessa (`netter-steps`) and Ossin
  (`raker-steps`). Walkers are sized relative to their area (an NPC's size over 18), so children (14)
  stay about three quarters of an adult's height on every screen.

**The First Warden's livery:** everyone who serves Voss wears crimson (`#9b2335`) tabards over grey mail with gold
trim and a round shield with a gold bell; his seals and banners are a crimson bell. Never blue.

Most recently adjusted (December 2026), with the scripts in `tools/art/` so they can be re-run or reversed:
- The Mill Pond horse's battle frames (`assets/frames/horse-0..2.webp`) recoloured to her field sprite: dark brown
  mane and tail instead of magenta, brown leather instead of the crimson festival blanket, brass instead of bright gold
  (`horse-recolor.py <src> <dst>`).
- Pell's walk sheet (`assets/pellSteps.webp`): crisp edges, the shared 2 px warm near-black outline, and a figure 14%
  narrower, feet on the same baseline (`pell-fix.py <src> <dst> .86`).
- The Salt Flats channel: two overlays cut from the art (`assets/saltmere/flats-pan-wet.webp`, deep water while the
  north pan is flooded; `flats-pan-dry.webp`, a salt-crusted bed once drained), replacing a translucent CSS band
  (`flats-overlays.py`, run from the repo root).

Added earlier in December 2026:
- Pell's and Wenna's battle frames, on Brine's 240×170 canvas: `assets/saltmere/pell-0.webp` to `pell-4.webp` and
  `wenna-0.webp` to `wenna-4.webp` (0 stance, 1 wind-up, 2 strike, 3 follow-through, 4 guard).
- Portraits for Linn, the innkeeper, Pip and a garrison cutter: `assets/saltmere/linn-face.webp`, `keeper-face.webp`,
  `pip-face.webp`, `cutter-face.webp`.
- Saltmere foe frames: the shore crab (`crab-1` shell raised, `crab-2` shell cracked), the toll cutter (`cutter-1`
  wind-up, `cutter-2` slash) and Quell (`quell-1` whistle). The original single sprite is frame 0 of each.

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
