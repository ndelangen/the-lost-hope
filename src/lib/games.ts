import type { Card } from '#/definitions/card'
import type { Effect } from '#/definitions/effect'
import type { Event } from '#/definitions/event'
import type { EntityRef } from '#/definitions/kind'

import { SOURCE_REGISTRIES } from './campaign-registries'
import { buildDeckCards, type DeckCard } from './deck'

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

/**
 * The cards of the deck a game is played with, as the deck table shows them, read from either the
 * player registries (cards players have met) or the full source (every card, for the DM).
 */
export function gameDeckCards(
  game: { playedWith?: EntityRef<'item'> },
  registries: {
    card: Readonly<Record<string, Card>>
    event: Readonly<Record<string, Pick<Event, 'day' | 'draws'>>>
    effect: Readonly<Record<string, Pick<Effect, 'cause' | 'on' | 'began'>>>
  },
): (DeckCard & { slug: string })[] {
  const deck = game.playedWith
  if (!deck) return []
  const cards = Object.fromEntries(
    Object.entries(registries.card).filter(([, card]) => card.deck.key === deck.key),
  )
  return buildDeckCards(cards, registries.event, registries.effect).map((card) => ({
    ...card,
    slug: cards[card.key]!.slug,
  }))
}

/** The slug of the game played with a deck of cards, for the DM's quick link to the deck table. */
export const DECK_GAME_SLUG = Object.values(SOURCE_REGISTRIES.game).find((game) =>
  Object.values(SOURCE_REGISTRIES.card).some((card) => card.deck.key === game.playedWith?.key),
)?.slug

/** The artwork on the back of the cards a game is played with, if its deck has one. */
export function gameDeckBack(game: { playedWith?: EntityRef<'item'> }): string | undefined {
  const deck = game.playedWith
  return deck
    ? SOURCE_REGISTRIES.item[deck.key as keyof typeof SOURCE_REGISTRIES.item]?.cardBack
    : undefined
}
