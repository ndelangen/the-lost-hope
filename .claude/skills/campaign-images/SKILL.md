---
name: campaign-images
description: >-
  Generate, add, revise, remove or use campaign artwork (NPC/PC/beast portraits, location
  illustrations, battlemaps, area maps, scene art, items, library creatures, handouts). Covers the
  house style, portraits, 3D models for staging scenes, where originals go, registering them,
  uploading them to R2 with media:sync, pointing campaign data at them, and fixing image sync
  errors. Use whenever a task generates art, creates or changes a raster under assets/images/, or
  makes a record show an image.
---

# Campaign images

Original artwork and its resized JPEGs are stored in Cloudflare R2 (bucket
`thelosthope-media-src`, served at `https://lost-hope-media.dune.zone`), not git. Git keeps
`assets/images.lock.json`, which records each registered original by SHA-256, and
`assets/images.derived.json`, which lists each image's resized JPEGs that pages load from R2. Files still sit at
their usual paths under `assets/images/` on disk, so code and data refer to them exactly as before.

Three places hold an image's facts, each owning a different one:

- `scripts/image-sources.ts` owns the image: `id`, `role` (`avatar`, `map` or `illustration`),
  `logicalSource` (the `/assets/...` path data uses) and `repositoryPath` (the file on disk).
- The campaign record owns the use: for example `avatar: '/assets/npcs/<slug>.webp'`,
  `illustration: '/assets/locations/<slug>.webp'` or a location's `map.url`. Use the
  `logicalSource` string exactly.
- `assets/images.lock.json` and `assets/images.derived.json` are derived by `media:sync`. Never
  edit them by hand.

## Match the house style

Run `bun run art:style <style> --fetch` before generating. Omit the style to list the choices.
The guide and examples come from `src/data/dm/art-styles.ts` and appear at
`/dm/tools/art-styles`. Inspect the pictures and attach them as style references. Borrow the
brushwork and light. Keep the people, props and action specific to this picture.

## Stage a scene or a returning character

Start with `overview` on the campaign server. Read the event, cast, location and vessel with
`get` and `includeDm: false` for player art. Check the moment within the day, including disguises,
equipment changes and refits. Keep DM notes out of the prompt. A test pose, a modelling estimate
or a detail from an older painting cannot establish a campaign fact.

List only the visible cast in shot order. This example sets up the four heroes at the helm.

```sh
bun run art:style illustration --cast pc:devan,pc:auren,pc:swift_starblade,pc:cassian_veyl --vehicle little-purple --fetch
```

Use the record keys (`pc:`, `npc:` or `beast:`). For past scenes add `--portrait-day N` to select
dated PC portraits. Check undated alternatives against the event. The flag only selects portraits.
`--fetch` retrieves registered originals, including portraits and vessel models. The command can
also find unrevealed subjects by key or slug. Keep anything marked DM only out of player art.

The command looks for local rigs in `~/Documents/Codex/The Lost Hope - Heroes/Scale.json`.
Set `LOST_HOPE_HEROES` to the unpacked folder elsewhere. Use the current individual rigs in
metres. The pack's `Guide.md` covers the poses, and `Aboard Little Purple.blend` has the crew
at the wheel. Work on a copy. Hide gear the character lacks at this point in the story.
If a rig is missing, use an approved view that fits the shot. Without either, describe that
character's position and gesture. Use the portrait and compare standing height with a known
dimension such as a door or rail. Mention missing references and how you checked the result.

1. When models are available, pose them together at one scale. Render the intended camera
   angle in Blender or reuse a view that already fits. Check the silhouettes in plain
   clay, especially head profiles and shoulders. Give each character a distinct action. Check
   feet on the deck, grips on props and clear sightlines past the wheel or other obstructions.
2. Inspect and attach any available render, each portrait in shot order, relevant setting or prop
   detail, then the house style examples. Name each attachment's job in the prompt. The render
   sets the camera, poses, spacing and scale. The portraits set faces, hair and distinctive
   clothing. Name who holds each prop and in which hand. Send rendered images to the generator.
   A path to a rig or a description alone cannot show the pose. If the attachment limit is tight,
   combine the portraits on one sheet in shot order and keep the staging render separate.
3. Compare the result at full size with the supplied references, one character at a time.
   Count the cast and check each face, build and outfit. Trace each arm through the shoulder,
   elbow and wrist. Check visible fingers, thumb placement, contact with props, and gaps between
   cloth and armour. Look for swapped gear, stretched joints and limbs passing through objects.
   Fix a local defect with a focused edit, then recheck the whole frame for changes elsewhere.
   For a scale or camera error, correct the staging before repainting.

Keep the prompt, ordered reference list and any staging render under `output/`. Leave test shots there
until the DM approves them for use.

## Check a vessel

Pass `--vehicle <slug>` once per distinct vessel record, including distant ships and the deck
under the viewpoint character’s feet. For example, to stage a private comparison, run

```sh
bun run art:style illustration --vehicle little-purple --vehicle caves-of-steel-subship --fetch
```

