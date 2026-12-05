import type { EffectSaveMoment } from '#/definitions/status-effect'
import { EFFECT_SAVE_MOMENTS } from '#/definitions/status-effect'

import {
  changeBetween,
  itemId,
  type Effect,
  type ItemRef,
  type SheetChange,
  type SheetFields,
} from '../../convex/model'
import type { PlayEffect, PlayState } from './player-sheet'

/**
 * The player sheet and the live store, one turned into the other. The store holds a PC's live
 * state in its own words (refs, spent counters, who put an effect there); the sheet's rules work
 * on `PlayState`. A player's action is the change between the state before and after it.
 */

const ITEM_KINDS: readonly ItemRef['ref'][] = ['item', 'magicItem', 'equipment']

/** The store's item behind a bag entry's id (`equipment:shield`). */
export function itemRefOf(id: string): ItemRef {
  const at = id.indexOf(':')
  const ref = ITEM_KINDS.find((kind) => kind === id.slice(0, at))
  if (!ref) throw new Error(`Not an item id: ${id}`)
  return { ref, key: id.slice(at + 1) }
}

const ABOUT_KINDS = { rule: 'condition', spell: 'spell', ability: 'ability' } as const
const ABOUT_REFS = { condition: 'rule', spell: 'spell', ability: 'ability' } as const

const isSaveMoment = (moment: string): moment is EffectSaveMoment => moment in EFFECT_SAVE_MOMENTS

function playEffectOf(effect: Effect): PlayEffect {
  // A campaign effect record explains itself on the DM's side; the sheet shows its name and text.
  const ref = effect.about?.ref
  const about = effect.about && ref && ref !== 'effect' ? { ref, key: effect.about.key } : undefined
  return {
    id: effect.id,
    name: effect.name,
    duration: effect.duration,
    by: effect.source === 'dm' ? 'dm' : 'you',
    ...(about ? { about: { kind: ABOUT_KINDS[about.ref], key: about.key } } : {}),
    ...(effect.conditions?.length ? { conditions: effect.conditions } : {}),
    ...(effect.text ? { text: effect.text } : {}),
    ...(effect.repeatSave
      ? {
          repeatSave: {
            ...effect.repeatSave,
            moments: effect.repeatSave.moments.filter(isSaveMoment),
          },
        }
      : {}),
  }
}

function storedEffectOf(effect: PlayEffect): Effect {
  return {
    id: effect.id,
    name: effect.name,
    duration: effect.duration,
    source: effect.by === 'dm' ? 'dm' : 'player',
    hiddenFromPlayer: false,
    ...(effect.about
      ? { about: { ref: ABOUT_REFS[effect.about.kind], key: effect.about.key } }
      : {}),
    ...(effect.conditions?.length ? { conditions: [...effect.conditions] } : {}),
    ...(effect.text ? { text: effect.text } : {}),
    ...(effect.repeatSave
      ? { repeatSave: { ...effect.repeatSave, moments: [...effect.repeatSave.moments] } }
      : {}),
  }
}

const numberKeys = (record: Readonly<Record<string, number>>): Record<number, number> =>
  Object.fromEntries(Object.entries(record).map(([key, count]) => [Number(key), count]))

/** Counters as the store keeps them: by string key, and without the ones at 0. */
const spentOf = (record: Readonly<Record<string | number, number>>): Record<string, number> =>
  Object.fromEntries(Object.entries(record).filter(([, count]) => count > 0))

/**
 * What the player sees of a stored sheet. Effects the DM hides from the player are left out, and
 * hit points never show above the build's maximum. The newest item is on top of the bag.
 */
export function playStateOf(fields: SheetFields, maxHp: number): PlayState {
  const hp = Math.min(fields.hp, maxHp)
  const stable = fields.down === 'stable'
  const held = fields.concentration
  const lost = fields.lostConcentration
  return {
    hp,
    temp: fields.tempHp,
    ...(hp === 0 && !stable ? { dying: fields.deathSaves } : {}),
    stable,
    dead: fields.down === 'dead',
    spentSlots: numberKeys(fields.spentSlots),
    spentPact: fields.spentPactSlots,
    spentUses: fields.spentUses,
    spentPools: fields.spentPools,
    spentHitDice: numberKeys(fields.spentHitDice),
    inspiration: fields.heroicInspiration,
    exhaustion: fields.exhaustion,
    ...(fields.companion ? { companion: fields.companion } : {}),
    ...(held ? { concentration: { spell: held.spell.key, level: held.level } } : {}),
    ...(fields.concentrationCheck ? { concentrationCheck: fields.concentrationCheck } : {}),
    ...(lost ? { lostConcentration: { spell: lost.spell.key, level: lost.level } } : {}),
    effects: fields.effects.filter((effect) => !effect.hiddenFromPlayer).map(playEffectOf),
    prepared: fields.prepared.map((spell) => spell.key),
    bag: fields.inventory
      .map((entry) => ({
        item: itemId(entry.item),
        count: entry.count,
        ...(entry.attuned ? { attuned: true as const } : {}),
      }))
      .toReversed(),
    coins: fields.coins,
  }
}

const spellRef = (key: string) => ({ ref: 'spell' as const, key })

/** A sheet state in the store's words. A concentration's start is the store's to stamp. */
export function fieldsOf(state: PlayState): SheetFields {
  const held = state.concentration
  const lost = state.lostConcentration
  return {
    hp: state.hp,
    tempHp: state.temp,
    deathSaves: state.dying ?? { successes: 0, failures: 0 },
    ...(state.dead ? { down: 'dead' as const } : state.stable ? { down: 'stable' as const } : {}),
    spentSlots: spentOf(state.spentSlots),
    spentPactSlots: state.spentPact,
    spentUses: spentOf(state.spentUses),
    spentPools: spentOf(state.spentPools),
    spentHitDice: spentOf(state.spentHitDice),
    effects: state.effects.map(storedEffectOf),
    ...(held
      ? { concentration: { spell: spellRef(held.spell), level: held.level, started: 0 } }
      : {}),
    ...(state.concentrationCheck ? { concentrationCheck: state.concentrationCheck } : {}),
    ...(lost ? { lostConcentration: { spell: spellRef(lost.spell), level: lost.level } } : {}),
    ...(state.companion
      ? { companion: { ...state.companion, spent: spentOf(state.companion.spent) } }
      : {}),
    prepared: state.prepared.map(spellRef),
    inventory: state.bag
      .map((entry) => ({
        item: itemRefOf(entry.item),
        count: entry.count,
        attuned: entry.attuned === true,
      }))
      .toReversed(),
    coins: state.coins,
    exhaustion: state.exhaustion,
    heroicInspiration: state.inspiration,
  }
}

/** One action as the store applies it, or nothing when the state didn't change. */
export function changeOf(before: PlayState, after: PlayState): SheetChange | undefined {
  return changeBetween(fieldsOf(before), fieldsOf(after))
}
