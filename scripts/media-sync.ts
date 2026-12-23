/**
 * Keeps this checkout, the shared store and R2 in step with `assets/images.lock.json`.
 *
 *   bun run media:sync           fetch missing art, upload new or edited art, rewrite the lock
 *   bun run media:sync --adopt   also take art that a branch committed into git out of git
 *
 * It also makes the resized JPEGs pages show from each new or edited original, uploads them, and
 * rewrites `assets/images.derived.json`. Uploads go to R2's S3 API with the bucket-scoped key in the
 * Mac's Keychain. Each list is written only after its uploads are confirmed, so neither names a
 * file R2 lacks. Only originals registered in `scripts/image-sources.ts` are uploaded; drafts
 * elsewhere are left alone.
 */
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { type S3Client, file } from 'bun'
import sharp from 'sharp'

import { ORIGINAL_IMAGE_SOURCES, RESPONSIVE_IMAGE_SOURCES } from './image-sources.ts'
import {
  type DerivedLock,
  DERIVED_PATH,
  derivedDigest,
  derivedKey,
  encodeDerivatives,
  entryFor,
  r2Client,
  readDerived,
  resolveConflictedDerived,
  withRetries,
  writeDerived,
} from './media/derived.ts'
import {
  type Lock,
  LOCK_PATH,
  ROOT,
  contentType,
  eachLimited,
  hashFile,
  isModel,
  isOriginalMedia,
  objectKey,
  objectUrl,
  pullOriginals,
  readLock,
  recordSynced,
  registeredPaths,
  resolveConflictedLock,
  storeFile,
  writeLock,
} from './media/originals.ts'

const adopt = process.argv.includes('--adopt')

if (await resolveConflictedLock()) console.log(`Merged both sides of the conflicted ${LOCK_PATH}`)
if (await resolveConflictedDerived())
  console.log(`Merged both sides of the conflicted ${DERIVED_PATH}`)

const pulled = await pullOriginals()
if (pulled.restored.length > 0) console.log(`Fetched ${pulled.restored.length} originals`)
if (pulled.failed.length > 0) {
  console.error(`Could not fetch:\n${pulled.failed.map((line) => `  ${line}`).join('\n')}`)
  process.exit(1)
}

const previous = await readLock()
const missing = registeredPaths().filter((path) => !existsSync(join(ROOT, path)))
if (missing.length > 0) {
  console.error(
    `These registered originals have no file and no upload yet:\n${missing.map((path) => `  ${path}`).join('\n')}`,
  )
  process.exit(1)
}

const lock: Lock = {}
await eachLimited(registeredPaths(), async (path) => {
  lock[path] = await hashFile(path)
})
const pending = registeredPaths().filter((path) => previous[path]?.sha256 !== lock[path].sha256)

/* Refuse art the generator would refuse, before it reaches R2 or the lock. */
const avatars = new Set(
  ORIGINAL_IMAGE_SOURCES.filter((source) => source.role === 'avatar').map(
    (source) => source.repositoryPath,
  ),
)
const invalid: string[] = []
for (const path of pending) {
  if (isModel(path)) {
    // oxlint-disable-next-line no-await-in-loop -- check each model before uploading originals
    const header = Buffer.from(await file(join(ROOT, path)).slice(0, 12).arrayBuffer())
    if (
      header.length !== 12 ||
      header.toString('utf8', 0, 4) !== 'glTF' ||
      header.readUInt32LE(4) !== 2 ||
      header.readUInt32LE(8) !== lock[path].bytes
    ) {
      invalid.push(`  ${path} has an invalid GLB 2.0 header`)
    }
    continue
  }
  // oxlint-disable-next-line no-await-in-loop -- a handful of new files per run
  const metadata = await sharp(join(ROOT, path))
    .metadata()
    .catch(() => undefined)
  if (!metadata?.width || !metadata.height) invalid.push(`  ${path} is not a readable image`)
  else if (avatars.has(path) && metadata.width !== metadata.height)
    invalid.push(`  ${path} is an avatar but ${metadata.width}x${metadata.height}, not square`)
}
if (invalid.length > 0) {
  console.error(`Nothing was uploaded and the lock is unchanged:\n${invalid.join('\n')}`)
  process.exit(1)
}