Use the same flags for `vehicle`, `battlemap` and `locationIllustration`. Check each refit against
the event order. For an earlier scene, find a view of the ship as it was then. In JSON, `vehicles`
follows the command order and `hullComparisons` compares lengths with the shortest known hull.
Use estimated dimensions for staging only.

1. Import all available GLBs into one Blender scene with Draco support and one metre per unit.
   When several ships share a record, duplicate its model for each ship. Measure the bare hull
   against the brief. Exclude fittings, blisters and diving planes from the beam. Set the waterline
   and leave a visible gap under a hovering keel. Place each crew on the right deck. Check boots,
   rail height, gun count, hatches and stairs. For deck maps, align the stairs and hatches on
   overhead views at the same scale.
2. Render the intended camera and attach that view as the guide to scale and perspective.
   Keep distant figures small. Use a separate close shot if faces need to read clearly.
3. Compare the painting with the render. Perspective changes the visible lengths of the hulls,
   so compare their endpoints in the frame. Check crew height against nearby rails. If only
   the crew drifted, edit those figures and preserve the hulls. If the camera or scale is wrong,
   correct the 3D scene and render again.

## Generate the picture

Use Codex's built-in image generation. When working through Claude, run `codex exec` in a
scratch folder with copies of the selected reference images. Include their roles in the prompt.
Review the result before installing it.

To change a style, edit its record: references are refs to the record that owns the picture
(`refs.npcs.borris`, a location, an event or scene, or a library slug), never file paths.

## Add an image

1. Make or receive the art in the house style (above). Keep drafts, prompts and uncropped backups
   in `output/` (ignored).
2. Shape it for its role, following AGENTS.md "Map artwork":
   - avatar: square, cropped so the face reads in a circular thumbnail; never stretch.
   - map: 3:2 landscape, new art at 1536 by 1024; store real dimensions in the location's `map`.
   - illustration: whatever the scene needs.
3. Save it at `assets/images/content/<kind>/<slug>.webp` (kinds: `npcs`, `pcs`, `beasts`, `vehicles`,
   `locations`, `scenes`, `items`) or `assets/images/maps/<slug>.png`. Maps stay lossless PNG;
   every other original is WebP at quality 85 (`ART_WEBP_QUALITY` in
   `scripts/image-sources.ts`), for example
   `bun -e "await (await import('sharp')).default('in.png').webp({ quality: 85, effort: 6 }).toFile('out.webp')"`.
4. Register it in `scripts/image-sources.ts` with `id`, `role`, `logicalSource` and
   `repositoryPath`. Only registered files are uploaded.
5. Point the campaign record at its `logicalSource` (see `src/data/AGENTS.md` for the record).
6. Upload it:
   - On the Mac: `bun run media:sync`. It uploads the original, resizes it, uploads the resized
     copies and rewrites both lists. It uses the bucket-scoped R2 key in the Keychain (service
     `thelosthope-r2`, accounts `access-key-id` and `secret-access-key`).
   - In a cloud session (no R2 key): `git add -f <the file>` and say in the PR that it needs
     `bun run media:sync --adopt` on the Mac before merge. The `media:gate` check stays red
     until then.
7. `bun run generate:images` (or `bun run dev`) updates the image manifests. Art that is not
   synced yet is resized locally into `public/assets/generated-images/` so dev shows it.
8. Commit `scripts/image-sources.ts`, the data change, `assets/images.lock.json` and
   `assets/images.derived.json`. Do not commit the raster (git ignores it) or anything under
   `public/assets/generated-images/`.

The DM screen's NPC portrait tool does steps 3 to 7 itself.

## Revise an image

Replace the file at the same path, then `bun run media:sync` and commit both lists. The old version
stays in R2, so reverting the lock commit brings it back.

## Remove an image

Remove its entry from `scripts/image-sources.ts` and every record that uses its `logicalSource`,
delete the file, then `bun run media:sync` (it drops both entries). R2 keeps the objects.

## Getting a checkout's images

Nothing to do: pages load synced images from R2, so `dev`, `test`, `build` and `verify` need no
originals. `media:sync` (and resizing unsynced art) fetches originals into one store shared by
every clone and worktree on the Mac, `~/.cache/the-lost-hope/media-originals`.

## Errors

- "no resized copies in R2 and no original on disk": the registry names art that was never
  uploaded. Find the file (often on another branch or in `output/`) and add it, or remove the
  registration.
- "could not fetch": offline, or the object is missing. Reconnect and retry.
- `media:gate` "committed to git": run `bun run media:sync --adopt` on the Mac and commit.
- `media:gate` "not in R2" or "no current resized copies": a list was committed without
  uploading, or the art was never synced. Run `bun run media:sync` on the Mac.
- "No R2 upload key": `media:sync` runs only where the Keychain (or R2_ACCESS_KEY_ID and
  R2_SECRET_ACCESS_KEY) holds the bucket's key, which is the Mac.
- A conflict in `assets/images.lock.json` after a merge: run `bun run media:sync`. It keeps both
  sides and stops only if the same path has two different images.
