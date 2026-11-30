---
name: region-maps
description: >-
  Make or revise the map art of a continent or realm (a region inside the World map), so it matches
  the approved world map, at realistic scale, without AI artifacts. Covers the rules the DM set, the
  step-by-step process with scripts, the self-checks to run before showing a map, and how to
  register it. Use whenever a region, realm, continent or sea needs map art, or its map is revised.
---

# Region maps

The World map (`assets/images/maps/world.png`, 3072×2048) is approved and is the **master**. Every
region map is a zoomed piece of it, painted sharper. Region maps never invent their own geography.

## Rules the DM set (do not relitigate)

- **Geography comes from the world map.** Coasts, islands, mountains, rivers, lakes and biome areas
  stay exactly where the world map has them. A fresh terrain-generator run for a region drifts
  (coast details, ridge position) and was rejected.
- **Realistic scale.** A region map covers hundreds of kilometres. Forests are a fine canopy, never
  big individual trees. Nothing is enlarged.
- **Terrain detail only.** Add finer coasts, small streams joining the rivers (always downhill),
  hills, valleys, relief, forest edges, and the region's own terrain (crater fields on the Old
  Battlefield). **Nothing man-made is painted**: no towns, harbours, ships, wreckage, roads or paths.
  Cities and every other site are **pins** from the campaign data, even on region maps. A painted
  sprawling city looked absurdly large and was rejected.
- **No AI artifacts**: smears, melted shapes, repeated stamps, broken or doubled lines, seams,
  rivers ending in nothing.
- Work **one region at a time** and show it for judgement before registering.

## Inputs this skill keeps

- `data/realm-labels.png`: 768×512, each pixel is a region index (the locked borders).
- `data/regions.json`: the index → name/slug list, and for every region the crop `box`
  `[x0, y0, x1, y1]` as fractions of the world map. The box is the exact crop the region's map
  shows, so pins placed on it line up with the world map.
- `prompts/repaint.txt`, `prompts/tiles.txt`, `prompts/cleanup.txt`: the Codex prompts.
- `scripts/maptools.py` (crop, tiles, stitch, overlay) and `scripts/refine-tiles.sh`.

Python: make a scratch venv with `numpy scipy pillow` (`python3 -m venv <scratch>/venv &&
<scratch>/venv/bin/pip install numpy scipy pillow`) and run `maptools.py` with it. Work in the
scratchpad; keep finished images and prompts in `output/world-map/` (ignored by git).

Codex: `gpt-6.2-sol` at medium effort (see the `codex-model` memory); `refine-tiles.sh` already
passes the flags and closes stdin (without `< /dev/null` codex hangs waiting for input).

## Process

Let `R=.claude/skills/region-maps`, `PY=<scratch>/venv/bin/python`, `WD=<scratch>/<slug>`.

1. **Crop.** `$PY $R/scripts/maptools.py crop <slug> $WD/paint` writes `base.png` (the world crop at
   1536×1024) and `guide.png` (the region's border in magenta).
2. **Repaint (terrain detail).** Copy `prompts/repaint.txt` to `$WD/paint/prompt.txt`, replace
   `{REGION_NOTE}` with one line about the region's own terrain inside the magenta outline (or
   delete the line), then run Codex in `$WD/paint` with that prompt. It saves `map.png`.
3. **Detail pass, 6 large tiles.** `$PY $R/scripts/maptools.py tiles <slug> $WD/paint/map.png
   $WD/t6 3 2 1024 128`, then `$R/scripts/refine-tiles.sh $WD/t6 $R/prompts/tiles.txt 3`, then
   `$PY $R/scripts/maptools.py stitch $WD/t6 $WD/t6.png`. Large tiles keep the painter near the
   final scale; small tiles make trees and buildings balloon.
4. **Artifact clean-up, shifted grid.** `$PY $R/scripts/maptools.py tiles <slug> $WD/t6.png $WD/t12
   4 3 768 128 --shift`, `$R/scripts/refine-tiles.sh $WD/t12 $R/prompts/cleanup.txt 4`, `stitch
   $WD/t12 $WD/final.png`. The shifted grid puts the first pass's seams inside the new tiles.
5. **Self-check** (below). Fix and repeat a step rather than showing a map that fails.
6. **Show for judgement**: post the map, `<slug>-on-world.png`, `<slug>-vs-world.png` and, when a
   pass changed little, before/after crops of a few areas. Ask one question: approved or changes.
7. **Register** once approved: copy to `assets/images/maps/<slug>.png` (and a copy into
   `output/world-map/locked/`), set the location's `map` to `{ url: '/assets/maps/<slug>.jpg',
   width: 3072, height: 2048 }`, rescale its children's `at` if the map size changed
   (`at × new/old`), run `bun run media:sync` and `bun run generate:images`, run the tests, and
   commit only your own hunks (see the `shared-checkout-commits` memory: other threads edit the same
   checkout; stage derived files with `git apply --cached`).

## Self-check before showing

- `$PY $R/scripts/maptools.py overlay <slug> $WD/final.png <outdir>` prints the land/water agreement
  with the world map. **Aim for ≥ 97%.** Look at the blend strip: double coastlines (ghosting) mean
  the geography moved.
- Look at the full map and at 3 or 4 crops at 100%: any painted settlement, road, wreck or building?
  Any tree or object larger than a few pixels? Any smear, melted patch, stamp pattern, seam, colour
  band, or river that stops or runs into the sea wrongly? Fix those spots before showing.
- Check the region's own terrain feature is present and inside its border (the magenta outline in
  `guide.png`).
- Pins: open `http://localhost:3000/dm/locations/<slug>` and check every pin sits on sensible
  terrain (a port on the coast, not in the sea). The DM can drag pins with **Move places**.

## Pitfalls seen

- Asking the painter to add features (wrecks, cities) produced giant decals; keep it to terrain.
- A region-only terrain-generator run drifted from the world map (94% agreement, ghosted coasts).
- Laying rivers on top of a painting looks pasted on; let the painter paint rivers in, from a guide.
- `media:sync` and image registration: see the `campaign-images` skill.

## Settlement maps are different

This skill is for continents, realms and seas. A settlement's own map follows its `size`
(`village`, `town` or `city` on the location record) and the `areaMap` style
(`bun run art:style areaMap`): a village draws every building, a town draws houses as a dense
texture with streets, walls and landmarks (Shadowpeak is the approved ground-town reference), and a
city is a district overview whose districts open town-style maps. Paint a settlement from the
record's places and played events, show drafts early, and fix AI tells before showing.
