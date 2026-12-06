import { ClientOnly } from '@tanstack/react-router'
import { lazy, Suspense, type ComponentProps } from 'react'

/*
 * What PCs hold lives on their sheets in the live store. These read it in the browser only, and
 * load the Convex client as their own chunk, so a page that shows them stays static until then.
 */

const ItemHoldersChunk = lazy(() =>
  import('#/components/live-store/item-holders').then((module) => ({
    default: module.ItemHolders,
  })),
)
const DmItemHoldersChunk = lazy(() =>
  import('#/components/live-store/item-holders').then((module) => ({
    default: module.DmItemHolders,
  })),
)
const PcHoldingsChunk = lazy(() =>
  import('#/components/live-store/pc-holdings').then((module) => ({
    default: module.PcHoldings,
  })),
)

const PlayersScreenChunk = lazy(() =>
  import('#/components/live-store/players-screen').then((module) => ({
    default: module.PlayersScreen,
  })),
)
const PartyStripChunk = lazy(() =>
  import('#/components/live-store/players-screen').then((module) => ({
    default: module.LivePartyStrip,
  })),
)

/** Every PC's live sheet for the DM to read, with what the DM adds to it. */
export function LivePlayersScreen(props: ComponentProps<typeof PlayersScreenChunk>) {
  return (
    <ClientOnly fallback={null}>
      <Suspense fallback={null}>
        <PlayersScreenChunk {...props} />
      </Suspense>
    </ClientOnly>
  )
}

/** The party's hit points and marks at a glance, linking to the players screen. */
export function LivePartyStrip() {
  return (
    <ClientOnly fallback={null}>
      <Suspense fallback={null}>
        <PartyStripChunk />
      </Suspense>
    </ClientOnly>
  )
}

/** The PCs who hold a campaign item, or the fallback when none does. */
export function LiveItemHolders(props: ComponentProps<typeof ItemHoldersChunk>) {
  return (
    <ClientOnly fallback={null}>
      <Suspense fallback={null}>
        <ItemHoldersChunk {...props} />
      </Suspense>
    </ClientOnly>
  )
}

/** The PCs who hold a campaign item, and in dev a way for the DM to give it to one. */
export function LiveDmItemHolders(props: ComponentProps<typeof DmItemHoldersChunk>) {
  return (
    <ClientOnly fallback={null}>
      <Suspense fallback={null}>
        <DmItemHoldersChunk {...props} />
      </Suspense>
    </ClientOnly>
  )
}

/** What a PC holds right now. */
export function LivePcHoldings(props: ComponentProps<typeof PcHoldingsChunk>) {
  return (
    <ClientOnly fallback={null}>
      <Suspense fallback={null}>
        <PcHoldingsChunk {...props} />
      </Suspense>
    </ClientOnly>
  )
}
