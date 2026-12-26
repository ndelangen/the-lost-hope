import { ConvexProvider, ConvexReactClient } from 'convex/react'
import type { ReactNode } from 'react'

import { LIVE_STORE_URL } from '#/lib/live-store/deployment'

let client: ConvexReactClient | undefined

/** This page's one connection to the live store, made the first time something asks for it. */
export const liveStore = () => (client ??= new ConvexReactClient(LIVE_STORE_URL))

/**
 * Connects its children to the live store. Only screens that read or write PC sheets load this
 * module, lazily and in the browser, so other pages never download the Convex client.
 */
export function LiveStoreProvider({ children }: { children: ReactNode }) {
  return <ConvexProvider client={liveStore()}>{children}</ConvexProvider>
}
