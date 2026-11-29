/**
 * Writes the responsive-image manifests pages read. A registered image whose resized JPEGs are
 * listed in `assets/images.derived.json` points at R2 and needs no local work at all. One that is
 * not synced yet (new art from a cloud session, or an edit not run through `media:sync`) is encoded
 * here into `public/assets/generated-images` so dev still shows it; `media:gate` fails until the
 * Mac syncs it. A synced original edited in this checkout is shown from the edited file the same way. Also renders the opaque app icons, which stay in git.
 */
import { existsSync } from 'node:fs'
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

import pngToIco from 'png-to-ico'
import sharp from 'sharp'

import {
  APP_ICON_BACKGROUND,
  RESPONSIVE_IMAGE_ENCODING,
  RESPONSIVE_IMAGE_SOURCES,
} from './image-sources'
import {
  type DerivedEntry,
  derivedDigest,
  derivedUrl,
  encodeDerivatives,
  entryFor,
  readDerived,
} from './media/derived.ts'
import { LOCK_PATH, locallyEdited, pullOriginals, readLock, sha256 } from './media/originals.ts'

const ROOT = process.cwd()
const LOCAL_DIRECTORY = join(ROOT, 'public/assets/generated-images')
const LOCAL_PREFIX = '/assets/generated-images'
const GENERATED_MODULE = join(ROOT, 'src/generated/responsive-images.ts')
const LIBRARY_MODULE = join(ROOT, 'src/generated/library-responsive-images.ts')

type ImageSource = (typeof RESPONSIVE_IMAGE_SOURCES)[number]

type GeneratedImage = {
  width: number
  height: number
  quality: number
  progressive: true
  chromaSubsampling: '4:2:0'
  candidates: { src: string; width: number; height: number; bytes: number }[]
}

const manifestEntry = (entry: DerivedEntry, src: (width: number) => string): GeneratedImage => ({
  width: entry.width,
  height: entry.height,
  ...RESPONSIVE_IMAGE_ENCODING,
  candidates: entry.candidates.map((candidate) => ({ src: src(candidate.width), ...candidate })),
})

const localFile = (digest: string, width: number) => `${digest}.w${width}.jpg`

/** Encodes an image R2 does not have yet, reusing the files of an earlier run for the same bytes. */
async function encodeLocally(source: ImageSource, kept: Set<string>): Promise<GeneratedImage> {
  const bytes = await readFile(join(ROOT, source.repositoryPath))
  const digest = derivedDigest(source, sha256(bytes))
  const index = join(LOCAL_DIRECTORY, `${digest}.json`)
  let entry: DerivedEntry
  if (existsSync(index)) {
    entry = JSON.parse(await readFile(index, 'utf8')) as DerivedEntry
  } else {
    const set = await encodeDerivatives(source, bytes)
    await Promise.all(
      set.files.map((file) =>
        writeFile(join(LOCAL_DIRECTORY, localFile(digest, file.width)), file.data),
      ),
    )
    entry = entryFor(digest, set)
    await writeFile(index, JSON.stringify(entry))
  }
  kept.add(`${digest}.json`)
  for (const candidate of entry.candidates) kept.add(localFile(digest, candidate.width))
  return manifestEntry(entry, (width) => `${LOCAL_PREFIX}/${localFile(digest, width)}`)
}

async function generateContentImages(): Promise<Record<string, GeneratedImage>> {
  const [lock, derived] = await Promise.all([readLock(), readDerived()])
  // An original revised here and not uploaded yet is shown from the file, so it can be previewed.
  const edited = await locallyEdited(
    RESPONSIVE_IMAGE_SOURCES.map((source) => source.repositoryPath),
  )
  const generated: Record<string, GeneratedImage> = {}
  const unsynced: ImageSource[] = []
  for (const source of RESPONSIVE_IMAGE_SOURCES) {
    const original = lock[source.repositoryPath]
    const entry = derived[source.logicalSource]
    if (
      original &&
      !edited.has(source.repositoryPath) &&
      entry?.digest === derivedDigest(source, original.sha256)
    ) {
      generated[source.logicalSource] = manifestEntry(entry, (width) =>
        derivedUrl(entry.digest, width),
      )
    } else unsynced.push(source)
  }

  // Only unsynced art needs its original on disk; a locked one is fetched from R2 if missing.
  const kept = new Set<string>()
  if (unsynced.length > 0) {
    await mkdir(LOCAL_DIRECTORY, { recursive: true })
    const locked = unsynced
      .map((source) => source.repositoryPath)
      .filter((path) => lock[path] && !edited.has(path))
    if (locked.length > 0) await pullOriginals(locked)
    const missing = unsynced.filter((source) => !existsSync(join(ROOT, source.repositoryPath)))
    if (missing.length > 0) {
      throw new Error(
        `These registered images have no resized copies in R2 and no original on disk:\n${missing.map((source) => `  ${source.repositoryPath}`).join('\n')}`,
      )
    }
    for (const source of unsynced) {
      // oxlint-disable-next-line no-await-in-loop -- a handful of unsynced images at a time
      generated[source.logicalSource] = await encodeLocally(source, kept)
    }
    console.warn(
      `${unsynced.length} images are not synced to R2 and were resized locally; run \`bun run media:sync\` on the Mac:\n${unsynced.map((source) => `  ${source.repositoryPath}`).join('\n')}`,
    )
  }
  if (existsSync(LOCAL_DIRECTORY)) {
    for (const file of await readdir(LOCAL_DIRECTORY)) {
      // oxlint-disable-next-line no-await-in-loop -- removing leftovers, usually none
      if (!kept.has(file)) await rm(join(LOCAL_DIRECTORY, file), { force: true })
    }
  }
  return generated
}

async function generateOpaqueAppIcons(): Promise<void> {
  const source = await readFile(join(ROOT, 'assets/images/app/logo512.png'))
  const icon = (size: number) =>
    sharp(source)
      .resize(size, size)
      .flatten({ background: APP_ICON_BACKGROUND })
      .png({ compressionLevel: 9 })
      .toBuffer()
  const [logo192, logo512, faviconPng] = await Promise.all([icon(192), icon(512), icon(256)])
  await Promise.all([
    writeFile(join(ROOT, 'public/logo192.png'), logo192),
    writeFile(join(ROOT, 'public/logo512.png'), logo512),
    writeFile(join(ROOT, 'public/favicon.ico'), await pngToIco(faviconPng)),
  ])
}

async function generate(): Promise<void> {
  const startedAt = performance.now()
  const generated = await generateContentImages()
  await generateOpaqueAppIcons()
  await mkdir(dirname(GENERATED_MODULE), { recursive: true })
  const campaign: Record<string, GeneratedImage> = {}
  const library: Record<string, GeneratedImage> = {}
  for (const [path, image] of Object.entries(generated)) {
    const target = path.startsWith('/assets/library/') ? library : campaign
    target[path] = image
  }
  const header = '// Generated by scripts/generate-responsive-images.ts. Do not edit.\n'
  await Promise.all([
    writeFile(
      GENERATED_MODULE,
      header +
        `export const GENERATED_RESPONSIVE_IMAGES = ${JSON.stringify(campaign, null, 2)} as const\n`,
    ),
    writeFile(
      LIBRARY_MODULE,
      header +
        `export const GENERATED_LIBRARY_RESPONSIVE_IMAGES = ${JSON.stringify(library, null, 2)} as const\n`,
    ),
  ])
  console.log(
    `Responsive images for ${Object.keys(generated).length} sources (from ${LOCK_PATH} and the resized list) in ${Math.round(performance.now() - startedAt)} ms`,
  )
}

await generate()