async function present(path: string, hash: string, bytes: number): Promise<boolean> {
  const response = await fetch(objectUrl(path, hash), { method: 'HEAD' })
  return response.ok && Number(response.headers.get('content-length')) === bytes
}

/* Created lazily: a run with nothing to upload needs no key. */
let client: S3Client | undefined
const r2 = (): S3Client => (client ??= r2Client())

const failed: string[] = []
let uploaded = 0
await eachLimited(pending, async (path) => {
  const { sha256: hash, bytes } = lock[path]
  try {
    const stored = await storeFile(path, hash)
    if (!(await present(path, hash, bytes))) {
      await withRetries(() =>
        r2().write(objectKey(path, hash), file(stored), { type: contentType(path) }),
      )
      // Checked against the bucket itself: the CDN in front of it may still remember a miss.
      if ((await r2().size(objectKey(path, hash))) !== bytes)
        throw new Error('not in R2 after upload')
      uploaded++
    }
  } catch (error) {
    failed.push(`  ${path}: ${(error as Error).message}`)
  }
})

if (failed.length > 0) {
  console.error(`Upload failed, so ${LOCK_PATH} is unchanged:\n${failed.join('\n')}`)
  process.exit(1)
}

await writeLock(lock)
await recordSynced(Object.fromEntries(pending.map((path) => [path, lock[path]])))

/*
 * Resized JPEGs: every registered image whose original changed, or that has none yet, gets its
 * candidates encoded, uploaded and listed. Unchanged originals keep their entry as it is.
 */
const derived = await readDerived()
const nextDerived: DerivedLock = {}
const toEncode = RESPONSIVE_IMAGE_SOURCES.filter((source) => {
  const digest = derivedDigest(source, lock[source.repositoryPath].sha256)
  const known = derived[source.logicalSource]
  if (known?.digest !== digest) return true
  nextDerived[source.logicalSource] = known
  return false
})
const derivedFailed: string[] = []
let encoded = 0
await eachLimited(toEncode, async (source) => {
  const digest = derivedDigest(source, lock[source.repositoryPath].sha256)
  try {
    // Encode the stored copy, which matches the locked hash, never the editable file: a file
    // replaced during the sync must not land under the old image's permanent URL.
    const { sha256: hash } = lock[source.repositoryPath]
    const set = await encodeDerivatives(
      source,
      await readFile(await storeFile(source.repositoryPath, hash)),
    )
    await Promise.all(
      set.files.map((file) =>
        withRetries(() =>
          r2().write(derivedKey(digest, file.width), file.data, { type: 'image/jpeg' }),
        ),
      ),
    )
    nextDerived[source.logicalSource] = entryFor(digest, set)
    encoded++
    if (encoded % 250 === 0) console.log(`  resized ${encoded} of ${toEncode.length}`)
  } catch (error) {
    derivedFailed.push(`  ${source.repositoryPath}: ${(error as Error).message}`)
  }
})
// Keep what did upload, so a rerun only redoes the failures.
await writeDerived(nextDerived)
if (derivedFailed.length > 0) {
  console.error(`Resizing or uploading failed; run media:sync again:\n${derivedFailed.join('\n')}`)
  process.exit(1)
}

if (adopt) {
  const tracked = execFileSync('git', ['ls-files', '-z', 'assets/images', 'assets/models'], {
    cwd: ROOT,
    encoding: 'utf8',
  })
    .split('\0')
    .filter((path) => path && isOriginalMedia(path))
  const untracked = tracked.filter((path) => lock[path])
  if (untracked.length > 0) {
    execFileSync('git', ['rm', '--cached', '--quiet', '--', ...untracked], { cwd: ROOT })
    console.log(`Took ${untracked.length} uploaded originals out of git (the files stay on disk)`)
  }
  const unregistered = tracked.filter((path) => !lock[path])
  if (unregistered.length > 0) {
    console.warn(
      `These originals are in git but not registered in scripts/image-sources.ts, so they were left alone:\n${unregistered.map((path) => `  ${path}`).join('\n')}`,
    )
  }
}

console.log(
  `media:sync: ${Object.keys(lock).length} originals locked, ${pending.length} new or changed, ${uploaded} uploaded; ${encoded} resized into ${DERIVED_PATH}`,
)
