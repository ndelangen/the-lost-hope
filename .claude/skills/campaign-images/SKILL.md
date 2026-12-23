---
name: campaign-images
description: >-
  Generate, add, revise, remove or use campaign artwork (NPC/PC/beast portraits, location
  illustrations, battlemaps, area maps, scene art, items, library creatures, handouts). Covers the
  house style and reference pictures for each kind of art, where originals go, registering them,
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

Each kind of art has a house style in `src/data/dm/art-styles.ts`: a guide and about five
reference pictures the DM chose (`/dm/tools/art-styles` shows them). Before generating, run
`bun run art:style <style>` (no argument lists the styles). It prints the guide and the reference
files: give those files to the image generator as visual references and follow the guide. Then
compare the result side by side with the references and regenerate a poor match.

When a vessel appears, even in the background or under the viewpoint character’s feet, include
its slug. For example, run `bun run art:style illustration --vehicle little-purple --fetch`.
Use the same flags for `vehicle`, `battlemap` and `locationIllustration`. Check the event against
the date of the refit in the brief. For an earlier scene, look up the vessel at that point in
the campaign. For a later scene, give the generator the closest model view for proportions
and the style pictures for the finish. For a new viewpoint, open the GLB in Blender and render
from the desired camera position. Each unit is one metre. Check the gun count, hatches, stairs and crew scale.
For deck maps, align both plans at the same scale and check that connecting stairs coincide.

Claude cannot paint images itself. Generate through Codex's built-in image generation, as the DM
screen's portrait tool does (`runCodex` in `scripts/dm-authoring.ts`): run `codex exec` in a
scratch folder that holds copies of the reference files, and install what it saves.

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
