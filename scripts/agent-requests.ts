/**
 * Dev-only inbox for requests the DM sends from a fight to a Claude session (#168). The Vite plugin
 * is applied only by `vite dev`, so the endpoint never reaches the static deployment.
 *
 * - `POST /__dm/requests`  validates a request and writes it to `output/agent-requests/<time>.json`
 *
 * `output/` is git-ignored: a request stays on the DM's machine until a session acts on it.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import type { IncomingMessage, ServerResponse } from 'node:http'
import path from 'node:path'

import type { Plugin } from 'vite'

import {
  AGENT_REQUEST_ENDPOINT,
  AgentRequest,
  agentRequestFileName,
} from '../src/lib/agent-request.ts'

export const AGENT_REQUESTS_DIR = path.join(process.cwd(), 'output', 'agent-requests')

/** A request is a note and a fight: far below this. */
const MAX_BYTES = 256 * 1024

function send(response: ServerResponse, status: number, body: unknown) {
  response.statusCode = status
  response.setHeader('content-type', 'application/json')
  response.end(JSON.stringify(body))
}

/** Only the app's own pages may write to the checkout. */
function sameOrigin(request: IncomingMessage): boolean {
  const site = request.headers['sec-fetch-site']
  if (site !== undefined && site !== 'same-origin') return false
  const origin = request.headers.origin
  if (origin !== undefined && new URL(origin).host !== request.headers.host) return false
  return Boolean(request.headers['content-type']?.startsWith('application/json'))
}

async function readBody(request: IncomingMessage): Promise<string | undefined> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of request) {
    size += (chunk as Buffer).length
    if (size > MAX_BYTES) return undefined
    chunks.push(chunk as Buffer)
  }
  return Buffer.concat(chunks).toString('utf8')
}

export function agentRequestsPlugin(): Plugin {
  return {
    name: 'agent-requests',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (request.url?.split('?')[0] !== AGENT_REQUEST_ENDPOINT) return next()
        if (request.method !== 'POST') return send(response, 405, { error: 'POST only' })
        if (!sameOrigin(request))
          return send(response, 403, { error: 'Not allowed from this page' })
        void (async () => {
          try {
            const body = await readBody(request)
            if (body === undefined) return send(response, 413, { error: 'Request too large' })
            const parsed = AgentRequest.safeParse(JSON.parse(body))
            if (!parsed.success)
              return send(response, 400, {
                error: 'Not a valid request',
                issues: parsed.error.issues,
              })
            await mkdir(AGENT_REQUESTS_DIR, { recursive: true })
            const file = path.join(AGENT_REQUESTS_DIR, agentRequestFileName(parsed.data.sentAt))
            await writeFile(file, `${JSON.stringify(parsed.data, null, 2)}\n`, { flag: 'wx' })
            send(response, 201, { saved: path.relative(process.cwd(), file) })
          } catch (error) {
            send(response, 500, { error: (error as Error).message })
          }
        })()
      })
    },
  }
}
