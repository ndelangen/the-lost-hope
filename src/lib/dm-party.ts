import {
  ON_YOU,
  stackId,
  type InventoryEntry,
  type SheetChange,
  type SheetFields,
} from '../../convex/model'
import { effectFacts, type PlayPack } from './play-pack'
import {
  COIN_NAMES,
  hitDiceLeft,
  INCAPACITATING,
  MAX_EXHAUSTION,
  pactLeft,
  poolLeft,
  slotsLeft,
  usesLeft,
  type Coin,
} from './player-sheet'
import type { CatalogueEntry } from './player-sheet-catalogue'
import { AC_SPELLS_FROM_OTHERS, acNow, changesAc } from './player-sheet-rolls'
import { countedAt, itemRefOf, playEffectOf, playStateOf } from './player-sheet-store'
import { CONDITION_KEYS, rules } from './rules'

/** Where the DM opens a PC's own sheet, to play an absent player's character. */
export const playAsPath = (pc: string) => `/play?pc=${encodeURIComponent(pc)}`

/** Something counted against a limit that is partly or wholly spent. */
export type Spent = { name: string; left: number; max: number }

/** An effect on a PC as the DM reads it. */
export type DmEffect = {
  id: string
  name: string
  /** Who put it there and how long it lasts. */
  detail: string
  /** The player's sheet does not show it. */
  hidden: boolean
}

/** One PC's live sheet as the DM reads it: hidden effects included, only what is spent listed. */
export type DmPcView = {
  pc: string
  name: string
  avatar?: string
  hp: number
  maxHp: number
  temp: number
  /** Their AC right now, with the spells on them worked in. */
  ac: number
  /** How full the HP bar is, 0 to 100. */
  hpPercent: number
  hpLevel: 'fine' | 'hurt' | 'critical'
  /** At 0 HP: still rolling death saves, stable, or dead. */
  down?: 'dying' | 'stable' | 'dead'
  deathSaves: { successes: number; failures: number }
  effects: DmEffect[]
  /** The spell they concentrate on. */
  concentration?: string
  /** Spell slots by level and Pact Magic slots, full ones too; empty for one who has none. */
  slots: Spent[]
  /** Slots, uses, pools and Hit Dice that are not full; empty when nothing is spent. */
  spent: Spent[]
  exhaustion: number
  canTire: boolean
  inspiration: boolean
  dmTokens: number
  curseTokens: number
}

/** How long an effect lasts, where the sheet's words speak to the player. */
const DM_WORDS: Readonly<Record<string, string>> = {
  'until the DM ends it': 'until you end it',
  'until you remove it': 'until they remove it',
}

const ORDINAL = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th']

