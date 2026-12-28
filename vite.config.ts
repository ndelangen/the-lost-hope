import netlify from '@netlify/vite-plugin-tanstack-start'
import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import type { Connect, Plugin } from 'vite'

import { agentRequestsPlugin } from './scripts/agent-requests.ts'
import { buildId } from './scripts/build-id.ts'
import { characterFeedbackPlugin } from './scripts/character-feedback.ts'
import { devRecordsPlugin } from './scripts/dev-records.ts'
import { dmAuthoringPlugin } from './scripts/dm-authoring.ts'
import { generateRefs, REFERENCE_SOURCE_PATHS } from './scripts/generate-refs.ts'
import { iconModulesPlugin } from './scripts/icon-modules.ts'
import { libraryCatalogPlugin } from './scripts/library-catalog.ts'
import { DEV_BUILD, playPacksPlugin } from './scripts/play-packs.ts'
import { readPublicPagePaths } from './scripts/public-page-paths.ts'
import { HANDOUT_PATHS } from './src/lib/handouts.ts'
import { SITE_ORIGIN } from './src/lib/site-origin.ts'

function generatedRefsPlugin(): Plugin {
  const sourcePaths = new Set(REFERENCE_SOURCE_PATHS)

  return {
    name: 'generate-entity-refs',
    async buildStart() {
      for (const sourcePath of sourcePaths) this.addWatchFile(sourcePath)
      await generateRefs()
    },
    async handleHotUpdate({ file }) {
      if (!sourcePaths.has(file)) return

      // The regenerated refs reach the page as an ordinary hot update.
      await generateRefs()
    },
  }
}

/** Vite's own source-module and dependency requests. */
const isModuleRequest = (url = '') =>
  /^\/(?:@|src\/|node_modules\/|__vite)/.test(url) || /[?&](?:import(?:[&=]|$)|[tv]=)/.test(url)

/**
 * Vite asks Netlify's dev middleware about every request, which costs ~6 ms each, and a page load
 * fetches ~900 source modules. Netlify only serves functions, redirects and headers, so keep it off
 * Vite's own module and dependency requests.
 */
function netlifyOutsideModuleRequests(plugins: Plugin[]): Plugin[] {
  return plugins.map((plugin) => {
    const configureServer = plugin.configureServer
    if (typeof configureServer !== 'function') return plugin

    return {
      ...plugin,
      async configureServer(server) {
        await configureServer.call(this, server)
        for (const layer of server.middlewares.stack) {
          if (typeof layer.handle !== 'function' || layer.handle.name !== 'netlifyPreMiddleware') {
            continue
          }
          const handle = layer.handle as Connect.NextHandleFunction
          const scoped: Connect.NextHandleFunction = (request, response, next) =>
            isModuleRequest(request.url) ? next() : handle(request, response, next)
          layer.handle = scoped
        }
      },
    }
  })
}

/**
 * Renders the home page once as soon as the dev server listens. The first server render loads the
 * whole campaign (~13 s cold); doing it at start means the first page a person opens is quick.
 */
function warmFirstRenderPlugin(): Plugin {
  return {
    name: 'warm-first-render',
    apply: 'serve',
    configureServer(server) {
      server.httpServer?.once('listening', () => {
        const address = server.httpServer?.address()
        if (!address || typeof address === 'string') return
        fetch(`http://localhost:${address.port}/`).catch(() => {})
      })
    },
  }
}

/** Where the build puts the files it names by their content. netlify.toml names the same folder. */
const HASHED_ASSETS_DIR = 'assets/hashed'

const config = defineConfig(({ mode, command }) => {
  const publicPagePaths = readPublicPagePaths(process.cwd())
  // Handouts are prerendered so their QR codes work on the live site, but stay out of the sitemap.
  const prerenderedPaths = new Set([...publicPagePaths, ...HANDOUT_PATHS])
  const correctionsEnvironment = loadEnv(mode, process.cwd(), 'CORRECTIONS_ACCESS_CODE_SHA256')
  const accessCodeHash =
    process.env.CORRECTIONS_ACCESS_CODE_SHA256 ??
    correctionsEnvironment.CORRECTIONS_ACCESS_CODE_SHA256 ??
    ''

  return {
    build: {
      // Everything the build names by its content goes in a folder of its own, apart from the
      // pictures under /assets that keep their names: netlify.toml lets browsers keep this folder
      // for good, so a page opened again fetches none of its code a second time.
      assetsDir: HASHED_ASSETS_DIR,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: (id) => {
                  if (id === '\0virtual:library-index') return 'published-library-index'
                  const typeIndex = '\0virtual:library-type/'
                  if (id.startsWith(typeIndex))
                    return `published-library-index-${id.slice(typeIndex.length)}`
                  if (id === '\0virtual:library-search') return 'published-library-search'
                  const detail = '\0virtual:library-detail/'
                  return id.startsWith(detail)
                    ? `published-library-detail-${id.slice(detail.length)}`
                    : null
                },
                includeDependenciesRecursively: false,
              },
            ],
          },
        },
      },
    },
    define: {
      // `vite dev` serves the packs from the source as it is, so there they never differ.
      PLAY_BUILD: JSON.stringify(command === 'serve' ? DEV_BUILD : buildId()),
      CORRECTIONS_ACCESS_CODE_DIGEST: JSON.stringify(accessCodeHash),
    },
    // Vite discovers these while serving the first page and then re-bundles dependencies and
    // reloads the browser mid-load. Listing them up front avoids that reload.
    optimizeDeps: {
      include: [
        '@tanstack/history',
        '@tanstack/router-core',
        '@tanstack/router-core/ssr/client',
        '@tanstack/router-core/ssr/server',
        'seroval',
      ],
    },
    preview: {
      host: '127.0.0.1',
    },
    server: {
      // Builds, drafts and screenshots land in these; a page reload for each would disturb the app.
      watch: { ignored: ['**/output/**', '**/dist/**', '**/.netlify/**'] },
      // Prepare every page's modules for the browser at start: the first page load after a restart
      // otherwise waits ~6 s while ~1,500 modules are transformed one request at a time.
      warmup: { clientFiles: ['./src/routes/**/*.tsx'] },
    },
    plugins: [
      warmFirstRenderPlugin(),
      generatedRefsPlugin(),
      libraryCatalogPlugin(),
      dmAuthoringPlugin(),
      devRecordsPlugin(),
      agentRequestsPlugin(),
      characterFeedbackPlugin(),
      playPacksPlugin(),
      iconModulesPlugin(),
      tanstackStart({
        pages: [
          ...publicPagePaths.map((path) => ({ path })),
          ...HANDOUT_PATHS.map((path) => ({ path, sitemap: { exclude: true } })),
        ],
        prerender: {
          enabled: true,
          autoSubfolderIndex: false,
          autoStaticPathsDiscovery: false,
          crawlLinks: false,
          failOnError: true,
          filter: ({ path }) => prerenderedPaths.has(path),
        },
        sitemap: { enabled: true, host: SITE_ORIGIN },
        spa: { enabled: false },
      }),
      tailwindcss(),
      viteReact(),
      // The site has no edge functions. Netlify's edge emulator starts Deno with --allow-scripts,
      // which Deno 2.9 rejects, so leave it off to keep `bun run dev` working.
      // The correction form has its own function, so the page server's catch-all leaves it alone.
      ...netlifyOutsideModuleRequests(
        netlify({
          config: { excludedPath: '/api/corrections/submit' },
          dev: { edgeFunctions: { enabled: false } },
        }),
      ),
    ],
  }
})

export default config
