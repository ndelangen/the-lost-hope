import viteReact from '@vitejs/plugin-react'
import { configDefaults, defineConfig } from 'vitest/config'

import { libraryCatalogPlugin } from './scripts/library-catalog.ts'

export default defineConfig({
  define: {
    PLAY_BUILD: JSON.stringify('test'),
    CORRECTIONS_ACCESS_CODE_DIGEST: JSON.stringify(''),
  },
  plugins: [viteReact(), libraryCatalogPlugin()],
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  // output/ is local scratch (see AGENTS.md); tooling never checks it.
  test: {
    exclude: [...configDefaults.exclude, 'output/**'],
    coverage: {
      include: ['src/**/*.{ts,tsx}', 'netlify/{functions,lib}/**/*.ts'],
      exclude: ['src/data/**', 'src/generated/**', 'src/routeTree.gen.ts', '**/*.d.ts'],
      reportsDirectory: 'output/coverage',
      reporter: ['text-summary', 'json-summary', 'html', 'lcovonly'],
      reportOnFailure: true,
      thresholds: { statements: 48, branches: 41, functions: 43, lines: 49 },
    },
  },
})