/** What the DM sees of a PC's stored sheet, with the names and limits from their play pack. */
export function dmPcView(pc: string, fields: SheetFields, pack: PlayPack): DmPcView {
  const { sheet } = pack
  const explain = effectFacts(pack)
  const state = playStateOf(countedAt(pc, fields, sheet.maxHp), sheet.maxHp, explain)
  const slots: Spent[] = [
    ...sheet.slots.map((max, index) => ({
      name: `${ORDINAL[index]} slots`,
      left: slotsLeft(state, sheet, index + 1),
      max,
    })),
    ...(sheet.pact
      ? [{ name: 'Pact slots', left: pactLeft(state, sheet), max: sheet.pact.count }]
      : []),
  ]
  const limits: Spent[] = [
    ...slots,
    ...Object.values(sheet.limited).map((limited) => ({
      name: limited.name,
      left: usesLeft(state, sheet, limited.key),
      max: limited.max,
    })),
    ...Object.values(sheet.pools).map((pool) => ({
      name: pool.name,
      left: poolLeft(state, sheet, pool.key),
      max: pool.max,
    })),
    ...sheet.hitDice.map((dice) => ({
      name: `Hit dice d${dice.die}`,
      left: hitDiceLeft(state, sheet, dice.die),
      max: dice.count,
    })),
  ]
  const hpPercent = Math.round((Math.min(state.hp, sheet.maxHp) / Math.max(1, sheet.maxHp)) * 100)
  return {
    pc,
    name: sheet.name,
    ...(sheet.avatar ? { avatar: sheet.avatar } : {}),
    hp: state.hp,
    maxHp: sheet.maxHp,
    temp: state.temp,
    ac: acNow({ ac: sheet.ac, dexModifier: sheet.block.modifier.dex }, state).ac,
    hpPercent,
    hpLevel: hpPercent > 50 ? 'fine' : hpPercent > 25 ? 'hurt' : 'critical',
    ...(state.dead
      ? { down: 'dead' as const }
      : state.stable && state.hp === 0
        ? { down: 'stable' as const }
        : state.dying
          ? { down: 'dying' as const }
          : {}),
    deathSaves: fields.deathSaves,
    effects: fields.effects.map((effect) => {
      const { id, name, duration, by } = playEffectOf(effect, explain)
      return {
        id,
        name,
        detail: `${by === 'dm' ? 'from you' : 'from the player'} · ${DM_WORDS[duration] ?? duration}`,
        hidden: effect.hiddenFromPlayer,
      }
    }),
    ...(state.concentration
      ? { concentration: pack.spells[state.concentration.spell]?.name ?? state.concentration.spell }
      : {}),
    slots,
    spent: limits.filter((limit) => limit.max > 0 && limit.left < limit.max),
    exhaustion: state.exhaustion,
    canTire: state.exhaustion < MAX_EXHAUSTION,
    inspiration: state.inspiration,
    dmTokens: state.dmTokens,
    curseTokens: state.curseTokens,
  }
}

/** A PC on the DM's party list: their live sheet, or why there is none to show. */
export type PartyRow =
  | { pc: string; name: string; avatar?: string; status: 'ready'; view: DmPcView }
  | { pc: string; name: string; avatar?: string; status: 'loading' | 'unopened' }

type Listed = { key: string; name: string; avatar?: string }

/**
 * The party in list order, each PC with their sheet read through their pack. A pack still being
 * fetched is `undefined`; a PC without a stored sheet has not opened it yet.
 */
export function partyRows(
  pcs: readonly Listed[],
  sheets: readonly (SheetFields & { pc: string })[],
  packs: Readonly<Record<string, PlayPack | null | undefined>>,
): PartyRow[] {
  return pcs.map(({ key, name, avatar }) => {
    const who = { pc: key, name, ...(avatar ? { avatar } : {}) }
    const stored = sheets.find((sheet) => sheet.pc === key)
    if (!stored) return { ...who, status: 'unopened' }
    const pack = packs[key]
    if (!pack) return { ...who, status: 'loading' }
    return { ...who, status: 'ready', view: dmPcView(key, stored, pack) }
  })
}

/** What the DM can put on a PC, grouped for a picker; each value names the record. */
export function effectChoices(pack: Pick<PlayPack, 'effects' | 'spells'>) {
  return [
    {
      label: 'Conditions',
      options: CONDITION_KEYS.map((key) => ({ value: `rule:${key}`, name: rules[key].name })),
    },
    {
      label: 'Spells that change AC',
      options: AC_SPELLS_FROM_OTHERS.flatMap((key) =>
        Object.hasOwn(pack.spells, key)
          ? [{ value: `spell:${key}`, name: pack.spells[key]!.name }]
          : [],
      ).toSorted((left, right) => left.name.localeCompare(right.name)),
    },
    {
      label: 'Campaign effects',
      options: Object.entries(pack.effects)
        .map(([key, effect]) => ({ value: `effect:${key}`, name: effect.name }))
        .toSorted((left, right) => left.name.localeCompare(right.name)),
    },
  ].filter((group) => group.options.length > 0)
}

