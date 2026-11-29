import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

import { Resvg } from '@resvg/resvg-js'
import {
  BookOpen,
  Building2,
  CalendarRange,
  CircleHelp,
  Dog,
  MapPin,
  Package,
  Scroll,
  ScrollText,
  User,
  Users,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import satori from 'satori'
import sharp from 'sharp'
/* oxlint-disable no-await-in-loop -- generation is intentionally deterministic and memory-bounded */

import {
  PRERENDERED_PUBLIC_PAGE_DESCRIPTORS,
  PUBLIC_PAGE_DESCRIPTORS,
  SOCIAL_PREVIEW_VERSION,
  validatePublicPageDescriptors,
  type PublicPageDescriptor,
} from '../src/lib/public-page-descriptors'
import { pullOriginals, readLock, sha256 } from './media/originals.ts'
import { PUBLIC_PAGE_PATHS_FILE } from './public-page-paths'
import { localSocialImagePath } from './social-image-assets'

const ROOT = process.cwd()
const OUTPUT_DIRECTORY = join(ROOT, 'public/social-previews')
const GENERATED_MODULE = join(ROOT, 'src/generated/social-image-paths.ts')
const GENERATED_PUBLIC_ASSETS_MODULE = join(ROOT, 'src/generated/public-asset-paths.ts')
const GENERATED_PUBLIC_PAGE_PATHS = join(ROOT, PUBLIC_PAGE_PATHS_FILE)
const FONT_DIRECTORY = join(ROOT, 'assets/fonts/inter')
/** The installed versions of every package that draws a card, so a dependency bump renames them. */
const RENDERER_PACKAGES = ['satori', '@resvg/resvg-js', 'sharp', 'lucide-react', 'react-dom']

async function rendererVersions(): Promise<string> {
  const versions = await Promise.all(
    RENDERER_PACKAGES.map(async (name) => {
      const manifest = JSON.parse(
        await readFile(join(ROOT, 'node_modules', name, 'package.json'), 'utf8'),
      ) as { version: string }
      return `${name}@${manifest.version}`
    }),
  )
  return [...versions, 'jpeg-q85-v1', 'lucide-svg-v1'].join('|')
}

type Font = {
  name: string
  data: ArrayBuffer
  weight: 400 | 700 | 900
  style: 'normal'
}

function arrayBuffer(buffer: Buffer): ArrayBuffer {
  return buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength,
  ) as ArrayBuffer
}

async function loadFonts(): Promise<Font[]> {
  const faces = [
    ['Inter-Regular.ttf', 400],
    ['Inter-Bold.ttf', 700],
    ['Inter-Black.ttf', 900],
  ] as const
  return Promise.all(
    faces.map(async ([file, weight]) => ({
      name: 'Inter',
      data: arrayBuffer(await readFile(join(FONT_DIRECTORY, file))),
      weight,
      style: 'normal' as const,
    })),
  )
}

/**
 * Every file under public/assets that a page may name as an image source. The responsive JPEGs
 * under generated-images are left out: pages reach them through the responsive-image manifest,
 * and listing all of them would make every page download about 200 KB of paths.
 */
async function listPublicAssets(
  directory = join(ROOT, 'public/assets'),
  publicPrefix = '/assets',
): Promise<string[]> {
  const assets: string[] = []
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const filePath = join(directory, entry.name)
    const publicPath = `${publicPrefix}/${entry.name}`
    if (publicPath === '/assets/generated-images') continue
    if (entry.isDirectory()) {
      assets.push(...(await listPublicAssets(filePath, publicPath)))
    } else if (entry.isFile()) {
      assets.push(publicPath)
    }
  }
  return assets.toSorted()
}

function mimeType(bytes: Buffer): string {
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return 'image/png'
  }
  if (bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) return 'image/jpeg'
  if (bytes.subarray(0, 4).toString('ascii') === 'RIFF') return 'image/webp'
  if (bytes.subarray(0, 64).toString('utf8').includes('<svg')) return 'image/svg+xml'
  throw new Error('Unsupported social-preview image format')
}

