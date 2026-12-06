# Art style guide

Use this for every new or repainted sprite, so new art sits beside the existing art without standing out.
The reference sprites are **Rowan (`assets/blade.webp`) and Mara (`assets/hammer.webp`)** in battle, and their
portraits (`rowanFace`, `maraFace`).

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
- **Size:** battle sprites about 160 px tall at source. Transparent background, no ground shadow (the game adds its own).
- **Props on the ground** (ruts, thorns, harness): the same outline and banding rules, and no hard horizontal or
  vertical edges, which read as screen tearing.

## What doesn't match yet, in priority order
1. **Ilyan's battle sprite** (`assets/wind.webp`): built by hand from his portrait (`tools/paint_ilyan_battle.py`).
   The coat is too flat and geometric next to Rowan and Mara.
2. **Cart-road ruts, thorns and harness** (`assets/ruts.webp`, `thorns.webp`, `harness.webp`): drawn by scripts in `tools/`.
   They are simpler than the painted backgrounds around them.
3. **Riverside Steps background**: plain next to the other areas.

## Ready prompts (for an image model, with Rowan's and Mara's battle sprites attached as style references)
- **Ilyan, battle:** "16-bit JRPG pixel-art battle sprite, same style, outline and shading as the reference
  characters. A slim young wind mage with long teal hair, a long teal coat with gold trim and gold clasps,
  brown boots, three-quarter view facing right, right hand raised casting a small swirl of wind. Transparent
  background, about 160 px tall, light from the upper left, 3–4 flat shading bands."
- **Ruts:** "Top-down-ish pixel-art strip of two muddy cart-wheel ruts in a dirt road, warm browns, rough
  irregular edges, small stones, no straight edges, transparent background, matching the reference scene."
- **Thorns:** "Pixel-art clump of bramble stems with leaves and red rose hips wound round a wagon wheel rim,
  dark outline, 3–4 shading bands, transparent background."

Higgsfield's cheapest image model costs 0.75 credits per image; the account has 0.25 and is on the free plan.
Generate the three images in one session so they come out consistent, and check them in battle before keeping them.
