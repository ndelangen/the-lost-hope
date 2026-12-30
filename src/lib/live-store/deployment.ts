/**
 * The live store's production deployment (Convex project `the-lost-hope`). Local dev and the public
 * site both use it; the URL is public, and the store's functions guard it with the table's code (`convex/access.ts`).
 */
const PRODUCTION_URL = 'https://outgoing-trout-128.eu-west-1.convex.cloud'

/** Where this build reads and writes PC sheets: `VITE_LIVE_STORE_URL` in `.env.local` points a checkout elsewhere. */
// The correction function imports this outside Vite, where `import.meta.env` is missing.
export const LIVE_STORE_URL = import.meta.env?.VITE_LIVE_STORE_URL || PRODUCTION_URL