function prepareBackgroundImage(bytes: Buffer, scale = 1): string {
  const source = `data:${mimeType(bytes)};base64,${bytes.toString('base64')}`
  const width = 600 * scale
  const height = 315 * scale
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><image href="${source}" width="${width}" height="${height}" preserveAspectRatio="xMidYMin slice"/></svg>`
  const resized = new Resvg(svg).render().asPng()
  return `data:image/png;base64,${resized.toString('base64')}`
}

function iconFor(page: PublicPageDescriptor) {
  if (page.pageKind === 'home' || page.pageKind === 'intro') return BookOpen
  if (page.pageKind === 'questions') return CircleHelp
  if (page.pageKind === 'locations') return MapPin
  switch (page.entity?.kind) {
    case 'session':
      return ScrollText
    case 'event':
      return CalendarRange
    case 'location':
      return MapPin
    case 'npc':
      return Users
    case 'beast':
      return Dog
    case 'pc':
      return User
    case 'quest':
      return Scroll
    case 'organization':
      return Building2
    case 'item':
      return Package
    default:
      return BookOpen
  }
}

function safeFileStem(path: string): string {
  return path === '/'
    ? 'home'
    : path
        .slice(1)
        .replaceAll('/', '--')
        .replace(/[^a-z0-9-]/giu, '-')
}

function titleSize(title: string): number {
  if (title.length > 64) return 54
  if (title.length > 44) return 62
  return 76
}

function novelCard(page: PublicPageDescriptor, imageDataUrl: string): ReactNode {
  return (
    <div
      style={{
        width: 1200,
        height: 630,
        display: 'flex',
        position: 'relative',
        background: '#07111f',
        color: '#fff',
        fontFamily: 'Inter',
      }}
    >
      <img
        src={imageDataUrl}
        alt=""
        width={1200}
        height={630}
        style={{ position: 'absolute', inset: 0 }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(0deg, #07111f 0%, rgba(7,17,31,.94) 17%, rgba(7,17,31,.52) 35%, transparent 65%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 54,
          right: 54,
          bottom: 38,
          borderTop: `2px solid ${page.accent}`,
          paddingTop: 22,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <span
            style={{
              color: page.softAccent,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: '.18em',
              textTransform: 'uppercase',
            }}
          >
            {page.eyebrow}
          </span>
          <span style={{ fontSize: 86, fontWeight: 900, lineHeight: 1, letterSpacing: '-.045em' }}>
            {page.title}
          </span>
        </div>
        <span style={{ marginBottom: 8, fontSize: 21, fontWeight: 700, color: page.softAccent }}>
          {page.context}
        </span>
      </div>
    </div>
  )
}

function card(page: PublicPageDescriptor, imageDataUrl: string | undefined): ReactNode {
  if (page.pageKind === 'novel') {
    if (!imageDataUrl) throw new Error('The Novel social preview requires opening voyage artwork')
    return novelCard(page, imageDataUrl)
  }
  const Icon = iconFor(page)
  const iconMarkup = renderToStaticMarkup(
    <Icon width={66} height={66} strokeWidth={1.7} color="#ffffff" />,
  )
  const iconUrl = `data:image/svg+xml;base64,${Buffer.from(iconMarkup).toString('base64')}`
  return (
    <div
      style={{
        width: '1200px',
        height: '630px',
        display: 'flex',
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#07111f',
        color: '#ffffff',
        fontFamily: 'Inter',
      }}
    >
      {imageDataUrl ? (
        <img
          src={imageDataUrl}
          alt=""
          width="1200"
          height="630"
          style={{
            position: 'absolute',
            inset: 0,
            width: '1200px',
            height: '630px',
            objectFit: 'cover',
            objectPosition: 'top',
          }}
        />
      ) : (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            width: '1200px',
            height: '630px',
            backgroundImage: `radial-gradient(circle at 75% 28%, ${page.accent} 0%, transparent 30%), linear-gradient(135deg, #07111f 0%, #172032 58%, ${page.accent} 100%)`,
          }}
        />
      )}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          width: '1200px',
          height: '630px',
          backgroundImage:
            'linear-gradient(90deg, rgba(0,0,0,.96) 0%, rgba(0,0,0,.76) 55%, rgba(0,0,0,.16) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          width: '1200px',
          height: '630px',
          backgroundImage:
            'linear-gradient(0deg, rgba(0,0,0,.84) 0%, transparent 48%, rgba(0,0,0,.28) 100%)',
        }}
      />
      <div
        style={{
          position: 'relative',
          width: '1200px',
          height: '630px',
          padding: '52px 62px 48px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '999px',
                border: '1px solid rgba(255,255,255,.25)',
                backgroundColor: 'rgba(255,255,255,.1)',
                fontSize: '20px',
                fontWeight: 900,
              }}
            >
              LH
            </div>
            <span
              style={{
                fontSize: '17px',
                fontWeight: 900,
                letterSpacing: '.19em',
                textTransform: 'uppercase',
              }}
            >
              The Lost Hope
            </span>
          </div>
          <span
            style={{
              fontSize: '18px',
              fontWeight: 700,
              letterSpacing: '.09em',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,.72)',
            }}
          >
            {page.context}
          </span>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '50px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', width: '830px' }}>
            <span
              style={{
                marginBottom: '14px',
                fontSize: '20px',
                fontWeight: 700,
                letterSpacing: '.19em',
                textTransform: 'uppercase',
                color: page.softAccent,
              }}
            >
              {page.eyebrow}
            </span>
            <div
              style={{
                fontSize: `${titleSize(page.title)}px`,
                lineHeight: 0.96,
                fontWeight: 900,
                letterSpacing: '-.052em',
              }}
            >
              {page.title}
            </div>
            <div
              style={{
                marginTop: '20px',
                maxWidth: '790px',
                fontSize: '23px',
                lineHeight: 1.34,
                fontWeight: 400,
                color: 'rgba(255,255,255,.82)',
              }}
            >
              {page.description || 'No further details have been established.'}
            </div>
          </div>
          <div
            style={{
              width: '148px',
              height: '148px',
              boxSizing: 'border-box',
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '999px',
              border: '1px solid rgba(255,255,255,.25)',
              backgroundColor: 'rgba(0,0,0,.28)',
            }}
          >
            <img src={iconUrl} width={66} height={66} alt="" />
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          <div style={{ height: '1px', flexGrow: 1, backgroundColor: 'rgba(255,255,255,.28)' }} />
          <span
            style={{
              fontSize: '15px',
              fontWeight: 700,
              letterSpacing: '.15em',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,.72)',
            }}
          >
            {page.footnote}
          </span>
        </div>
      </div>
    </div>
  )
}

