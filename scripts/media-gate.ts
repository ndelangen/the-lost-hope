/**
 * Fails when original artwork is in git, when the lock and the image registry disagree, when a
 * locked original is missing from R2, or when an image's resized JPEGs are not listed in
 * `assets/images.derived.json` and in R2 (that is, `media:sync` was not run).
 * CI runs it on every pull request, and `main` requires it.
 *
 * With `MEDIA_GATE_BASE` set to a git revision, only lock and resized-set entries that are new or
 * changed since that revision are checked against R2: unchanged entries were checked when they
 * changed. Without it every entry is checked, as CI's weekly scheduled run does.
 */
import { execFileSync } from 'node:child_process'

import { RESPONSIVE_IMAGE_SOURCES } from './image-sources.ts'
import { DERIVED_PATH, derivedDigest, derivedUrl, readDerived } from './media/derived.ts'
import {
  LOCK_PATH,
  eachLimited,
  isOriginalMedia,
  objectUrl,
  readLock,
  registeredPaths,
} from './media/originals.ts'

const tracked = execFileSync('git', ['ls-files', '-z', 'assets/images', 'assets/models'], {
  encoding: 'utf8',
})
  .split('\0')
  .filter((path) => path && isOriginalMedia(path))

const base = process.env.MEDIA_GATE_BASE?.trim() || undefined

/** The list as committed at `base`, or undefined when it cannot be read there. */
function atBase<T>(path: string): Record<string, T> | undefined {
  if (!base) return undefined
  try {
    return JSON.parse(
      execFileSync('git', ['show', `${base}:${path}`], {
        encoding: 'utf8',
        maxBuffer: 256 * 1024 * 1024,
        stdio: ['ignore', 'pipe', 'ignore'],
      }),
    ) as Record<string, T>
  } catch {
    return undefined
  }
}

/** Keys whose entry differs from `before`; every key when there is no `before`. */
function changedSince<T>(now: Record<string, T>, before: Record<string, T> | undefined): string[] {
  return Object.keys(now).filter(
    (key) => !before || JSON.stringify(before[key]) !== JSON.stringify(now[key]),
  )
}

const lock = await readLock()
const lockAtBase = atBase<(typeof lock)[string]>(LOCK_PATH)
const registered = new Set(registeredPaths())
const unlocked = [...registered].filter((path) => !lock[path])
const stale = Object.keys(lock).filter((path) => !registered.has(path))

/* Every locked original must really be in R2, so a lock written without a sync cannot merge. */
const lockToCheck = changedSince(lock, lockAtBase)
const notInR2: string[] = []
await eachLimited(
  lockToCheck,
  async (path) => {
    const { sha256, bytes } = lock[path]
    const response = await fetch(objectUrl(path, sha256), { method: 'HEAD' }).catch(() => undefined)
    if (!response?.ok || Number(response.headers.get('content-length')) !== bytes)
      notInR2.push(path)
  },
  64,
)

/* Every image pages show must have current resized copies listed, and each listed file in R2. */
const derived = await readDerived()
const derivedAtBase = atBase<(typeof derived)[string]>(DERIVED_PATH)
const derivedToCheck = changedSince(derived, derivedAtBase)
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
  derivedToCheck.flatMap((logical) =>
    derived[logical].candidates.map((candidate) => ({
      logical,
      url: derivedUrl(derived[logical].digest, candidate.width),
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
const scope =
  lockAtBase || derivedAtBase
    ? `checked ${lockToCheck.length} originals and ${derivedToCheck.length} resized sets changed since ${base}`
    : 'checked all'
console.log(
  `media:gate: ${registered.size} originals and ${Object.keys(derived).length} resized sets, all in R2, none in git (${scope})`,
)
