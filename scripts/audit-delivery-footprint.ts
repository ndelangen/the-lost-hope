import { existsSync } from 'node:fs'
import { readFile, readdir, stat, writeFile } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'
import { gzipSync } from 'node:zlib'

import { JSDOM } from 'jsdom'
import sharp from 'sharp'

import { GENERATED_LIBRARY_RESPONSIVE_IMAGES } from '../src/generated/library-responsive-images'
import { GENERATED_RESPONSIVE_IMAGES } from '../src/generated/responsive-images'
import { PRERENDERED_PUBLIC_PAGE_DESCRIPTORS } from '../src/lib/public-page-descriptors'
import { decodeResponsiveImage } from '../src/lib/responsive-images'
import { RESPONSIVE_IMAGE_SOURCES } from './image-sources'
import { jpegFrame } from './jpeg'
import { MEDIA_ORIGIN } from './media/originals.ts'
/* oxlint-disable no-await-in-loop -- the audit reports the precise route or asset that fails */

const NETLIFY_FILES_PER_DIRECTORY = 54_000

const ROOT = process.cwd()
const OUTPUT_DIRECTORY = join(ROOT, 'dist/client')
const ASSET_DIRECTORY = join(OUTPUT_DIRECTORY, 'assets')
// The files the build names by their content: `build.assetsDir` in vite.config.ts.
const HASHED_DIRECTORY = join(ASSET_DIRECTORY, 'hashed')
const REPRESENTATIVE_ROUTES = ['/', '/events', '/pcs/detail/jim', '/locations/map', '/questions']
const BASELINE_SHARED_ENTRY_GZIP = 2_973_770
const IMAGE_ROLE_MAX_WIDTH = new Map([
  ['14px', 32],
  ['20px', 64],
  ['32px', 64],
  ['48px', 128],
  ['56px', 128],
  ['64px', 128],
  ['112px', 256],
  ['160px', 384],
  ['176px', 384],
])

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

function outputPath(route: string): string {
  return route === '/'
    ? join(OUTPUT_DIRECTORY, 'index.html')
    : join(OUTPUT_DIRECTORY, `${route}.html`)
}