async function generate(): Promise<void> {
  const devOnly = process.argv.includes('--dev')
  const pathsOnly = devOnly || process.argv.includes('--paths-only')
  if (!pathsOnly && (process.env.NETLIFY !== 'true' || !process.env.DEPLOY_ID)) {
    throw new Error(
      'Social image rendering is deployment-only. Local commands may use --paths-only.',
    )
  }

  const descriptorErrors = validatePublicPageDescriptors()
  if (descriptorErrors.length) throw new Error(descriptorErrors.join('\n'))

  const startedAt = performance.now()
  const fonts = pathsOnly ? [] : await loadFonts()
  const fontBytes = await Promise.all(
    ['Inter-Regular.ttf', 'Inter-Bold.ttf', 'Inter-Black.ttf'].map((file) =>
      readFile(join(FONT_DIRECTORY, file)),
    ),
  )

  if (!pathsOnly) await mkdir(OUTPUT_DIRECTORY, { recursive: true })
  await mkdir(dirname(GENERATED_MODULE), { recursive: true })

  // A locked original is named by its content hash, so paths need no artwork on disk.
  const lock = await readLock()
  const images = new Map(
    PUBLIC_PAGE_DESCRIPTORS.flatMap((page) => {
      const path = localSocialImagePath(ROOT, page)
      return path ? [[page.path, path] as const] : []
    }),
  )
  const lockedPath = (path: string) => relative(ROOT, path)
  // Deploys reuse cards from earlier ones, so a change to how cards are drawn must rename them.
  const renderers = await rendererVersions()
  const rendererSource = Buffer.concat(
    await Promise.all(
      [fileURLToPath(import.meta.url), join(ROOT, 'scripts/social-image-assets.ts')].map((file) =>
        readFile(file),
      ),
    ),
  )

  const paths: Record<string, string> = {}
  const fileNames = new Map<string, string>()
  for (const page of PUBLIC_PAGE_DESCRIPTORS) {
    const imagePath = images.get(page.path)
    const imageIdentity = imagePath
      ? (lock[lockedPath(imagePath)]?.sha256 ?? sha256(await readFile(imagePath)))
      : ''
    const digest = createHash('sha256')
      .update(JSON.stringify(page))
      .update(SOCIAL_PREVIEW_VERSION)
      .update(renderers)
      .update(rendererSource)
      .update(fontBytes[0])
      .update(fontBytes[1])
      .update(fontBytes[2])
      .update(imageIdentity)
      .digest('hex')
      .slice(0, 16)
    const fileName = `${safeFileStem(page.path)}.${digest}.jpg`
    fileNames.set(page.path, fileName)
    paths[page.path] = `/social-previews/${fileName}`
  }

  let rendered = 0
  if (!pathsOnly) {
    // Each card is named by everything that decides its pixels, so a card left from an earlier
    // deploy (CI restores the folder from its cache) is reused as it is. Only new cards are drawn.
    const wanted = new Set(fileNames.values())
    const present = new Set(await readdir(OUTPUT_DIRECTORY))
    await Promise.all(
      [...present]
        .filter((file) => !wanted.has(file))
        .map((file) => rm(join(OUTPUT_DIRECTORY, file), { force: true })),
    )
    const toRender = PUBLIC_PAGE_DESCRIPTORS.filter(
      (page) => !present.has(fileNames.get(page.path) ?? ''),
    )

    // Rendering needs the artwork, so fetch just the originals the new cards use.
    const pulled = await pullOriginals(
      [
        ...new Set(
          toRender.flatMap((page) => {
            const path = images.get(page.path)
            return path ? [lockedPath(path)] : []
          }),
        ),
      ].filter((path) => lock[path]),
    )
    if (pulled.failed.length > 0) throw new Error(`Could not fetch:\n${pulled.failed.join('\n')}`)

    for (const page of toRender) {
      const imagePath = images.get(page.path)
      const imageBytes = imagePath ? await readFile(imagePath) : undefined
      const imageDataUrl = imageBytes
        ? prepareBackgroundImage(imageBytes, page.pageKind === 'novel' ? 2 : 1)
        : undefined
      const svg = await satori(card(page, imageDataUrl), {
        width: 1200,
        height: 630,
        fonts,
      })
      const jpeg = await sharp(new Resvg(svg).render().asPng())
        .jpeg({ quality: 85, progressive: true, chromaSubsampling: '4:2:0' })
        .toBuffer()
      if (jpeg.byteLength > 1_000_000) {
        throw new Error(`${page.path} social image is ${jpeg.byteLength} bytes (limit: 1 MB)`)
      }
      // Write then rename, so an interrupted run never leaves a truncated card to be reused.
      const target = join(OUTPUT_DIRECTORY, fileNames.get(page.path) as string)
      await writeFile(`${target}.partial`, jpeg)
      await rename(`${target}.partial`, target)
      rendered += 1
    }
  }

  if (!pathsOnly) {
    const outputFiles = (await readdir(OUTPUT_DIRECTORY)).filter((file) => file.endsWith('.jpg'))
    if (outputFiles.length !== PUBLIC_PAGE_DESCRIPTORS.length) {
      throw new Error(
        `Expected ${PUBLIC_PAGE_DESCRIPTORS.length} social images, found ${outputFiles.length}`,
      )
    }
  }

  await writeFile(
    GENERATED_MODULE,
    `// Generated by scripts/generate-social-images.tsx. Do not edit.\nexport const GENERATED_SOCIAL_IMAGE_PATHS = ${JSON.stringify(paths, null, 2)} as const\n`,
  )
  await writeFile(
    GENERATED_PUBLIC_PAGE_PATHS,
    `${JSON.stringify(PRERENDERED_PUBLIC_PAGE_DESCRIPTORS.map(({ path }) => path))}\n`,
  )
  await writeFile(
    GENERATED_PUBLIC_ASSETS_MODULE,
    `// Generated by scripts/generate-social-images.tsx. Do not edit.\nexport const GENERATED_PUBLIC_ASSET_PATHS = ${JSON.stringify(await listPublicAssets(), null, 2)} as const\n`,
  )
  if (devOnly) {
    await Promise.all(
      ['robots.txt', '_redirects', '404.html'].map((file) =>
        rm(join(ROOT, 'public', file), { force: true }),
      ),
    )
  } else {
    await writeFile(join(ROOT, 'public/robots.txt'), 'User-agent: *\nDisallow: /\n')
    await writeFile(
      join(ROOT, 'public/_redirects'),
      [
        '/locations /locations/map 301',
        ...PRERENDERED_PUBLIC_PAGE_DESCRIPTORS.filter((page) => page.path !== '/').map(
          (page) => `${page.path} ${page.path}.html 200`,
        ),
        '',
      ].join('\n'),
    )
    await writeFile(
      join(ROOT, 'public/404.html'),
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | The Lost Hope</title></head><body><main><h1>Page not found</h1><p>This campaign record does not exist.</p><a href="/">Return to The Lost Hope</a></main></body></html>\n',
    )
  }
  console.log(
    `${pathsOnly ? 'Generated social image paths for' : 'Generated'} ${PUBLIC_PAGE_DESCRIPTORS.length}${pathsOnly ? ' pages' : ` social images (${rendered} drawn, ${PUBLIC_PAGE_DESCRIPTORS.length - rendered} reused)`} in ${Math.round(performance.now() - startedAt)} ms`,
  )
}

await generate()
