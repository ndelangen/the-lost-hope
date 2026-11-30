/**
 * The resized JPEGs pages show live in R2 next to the originals, not in the deploy.
 * `assets/images.derived.json` records, for each registered image, the derivative set made from
 * its locked original: the digest that names the files and each width's size. `media:sync` on the
 * Mac makes and uploads them; builds, dev and CI only read the list and point pages at R2.
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import { S3Client } from 'bun'
import sharp, { type Metadata } from 'sharp'

import {
  APP_ICON_BACKGROUND,
  RESPONSIVE_IMAGE_ENCODING,
  RESPONSIVE_IMAGE_WIDTHS,
  type ResponsiveImageSource,
} from '../image-sources.ts'
import { MEDIA_BUCKET, MEDIA_ORIGIN, ROOT } from './originals.ts'

export const DERIVED_PATH = 'assets/images.derived.json'

/** Bump to remake every derivative, e.g. after changing how they are encoded. */
const PIPELINE_VERSION = 'responsive-jpeg-v3|sharp@0.35.3|accurate-shrink'

export type DerivedCandidate = { width: number; height: number; bytes: number }
export type DerivedEntry = {
  digest: string
  width: number
  height: number
  candidates: DerivedCandidate[]
}
export type DerivedLock = Record<string, DerivedEntry>

/**
 * Names a derivative set by everything that decides its pixels: the original's content hash, the
 * pipeline, the encoding and the widths asked for. The same original always gives the same name.
 */
export function derivedDigest(source: ResponsiveImageSource, originalSha256: string): string {
  return createHash('sha256')
    .update(originalSha256)
    .update(PIPELINE_VERSION)
    .update(JSON.stringify(RESPONSIVE_IMAGE_ENCODING))
    .update(JSON.stringify(source.widths ?? RESPONSIVE_IMAGE_WIDTHS))
    .update(String(source.maxWidth ?? ''))
    .digest('hex')
    .slice(0, 16)
}

export const derivedKey = (digest: string, width: number): string =>
  `derived/${digest}.w${width}.jpg`

export const derivedUrl = (digest: string, width: number): string =>
  `${MEDIA_ORIGIN}/${derivedKey(digest, width)}`

/** The shared start of a derivative set's addresses on the media origin. */
export const derivedBase = (digest: string): string => `${MEDIA_ORIGIN}/derived/${digest}`

const ENTRY_KEYS = new Set(['digest', 'width', 'height', 'candidates'])

export async function readDerived(): Promise<DerivedLock> {
  const path = join(ROOT, DERIVED_PATH)
  if (!existsSync(path)) return {}
  const lock = JSON.parse(await readFile(path, 'utf8')) as DerivedLock
  const invalid = Object.entries(lock).filter(
    ([, entry]) =>
      !/^[0-9a-f]{16}$/.test(entry?.digest ?? '') ||
      Object.keys(entry).some((field) => !ENTRY_KEYS.has(field)) ||
      !Array.isArray(entry.candidates) ||
      entry.candidates.length === 0,
  )
  if (invalid.length > 0) {
    throw new Error(
      `${DERIVED_PATH} has invalid entries:\n${invalid.map(([key]) => `  ${key}`).join('\n')}\nRun \`bun run media:sync\` on the Mac to rewrite it.`,
    )
  }
  return lock
}

/** One sorted entry per line, so branches that add different images merge cleanly. */
export async function writeDerived(lock: DerivedLock): Promise<void> {
  const lines = Object.keys(lock)
    .toSorted()
    .map((key) => `  ${JSON.stringify(key)}: ${JSON.stringify(lock[key])}`)
  await writeFile(
    join(ROOT, DERIVED_PATH),
    lines.length === 0 ? '{}\n' : `{\n${lines.join(',\n')}\n}\n`,
  )
}

/**
 * Resolves a list left conflicted by a merge by keeping every entry from both sides. Where both
 * changed one image, either entry is fine: media:sync then keeps only the one matching the lock.
 */
export async function resolveConflictedDerived(): Promise<boolean> {
  const path = join(ROOT, DERIVED_PATH)
  if (!existsSync(path) || !(await readFile(path, 'utf8')).includes('<<<<<<<')) return false
  const side = (stage: 2 | 3) =>
    JSON.parse(
      execFileSync('git', ['show', `:${stage}:${DERIVED_PATH}`], { cwd: ROOT, encoding: 'utf8' }),
    ) as DerivedLock
  await writeDerived({ ...side(3), ...side(2) })
  execFileSync('git', ['add', DERIVED_PATH], { cwd: ROOT })
  return true
}

