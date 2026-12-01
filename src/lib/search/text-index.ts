import { buildTextIndex, type TextDoc, type TextQuery, type TextResult } from './text-index-core'

export type { TextDoc }

/** The full-text index, wherever it was built. */
export type TextIndex = { search: (query: string, options: TextQuery) => Promise<TextResult> }

/**
 * Build the full-text index in a worker where the browser has them, so the page stays responsive;
 * elsewhere (tests, the server) build and search it here.
 */
export function createTextIndex(docs: readonly TextDoc[]): Promise<TextIndex> {
  if (typeof Worker === 'undefined') {
    const search = buildTextIndex(docs)
    return Promise.resolve({ search: async (query, options) => search(query, options) })
  }
  const worker = new Worker(new URL('./text-index.worker.ts', import.meta.url), { type: 'module' })
  const waiting = new Map<number, (result: TextResult) => void>()
  let next = 0
  return new Promise((resolve) => {
    worker.addEventListener(
      'message',
      (event: MessageEvent<{ type: 'built' } | ({ type: 'result'; id: number } & TextResult)>) => {
        const message = event.data
        if (message.type === 'built') {
          resolve({
            search: (query, options) =>
              new Promise((answer) => {
                next += 1
                waiting.set(next, answer)
                // oxlint-disable-next-line unicorn/require-post-message-target-origin -- a worker takes no origin
                worker.postMessage({ type: 'search', id: next, query, options })
              }),
          })
          return
        }
        const { id, results, partial } = message
        waiting.get(id)?.({ results, partial })
        waiting.delete(id)
      },
    )
    // oxlint-disable-next-line unicorn/require-post-message-target-origin -- a worker takes no origin
    worker.postMessage({ type: 'build', docs })
  })
}
