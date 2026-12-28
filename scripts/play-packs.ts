/**
 * The player sheet's packs: one small JSON file per playable character with everything the sheet
 * needs from the library, worked out ahead of time (see `src/lib/play-pack.ts`), and one file of
 * every item a bag can hold. A phone then never downloads the library's books. `vite dev` serves
 * them from the source as they are asked for; `bun scripts/play-packs.ts` writes them into the
 * built site.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { createServer, type Plugin, type ViteDevServer } from 'vite'

import { buildId } from './build-id.ts'
import { iconModulesPlugin } from './icon-modules.ts'
import { libraryCatalogPlugin } from './library-catalog.ts'

const ROUTE = /^\/play-pack\/([\w-]+)\.json$/u
const CATALOGUE = 'catalogue'
const ABOUTS = 'catalogue-abouts'
const LOOKS = 'catalogue-looks'
const MODULE = '/src/lib/play-pack-build.ts'
/** The build id in `vite dev`, for the packs and the page alike. */
export const DEV_BUILD = 'dev'
const OUT_DIR = 'dist/client/play-pack'

type PlayPackModule = typeof import('../src/lib/play-pack-build.ts')

const load = (server: ViteDevServer) =>
  server.ssrLoadModule(MODULE) as unknown as Promise<PlayPackModule>

/**
 * One file's contents by its name: the catalogue, what its items are, how the DM's bags page shows
 * them, or a character's pack.
 */
async function contentsOf(module: PlayPackModule, name: string, build: string): Promise<unknown> {
  if (name === CATALOGUE) return (await module.buildPlayCatalogue()).catalogue
  if (name === ABOUTS) return (await module.buildPlayCatalogue()).abouts
  if (name === LOOKS) return (await module.buildPlayCatalogue()).looks
  const pack = await module.buildPlayPack(name)
  return pack && { ...pack, build }
}

/** Serves `/play-pack/<name>.json` in `vite dev`, built from the data as it is now. */
export function playPacksPlugin(): Plugin {
  return {
    name: 'play-packs',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const name = ROUTE.exec(request.url?.split('?')[0] ?? '')?.[1]
        if (!name) return next()
        void load(server)
          .then((module) => contentsOf(module, name, DEV_BUILD))
          .then((contents) => {
            response.statusCode = contents ? 200 : 404
            response.setHeader('content-type', 'application/json')
            response.setHeader('cache-control', 'no-store')
            response.end(JSON.stringify(contents ?? null))
          })
          .catch(next)
      })
    },
  }
}

/** Writes the catalogue and every playable character's pack into the built site. */
async function writePlayPacks() {
  const server = await createServer({
    configFile: false,
    logLevel: 'error',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
    plugins: [libraryCatalogPlugin(), iconModulesPlugin()],
  })
  try {
    const module = await load(server)
    const build = buildId()
    await mkdir(OUT_DIR, { recursive: true })
    await Promise.all(
      [CATALOGUE, ABOUTS, LOOKS, ...module.playPackKeys()].map(async (name) => {
        const contents = await contentsOf(module, name, build)
        if (!contents) throw new Error(`Nothing to write for play pack ${name}`)
        const file = path.join(OUT_DIR, `${name}.json`)
        await writeFile(file, JSON.stringify(contents))
        console.log(`play pack: ${file}`)
      }),
    )
  } finally {
    await server.close()
  }
}

if (import.meta.main) await writePlayPacks()
