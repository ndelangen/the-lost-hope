import type { EntityRef } from '#/definitions/kind'

import { SOURCE_REGISTRIES } from './campaign-registries'

/** What a game's house edge means at the table, in words. */
export function houseEdgeText(edge: number): string {
  return edge >= 0
    ? `The house keeps about ${edge} GP of every 100 GP bet.`
    : `Players come out about ${-edge} GP ahead for every 100 GP bet.`
}

/** The games an NPC deals, met by players or not, for DM views. */
export function gamesDealtBy(npc: EntityRef<'npc'>): EntityRef<'game'>[] {
  return Object.entries(SOURCE_REGISTRIES.game)
    .filter(([, game]) => game.dealers.some((dealer) => dealer.key === npc.key))
    .map(([key]) => ({ ref: 'game', key }))
}
