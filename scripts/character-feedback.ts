/**
 * The correction endpoint in local dev, for players' answers to suggestions only. It runs the
 * site's own function, but keeps the issue it would open as a file in `output/character-feedback/`,
 * so trying the screen on localhost never writes to GitHub.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

import type { Plugin } from 'vite'

import {
  config,
  createCorrectionSubmissionHandler,
} from '../netlify/functions/submit-correction.ts'

const DIRECTORY = path.join(process.cwd(), 'output', 'character-feedback')

export function characterFeedbackPlugin(): Plugin {
  const handle = createCorrectionSubmissionHandler({
    expectedAccessCodeHash: '',
    // It only keeps a file on this machine, so any code will do.
    checkTableCode: async () => true,
    createIssue: async (issue) => {
      await mkdir(DIRECTORY, { recursive: true })
      const file = path.join(DIRECTORY, `${new Date().toISOString().replaceAll(':', '-')}.md`)
      await writeFile(file, `# ${issue.title}\n\n${issue.body}\n`, { flag: 'wx' })
    },
    log: () => undefined,
  })
  return {
    name: 'character-feedback',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (request.url?.split('?')[0] !== config.path) return next()
        void (async () => {
          const chunks: Buffer[] = []
          for await (const chunk of request) chunks.push(chunk as Buffer)
          const headers = new Headers()
          for (const [name, value] of Object.entries(request.headers))
            if (typeof value === 'string') headers.set(name, value)
          const answer = await handle(
            new Request(new URL(request.url!, `http://${request.headers.host}`), {
              method: request.method,
              headers,
              ...(chunks.length ? { body: Buffer.concat(chunks) } : {}),
            }),
            { requestId: 'local' },
          )
          response.statusCode = answer.status
          response.setHeader('content-type', 'application/json')
          response.end(await answer.text())
        })().catch(next)
      })
    },
  }
}
