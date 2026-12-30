import { LIVE_STORE_URL } from './live-store/deployment.ts'

/** The start of the hash in a link that brings the code along: `/play#code=…`. */
const LINK_HASH = '#code='

/**
 * Asks the live store whether this is the table's code. The code itself is only on the store: it
 * is in no page, so nobody can read it from the site. Fails when the store can't be reached.
 */
export async function checkTableCode(code: string): Promise<boolean> {
  const response = await fetch(`${LIVE_STORE_URL}/api/query`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ path: 'access:check', args: { code }, format: 'json' }),
  })
  const answer = (await response.json()) as { status?: unknown; value?: unknown }
  if (answer.status !== 'success') throw new Error('The live store did not answer')
  return answer.value === true
}

/** The hash that brings a code along in a link. */
export const hashWithCode = (code: string) => `${LINK_HASH}${encodeURIComponent(code)}`

/** The code a link brings along, from the page address's hash. A browser never sends that part on. */
export function codeInHash(hash: string): string | undefined {
  if (!hash.startsWith(LINK_HASH)) return undefined
  try {
    return decodeURIComponent(hash.slice(LINK_HASH.length)).trim() || undefined
  } catch {
    return undefined
  }
}
