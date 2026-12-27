import { ClientOnly } from '@tanstack/react-router'
import { lazy, Suspense, type ComponentProps } from 'react'

/*
 * The DM pages' views of the live store. They read it in the browser only and load the Convex
 * client as their own chunk. Only /play and the DM pages may load it.
 */

const DmItemHoldersChunk = lazy(() =>
  import('#/components/live-store/item-holders').then((module) => ({
    default: module.DmItemHolders,
  })),
)
const PlayersScreenChunk = lazy(() =>
  import('#/components/live-store/players-screen').then((module) => ({
    default: module.PlayersScreen,
  })),
)
const BagsScreenChunk = lazy(() =>
  import('#/components/live-store/bags-screen').then((module) => ({
    default: module.BagsScreen,
  })),
)
const FightSheetsChunk = lazy(() =>
  import('#/components/live-store/fight-sheets').then((module) => ({
    default: module.FightSheetsFeed,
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

/** Every PC's bag and purse for the DM to edit, with the log of what changed them. */
export function LiveBagsScreen(props: ComponentProps<typeof BagsScreenChunk>) {
  return (
    <ClientOnly fallback={null}>
      <Suspense fallback={null}>
        <BagsScreenChunk {...props} />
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

/** Follows the party's live sheets for the encounter tracker, which shows them as PCs' state. */
export function LiveFightSheets(props: ComponentProps<typeof FightSheetsChunk>) {
  return (
    <ClientOnly fallback={null}>
      <Suspense fallback={null}>
        <FightSheetsChunk {...props} />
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
