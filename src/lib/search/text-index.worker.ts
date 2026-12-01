/// <reference lib="webworker" />
import { buildTextIndex, type TextDoc, type TextQuery } from './text-index-core'

/**
 * Builds the library's full-text index and answers searches off the page's thread, so building
 * fourteen thousand entries and searching their text never freezes typing.
 */
type Message =
  | { type: 'build'; docs: TextDoc[] }
  | { type: 'search'; id: number; query: string; options: TextQuery }

let search: ReturnType<typeof buildTextIndex> | undefined

self.addEventListener('message', (event: MessageEvent<Message>) => {
  const message = event.data
  if (message.type === 'build') {
    search = buildTextIndex(message.docs)
    // oxlint-disable-next-line unicorn/require-post-message-target-origin -- a worker takes no origin
    self.postMessage({ type: 'built' })
  } else if (search) {
    // oxlint-disable-next-line unicorn/require-post-message-target-origin -- a worker takes no origin
    self.postMessage({ type: 'result', id: message.id, ...search(message.query, message.options) })
  }
})
