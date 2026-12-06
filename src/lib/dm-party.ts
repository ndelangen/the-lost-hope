import type { SheetFields } from '../../convex/model'
import { effectFacts, type PlayPack } from './play-pack'
import {
  hitDiceLeft,
  pactLeft,
  poolLeft,
  slotsLeft,
  usesLeft,
  type PlayEffect,
} from './player-sheet'
import { playEffectOf, playStateOf } from './player-sheet-store'

/** Something counted against a limit: spell slots of a level, an ability's uses, hit dice. */
export type Resource = { name: string; left: number; max: number }

/** One PC's live sheet as the DM reads it: hidden effects included, every limit counted. */
export type DmPcView = {
  pc: string
  name: string
  avatar?: string
  hp: number
  maxHp: number
  temp: number
  /** At 0 HP: still rolling death saves, stable, or dead. */
  down?: 'dying' | 'stable' | 'dead'
  deathSaves: { successes: number; failures: number }
  effects: (PlayEffect & { hidden: boolean })[]
  concentration?: string
  exhaustion: number
  inspiration: boolean
  resources: Resource[]
}

const ORDINAL = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th']

/** What the DM sees of a PC's stored sheet, with the names and limits from their play pack. */
export function dmPcView(pc: string, fields: SheetFields, pack: PlayPack): DmPcView {
  const { sheet } = pack
  const explain = effectFacts(pack)
  const state = playStateOf(fields, sheet.maxHp, explain)
  const resources: Resource[] = [
    ...sheet.slots.flatMap((max, index) =>
      max > 0
        ? [{ name: `${ORDINAL[index]} slots`, left: slotsLeft(state, sheet, index + 1), max }]
        : [],
    ),
    ...(sheet.pact
      ? [{ name: 'Pact slots', left: pactLeft(state, sheet), max: sheet.pact.count }]
      : []),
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
  return {
    pc,
    name: sheet.name,
    ...(sheet.avatar ? { avatar: sheet.avatar } : {}),
    hp: state.hp,
    maxHp: sheet.maxHp,
    temp: state.temp,
    ...(state.dead
      ? { down: 'dead' as const }
      : state.stable && state.hp === 0
        ? { down: 'stable' as const }
        : state.dying
          ? { down: 'dying' as const }
          : {}),
    deathSaves: fields.deathSaves,
    effects: fields.effects.map((effect) => ({
      ...playEffectOf(effect, explain),
      hidden: effect.hiddenFromPlayer,
    })),
    ...(state.concentration
      ? { concentration: pack.spells[state.concentration.spell]?.name ?? state.concentration.spell }
      : {}),
    exhaustion: state.exhaustion,
    inspiration: state.inspiration,
    resources,
  }
}
