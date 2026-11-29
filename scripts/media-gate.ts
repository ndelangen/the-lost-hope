/**
 * Fails when original artwork is in git, when the lock and the image registry disagree, when a
 * locked original is missing from R2, or when an image's resized JPEGs are not listed in
 * `assets/images.derived.json` and in R2 (that is, `media:sync` was not run).
 * CI runs it on every pull request, and `main` requires it.
 */
import { execFileSync } from 'node:child_process'

import { RESPONSIVE_IMAGE_SOURCES } from './image-sources.ts'
import { DERIVED_PATH, derivedDigest, derivedUrl, readDerived } from './media/derived.ts'
import {
  LOCK_PATH,
  eachLimited,
  isOriginalRaster,
  objectUrl,
  readLock,
  registeredPaths,
} from './media/originals.ts'

const tracked = execFileSync('git', ['ls-files', '-z', 'assets/images'], { encoding: 'utf8' })
  .split('\0')
  .filter((path) => path && isOriginalRaster(path))

const lock = await readLock()
const registered = new Set(registeredPaths())
const unlocked = [...registered].filter((path) => !lock[path])
const stale = Object.keys(lock).filter((path) => !registered.has(path))

/* Every locked original must really be in R2, so a lock written without a sync cannot merge. */
const notInR2: string[] = []
await eachLimited(Object.keys(lock), async (path) => {
  const { sha256, bytes } = lock[path]
  const response = await fetch(objectUrl(path, sha256), { method: 'HEAD' }).catch(() => undefined)
  if (!response?.ok || Number(response.headers.get('content-length')) !== bytes) notInR2.push(path)
})

/* Every image pages show must have current resized copies listed, and each listed file in R2. */
const derived = await readDerived()
const notResized = RESPONSIVE_IMAGE_SOURCES.filter(
  (source) =>
    !lock[source.repositoryPath] ||
    derived[source.logicalSource]?.digest !==
      derivedDigest(source, lock[source.repositoryPath].sha256),
).map((source) => source.repositoryPath)
const shown = new Set(RESPONSIVE_IMAGE_SOURCES.map((source) => source.logicalSource))
const unshown = Object.keys(derived).filter((logical) => !shown.has(logical))
const derivedNotInR2: string[] = []
await eachLimited(
  Object.entries(derived).flatMap(([logical, entry]) =>
    entry.candidates.map((candidate) => ({
      logical,
      url: derivedUrl(entry.digest, candidate.width),
      bytes: candidate.bytes,
    })),
  ),
  async ({ logical, url, bytes }) => {
    const response = await fetch(url, { method: 'HEAD' }).catch(() => undefined)
    if (!response?.ok || Number(response.headers.get('content-length')) !== bytes)
      derivedNotInR2.push(`${logical} (${url})`)
  },
  // Small HEAD requests to the CDN: many at once keeps tens of thousands to about a minute.
  64,
)

const problems = [
  ...notResized.map((path) => `  ${path} has no current resized copies in ${DERIVED_PATH}`),
  ...unshown.map((logical) => `  ${logical} is in ${DERIVED_PATH} but no longer registered`),
  ...derivedNotInR2.map((what) => `  ${what} is in ${DERIVED_PATH} but not in R2`),
  ...notInR2.map((path) => `  ${path} is in ${LOCK_PATH} but not in R2`),
  ...tracked.map((path) => `  ${path} is committed to git`),
  ...unlocked.map((path) => `  ${path} is registered but not uploaded`),
  ...stale.map((path) => `  ${path} is in ${LOCK_PATH} but no longer registered`),
]

if (problems.length > 0) {
  console.error(
    `Original artwork is not in step:\n${problems.join('\n')}\nRun \`bun run media:sync --adopt\` on the Mac, then commit ${LOCK_PATH}, ${DERIVED_PATH} and the removals.`,
  )
  process.exit(1)
}
console.log(
  `media:gate: ${registered.size} originals and ${Object.keys(derived).length} resized sets, all in R2, none in git`,
)