function orientedDimensions(metadata: Metadata): { width: number; height: number } {
  if (!metadata.width || !metadata.height) throw new Error('Responsive image has no dimensions')
  return metadata.orientation && metadata.orientation >= 5
    ? { width: metadata.height, height: metadata.width }
    : { width: metadata.width, height: metadata.height }
}

function candidateWidths(sourceWidth: number, source: ResponsiveImageSource): number[] {
  const requested = source.widths ?? RESPONSIVE_IMAGE_WIDTHS
  const maximumWidth = source.maxWidth ?? requested.at(-1) ?? sourceWidth
  const cappedWidth = Math.min(sourceWidth, maximumWidth)
  return [...requested.filter((width) => width < cappedWidth), cappedWidth]
}

export type EncodedSet = {
  width: number
  height: number
  files: { width: number; height: number; data: Buffer }[]
}

/** Encodes one original into its progressive JPEG candidates, refusing a non-square avatar. */
export async function encodeDerivatives(
  source: ResponsiveImageSource,
  bytes: Uint8Array,
): Promise<EncodedSet> {
  const dimensions = orientedDimensions(await sharp(bytes).metadata())
  if (source.role === 'avatar' && dimensions.width !== dimensions.height) {
    throw new Error(
      `Avatar source must be square: ${source.repositoryPath} (${dimensions.width}x${dimensions.height})`,
    )
  }
  const files: EncodedSet['files'] = []
  for (const width of candidateWidths(dimensions.width, source)) {
    // oxlint-disable-next-line no-await-in-loop -- one width at a time keeps peak memory bounded
    const output = await sharp(bytes)
      .rotate()
      // JPEG shrink-on-load can round a dimension before the final resize.
      .resize({ width, withoutEnlargement: true, fastShrinkOnLoad: false })
      .flatten({ background: APP_ICON_BACKGROUND })
      .jpeg({
        quality: RESPONSIVE_IMAGE_ENCODING.quality,
        progressive: RESPONSIVE_IMAGE_ENCODING.progressive,
        chromaSubsampling: RESPONSIVE_IMAGE_ENCODING.chromaSubsampling,
      })
      .toBuffer({ resolveWithObject: true })
    files.push({ width: output.info.width, height: output.info.height, data: output.data })
  }
  return { ...dimensions, files }
}

export const entryFor = (digest: string, encoded: EncodedSet): DerivedEntry => ({
  digest,
  width: encoded.width,
  height: encoded.height,
  candidates: encoded.files.map(({ width, height, data }) => ({
    width,
    height,
    bytes: data.byteLength,
  })),
})

const R2_ENDPOINT = 'https://4f30a7c3ecb9e4fe01b2824a64112b38.r2.cloudflarestorage.com'

function keychain(account: string): string | undefined {
  try {
    return execFileSync(
      'security',
      ['find-generic-password', '-s', 'thelosthope-r2', '-a', account, '-w'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    ).trim()
  } catch {
    return undefined
  }
}

/**
 * Writes straight to R2 over its S3 API, which has no per-request API rate limit. The key is
 * scoped to this bucket and lives in the Mac's Keychain (service `thelosthope-r2`), or in
 * R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY.
 */
export function r2Client(): S3Client {
  const accessKeyId = process.env.R2_ACCESS_KEY_ID ?? keychain('access-key-id')
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY ?? keychain('secret-access-key')
  if (!accessKeyId || !secretAccessKey) {
    throw new Error(
      'No R2 upload key. On the Mac it is in the Keychain as `thelosthope-r2`; elsewhere set R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY.',
    )
  }
  return new S3Client({
    accessKeyId,
    secretAccessKey,
    bucket: MEDIA_BUCKET,
    endpoint: R2_ENDPOINT,
  })
}

/** R2 answers the odd request with a transient error during a large upload; try such a write again. */
export async function withRetries<T>(work: () => Promise<T>, attempts = 4): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      // oxlint-disable-next-line no-await-in-loop -- retries run one after another by design
      return await work()
    } catch (error) {
      if (attempt >= attempts) throw error
      // oxlint-disable-next-line no-await-in-loop -- back off before the next try
      await new Promise((resolve) => setTimeout(resolve, 500 * 2 ** attempt))
    }
  }
}