/** The effect a picked choice puts on a sheet, from the DM. */
export function effectOfChoice(value: string, hidden: boolean) {
  const at = value.indexOf(':')
  const kind = value.slice(0, at)
  const ref = (['rule', 'spell', 'effect'] as const).find((known) => known === kind)
  const key = value.slice(at + 1)
  if (!ref || !key || (ref === 'spell' && !changesAc(key))) return undefined
  return { about: { ref, key }, source: 'dm' as const, hiddenFromPlayer: hidden }
}

/**
 * What putting an effect on a PC does to their sheet: a condition that leaves them Incapacitated also ends
 * their concentration, and what that spell had on them.
 */
export function effectPut(
  effect: Omit<SheetFields['effects'][number], 'id'>,
  fields: Pick<SheetFields, 'concentration' | 'effects'>,
  id: string,
): SheetChange {
  const { ref, key } = effect.about
  const held = fields.concentration?.spell.key
  const added = { addEffects: [{ ...effect, id }] }
  const incapacitates = ref === 'rule' && INCAPACITATING.some((condition) => condition === key)
  if (!held || !incapacitates) return added
  return {
    ...added,
    endEffects: fields.effects
      .filter(
        (entry) =>
          entry.source === 'player' && entry.about.ref === 'spell' && entry.about.key === held,
      )
      .map((entry) => entry.id),
    set: { concentration: null, concentrationCheck: null },
  }
}

type Gift = { change: SheetChange; said: string } | { refused: string }

/**
 * The DM hands a PC one of an item: it lands on the character. A container becomes an entry of
 * its own (`newId` names it); anything else joins its stack. A one-of-a-kind item the PC already
 * has is refused.
 */
export function itemGift(
  entry: Pick<CatalogueEntry, 'id' | 'name' | 'unique' | 'container'>,
  inventory: readonly InventoryEntry[],
  name: string,
  newId: () => string,
): Gift {
  const item = itemRefOf(entry.id)
  if (entry.unique && inventory.some((held) => `${held.item.ref}:${held.item.key}` === entry.id))
    return { refused: `${name} already has ${entry.name}.` }
  const id = entry.container ? newId() : stackId(item, ON_YOU)
  return {
    change: { items: [{ id, item, in: ON_YOU, by: 1 }] },
    said: `Gave ${entry.name} to ${name}.`,
  }
}

/**
 * A PC buys an item with DM tokens at the price agreed at the table: the tokens go and the item
 * lands on them in one change. Refused without a whole price of 1 or more, or tokens to cover it.
 */
export function tokenPurchase(
  entry: Pick<CatalogueEntry, 'id' | 'name' | 'unique' | 'container'>,
  price: string,
  buyer: Pick<DmPcView, 'name' | 'dmTokens'>,
  inventory: readonly InventoryEntry[],
  newId: () => string,
): Gift {
  const tokens = Number(price)
  if (!Number.isInteger(tokens) || tokens < 1)
    return { refused: 'Set the price in DM tokens first.' }
  if (tokens > buyer.dmTokens)
    return {
      refused: `${buyer.name} has ${buyer.dmTokens} DM ${buyer.dmTokens === 1 ? 'token' : 'tokens'}, not ${tokens}.`,
    }
  const gift = itemGift(entry, inventory, buyer.name, newId)
  if ('refused' in gift) return gift
  return {
    change: { ...gift.change, step: { dmTokens: -tokens } },
    said: `${buyer.name} bought ${entry.name} for ${tokens} DM ${tokens === 1 ? 'token' : 'tokens'}.`,
  }
}

/** The DM hands a PC coins of one kind; nothing for an amount that is not a whole number above 0. */
export function coinGift(amount: string, coin: Coin, name: string): Gift | undefined {
  const count = Number(amount)
  if (!Number.isInteger(count) || count < 1) return undefined
  return {
    change: { coins: { [coin]: count } },
    said: `Gave ${count} ${COIN_NAMES[coin].toLowerCase()} to ${name}.`,
  }
}