function staticImports(source: string): string[] {
  return [...source.matchAll(/\bimport\s+(?!\()[^;]*?from\s*["'](?<path>\.\/[^"']+\.js)["']/gu)]
    .map((match) => match.groups?.path)
    .filter((path): path is string => Boolean(path))
}

function sourceSetWidths(sourceSet: string): number[] {
  return sourceSet.split(',').map((candidate) => {
    const descriptor = candidate.trim().split(/\s+/u).at(-1) ?? ''
    assert(/^\d+w$/u.test(descriptor), `Invalid srcset width descriptor: ${candidate}`)
    return Number.parseInt(descriptor, 10)
  })
}

async function initialJavaScript(
  entryUrl: string,
): Promise<{ files: string[]; raw: number; gzip: number }> {
  const entryPath = join(OUTPUT_DIRECTORY, entryUrl.replace(/^\//u, ''))
  const pending = [entryPath]
  const visited = new Set<string>()
  let raw = 0
  let gzip = 0

  while (pending.length > 0) {
    const path = pending.pop()
    if (!path || visited.has(path)) continue
    visited.add(path)
    const bytes = await readFile(path)
    const source = bytes.toString('utf8')
    raw += bytes.byteLength
    gzip += gzipSync(bytes).byteLength
    for (const imported of staticImports(source)) pending.push(join(dirname(path), imported))
  }

  return { files: [...visited].map((path) => basename(path)).toSorted(), raw, gzip }
}

async function assertOpaque(path: string): Promise<void> {
  const { channels } = await sharp(path).stats()
  const alpha = channels[3]
  assert(!alpha || (alpha.min === 255 && alpha.max === 255), `${path} contains transparent pixels`)
}

async function assertOpaqueIco(path: string): Promise<void> {
  const bytes = await readFile(path)
  const imageCount = bytes.readUInt16LE(4)
  assert(imageCount > 0, `${path} contains no icon images`)
  for (let index = 0; index < imageCount; index += 1) {
    const directoryOffset = 6 + index * 16
    const width = bytes[directoryOffset] || 256
    const height = bytes[directoryOffset + 1] || 256
    const imageOffset = bytes.readUInt32LE(directoryOffset + 12)
    const pixelOffset = imageOffset + 40
    for (let pixel = 0; pixel < width * height; pixel += 1) {
      assert(bytes[pixelOffset + pixel * 4 + 3] === 255, `${path} contains transparent pixels`)
    }
  }
}

async function auditGeneratedImages(): Promise<void> {
  const expectedFiles = new Set<string>()
  const images = [GENERATED_RESPONSIVE_IMAGES, GENERATED_LIBRARY_RESPONSIVE_IMAGES].flatMap(
    (manifest) =>
      Object.keys(manifest.images).map(
        (source) => [source, decodeResponsiveImage(manifest, source)!] as const,
      ),
  )
  for (const [logicalSource, image] of images) {
    assert(image.candidates[0]?.width === 32, `${logicalSource} does not start with a 32 px source`)

    for (const candidate of image.candidates) {
      // Synced images are served from R2: media:sync encoded them and media:gate checks each file.
      if (!candidate.src.startsWith('/')) {
        assert(
          candidate.src.startsWith(`${MEDIA_ORIGIN}/derived/`),
          `${candidate.src} is not served from the media origin`,
        )
        continue
      }
      const path = join(OUTPUT_DIRECTORY, candidate.src)
      expectedFiles.add(basename(path))
      // An unsynced image keeps its size list beside its files.
      expectedFiles.add(`${basename(path).split('.')[0]}.json`)
      const bytes = await readFile(path)
      const frame = jpegFrame(bytes)
      assert(frame.progressive, `${candidate.src} is baseline JPEG`)
      assert(frame.chromaSubsampling === '4:2:0', `${candidate.src} is not 4:2:0`)
      assert(
        frame.width === candidate.width && frame.height === candidate.height,
        `${candidate.src} dimensions do not match the generated manifest`,
      )
    }
  }

  const localDirectory = join(ASSET_DIRECTORY, 'generated-images')
  const outputFiles = new Set(existsSync(localDirectory) ? await readdir(localDirectory) : [])
  // Netlify refuses a deploy with more than 54,000 files in one directory; fail here first.
  assert(
    outputFiles.size < NETLIFY_FILES_PER_DIRECTORY,
    `generated-images holds ${outputFiles.size} files; Netlify allows at most ${NETLIFY_FILES_PER_DIRECTORY} per directory`,
  )
  assert(
    [...outputFiles].every((file) => expectedFiles.has(file)) &&
      [...expectedFiles].every((file) => file.endsWith('.json') || outputFiles.has(file)),
    'Published responsive image candidates do not match the generated manifest',
  )
  for (const source of RESPONSIVE_IMAGE_SOURCES) {
    if (!source.logicalSource.startsWith('/')) continue
    assert(
      !existsSync(join(OUTPUT_DIRECTORY, source.logicalSource)),
      `Published original raster: ${source.logicalSource}`,
    )
  }

  await Promise.all([
    assertOpaque(join(OUTPUT_DIRECTORY, 'logo192.png')),
    assertOpaque(join(OUTPUT_DIRECTORY, 'logo512.png')),
    assertOpaque(join(OUTPUT_DIRECTORY, 'logo-maskable-512.png')),
    assertOpaque(join(OUTPUT_DIRECTORY, 'apple-touch-icon.png')),
    assertOpaqueIco(join(OUTPUT_DIRECTORY, 'favicon.ico')),
  ])
  assert(
    !existsSync(join(OUTPUT_DIRECTORY, 'tanstack-circle-logo.png')),
    'Unused TanStack PNG remains',
  )
}

async function auditHtmlAndReport(): Promise<void> {
  const report: Array<{
    route: string
    initialJavaScriptRaw: number
    initialJavaScriptGzip: number
    changeFromBaselinePercent: number
    initialGraphFiles: string[]
    prerenderedImages: number
  }> = []

  for (const route of REPRESENTATIVE_ROUTES) {
    const document = new JSDOM(await readFile(outputPath(route), 'utf8')).window.document
    const entry = document
      .querySelector<HTMLScriptElement>('script[type="module"][src]')
      ?.getAttribute('src')
    assert(entry, `${route} has no module entry`)
    const javascript = await initialJavaScript(entry)
    assert(
      javascript.files.every((file) => !file.startsWith('___icons-') && !file.startsWith('icons-')),
      `${route} initial graph includes an icon catalogue chunk`,
    )
    assert(
      javascript.files.every(
        (file) => !file.startsWith('published-library-') && !file.startsWith('library-image-'),
      ),
      `${route} initial graph includes library data or artwork metadata`,
    )
    for (const image of document.querySelectorAll<HTMLImageElement>('img')) {
      const source = image.getAttribute('src') ?? ''
      if (
        !source.includes('/assets/generated-images/') &&
        !source.startsWith(`${MEDIA_ORIGIN}/derived/`)
      )
        continue
      const sourceSet = image.getAttribute('srcset')
      const sizes = image.getAttribute('sizes')
      assert(sourceSet, `${route} responsive image lacks srcset`)
      assert(sizes, `${route} responsive image lacks sizes`)
      assert(
        image.getAttribute('width') && image.getAttribute('height'),
        `${route} image lacks dimensions`,
      )
      assert(image.getAttribute('loading'), `${route} image lacks an explicit loading policy`)
      const maximumWidth = IMAGE_ROLE_MAX_WIDTH.get(sizes)
      if (maximumWidth !== undefined) {
        assert(
          Math.max(...sourceSetWidths(sourceSet)) <= maximumWidth,
          `${route} ${sizes} image advertises a candidate wider than ${maximumWidth}px`,
        )
      }
    }

    report.push({
      route,
      initialJavaScriptRaw: javascript.raw,
      initialJavaScriptGzip: javascript.gzip,
      changeFromBaselinePercent:
        ((javascript.gzip - BASELINE_SHARED_ENTRY_GZIP) / BASELINE_SHARED_ENTRY_GZIP) * 100,
      initialGraphFiles: javascript.files,
      prerenderedImages: document.images.length,
    })
  }

  const jim = new JSDOM(await readFile(outputPath('/pcs/detail/jim'), 'utf8')).window.document
  assert(
    ![...jim.querySelectorAll('img')].some((image) => image.getAttribute('sizes') === '100vw'),
    'Large portrait viewer image was prerendered before interaction',
  )
  assert(
    PRERENDERED_PUBLIC_PAGE_DESCRIPTORS.every(({ path }) => existsSync(outputPath(path))),
    'At least one public route was not prerendered',
  )

  const output = join(ROOT, 'dist/delivery-footprint-report.json')
  await writeFile(
    output,
    `${JSON.stringify({ baselineSharedEntryGzip: BASELINE_SHARED_ENTRY_GZIP, routes: report }, null, 2)}\n`,
  )
  console.table(
    report.map(
      ({ route, initialJavaScriptRaw, initialJavaScriptGzip, changeFromBaselinePercent }) => ({
        route,
        raw: initialJavaScriptRaw,
        gzip: initialJavaScriptGzip,
        change: `${changeFromBaselinePercent.toFixed(1)}%`,
      }),
    ),
  )
  console.log(`Wrote ${output}`)
}

const catalogChunks = (await readdir(HASHED_DIRECTORY)).filter((file) =>
  /^published-library(?:-catalog-.*)?-[\w-]+\.js$/u.test(file),
)
assert(catalogChunks.length > 0, 'No published library catalog chunks were emitted')
for (const file of catalogChunks) {
  const { size } = await stat(join(HASHED_DIRECTORY, file))
  assert(size < 10_000_000, `Library asset ${file} exceeds 10 MB`)
}

await auditGeneratedImages()
await auditHtmlAndReport()
