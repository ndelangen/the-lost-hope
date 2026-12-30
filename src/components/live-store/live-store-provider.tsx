import type { OptimisticUpdate } from 'convex/browser'
import { ConvexProvider, ConvexReactClient, useMutation, useQuery } from 'convex/react'
import type { FunctionArgs, FunctionReference, FunctionReturnType } from 'convex/server'
import { useCallback, type ReactNode } from 'react'

import { useDeviceStore } from '#/components/player-sheet/use-device-store'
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

type StoreQuery = FunctionReference<'query', 'public', { code: string }>
type StoreMutation = FunctionReference<'mutation', 'public', { code: string }>
/** What a screen passes: the table's code is added here. */
type ArgsOf<Reference extends StoreQuery | StoreMutation> = Omit<FunctionArgs<Reference>, 'code'>

/** The code this device was given. Without one the store refuses, and the gate asks for it. */
const useTableCode = () => useDeviceStore()[0]?.code ?? ''

/** Reads the live store with the table's code; undefined while it loads. */
export function useStoreQuery<Query extends StoreQuery>(
  query: Query,
  args: ArgsOf<Query>,
): FunctionReturnType<Query> | undefined {
  const code = useTableCode()
  return useQuery(query, ...([{ ...args, code }] as never))
}

/** Changes the live store with the table's code, showing `optimistic` until it answers. */
export function useStoreMutation<Mutation extends StoreMutation>(
  mutation: Mutation,
  optimistic?: OptimisticUpdate<FunctionArgs<Mutation>>,
) {
  const code = useTableCode()
  const plain = useMutation(mutation)
  const send = optimistic ? plain.withOptimisticUpdate(optimistic as never) : plain
  return useCallback(
    (args: ArgsOf<Mutation>): Promise<FunctionReturnType<Mutation>> =>
      send(...([{ ...args, code }] as never)),
    [send, code],
  )
}
