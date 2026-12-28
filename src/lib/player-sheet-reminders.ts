import { EFFECT_SAVE_MOMENTS, type EffectSaveMoment } from '#/definitions/status-effect'

import { contentToText } from './campaign'
import { usesLeft, type PlayEffect, type PlayState } from './player-sheet'
import { castableSpells } from './player-sheet-actions'
import type { Sheet, SheetAbility, SheetAttack } from './player-sheet-build'
import { bonusNow, rollNotes } from './player-sheet-rolls'
import { rules } from './rules'
import { signed } from './stat-block'

/**
 * Reminders on the player sheet: what an effect, a spell or a trait wants you to
 * remember at a moment the sheet knows about. The moments an effect asks for a repeated save are
 * the DM tool's (`EFFECT_SAVE_MOMENTS`), and a campaign effect's own triggers (`wouldDie`,
 * `longRest`) fire here as they do on the DM's screen.
 */

/** The moments the sheet knows by itself, because the player's own tap caused them. */
export const PLAY_TRIGGERS = {
  damaged: 'You took damage',
  hit: 'You hit',
  cast: 'You cast a spell',
  wouldDie: 'You dropped to 0 HP',
  shortRest: 'You finished a short rest',
  longRest: 'You finished a long rest',
  ended: 'An effect ran out',
} as const

export type PlayTrigger = keyof typeof PLAY_TRIGGERS

export type PlayReminder = {
  /** Unique among the reminders of one moment. */
  id: string
  /** What is reminding you: "Divine Smite", "Omen". */
  from: string
  text: string
  /** The spell this reminder offers to cast, by key. */
  spell?: string
  /** The effect this reminder offers to end, by id. */
  effect?: string
}

/** What the moment was about: the spell cast and its slot, the attack that hit, or the effect that ran out. */
export type TriggerContext = {
  spell?: string
  level?: number
  attack?: SheetAttack
  effect?: PlayEffect
}

const firstSentence = (text: string) => /^.*?[.!?](?=\s|$)/.exec(text)?.[0] ?? text

/** "At the end of each of your turns" from the DM tool's "at the end of each of its turns". */
const yourMoment = (moment: EffectSaveMoment) =>
  EFFECT_SAVE_MOMENTS[moment].replace(/\bits\b/, 'your').replace(/\bit takes\b/, 'you take')

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** The saving throw an effect lets you repeat, with your own number filled in. */
function saveLine(effect: PlayEffect, sheet: Sheet, state: PlayState) {
  const save = effect.repeatSave
  if (!save) return undefined
  const notes = rollNotes(state, {
    kind: 'save',
    ability: save.ability,
    aura: sheet.block.auraOnSaves,
  })
  const bonus = bonusNow(sheet.block.saves[save.ability], notes)
  return `roll a ${rules[save.ability].name} save (d20 ${signed(bonus)})${
    save.dc ? ` against DC ${save.dc}` : ''
  }. A success ends ${effect.name}.`
}

/**
 * What an effect asks of you on every turn, as the line that stays on it: the sheet doesn't know
 * whose turn it is, so these never fire by themselves.
 */
export function standingLines(effect: PlayEffect, sheet: Sheet, state: PlayState): string[] {
  const line = saveLine(effect, sheet, state)
  if (!line) return []
  return (effect.repeatSave?.moments ?? [])
    .filter((moment) => moment === 'end-of-turn' || moment === 'start-of-turn')
    .map((moment) => `${sentence(yourMoment(moment))}: ${line}`)
}

/** Whether an effect changes any attack roll, ability check or saving throw of yours. */
const changesRolls = (effect: PlayEffect) =>
  (
    [
      { kind: 'attack' },
      { kind: 'check', ability: 'str' },
      { kind: 'save', ability: 'dex' },
    ] as const
  ).some((roll) => rollNotes({ effects: [effect], exhaustion: 0 }, roll).length > 0)

/** An effect that has surely run out once this much time has passed. */
const outlastedBy = (effect: PlayEffect, rest: 'shortRest' | 'longRest') =>
  /\b(turn|round|minute)s?\b/i.test(effect.duration) ||
  (rest === 'longRest' && /\b(hours?|long rest)\b/i.test(effect.duration))

/**
 * What this attack's hit lets you add: what the attack itself does, your traits, the spells ready
 * today and the one you are holding. Traits and smites go with weapons only; what needs a
 * critical hit comes last.
 */
function onHit(sheet: Sheet, state: PlayState, attack: SheetAttack | undefined): PlayReminder[] {
  const line = (ability: SheetAbility) => ({
    id: `ability:${ability.key}`,
    from: ability.name,
    text: contentToText(ability.text).replace(/\s+/g, ' '),
  })
  const traits = attack?.weapon ? sheet.traits : []
  const smites = castableSpells(sheet, state)
    .filter((spell) => attack?.weapon && spell.afterHit)
    .map((spell) => ({
      id: `spell:${spell.key}`,
      from: spell.name,
      text: `Bonus action, right now: ${firstSentence(contentToText(spell.entry.text[0]))}`,
      spell: spell.key,
    }))
  const held = state.concentration && sheet.sheetSpells[state.concentration.spell]
  const heldText = held ? contentToText(held.entry.text[0]) : ''
  const riders =
    held && /\bon a hit\b|\bextra \d+d\d+/i.test(heldText)
      ? [{ id: `held:${held.key}`, from: held.name, text: firstSentence(heldText) }]
      : []
  return [
    ...(attack?.addsTo ? [line(attack)] : []),
    ...traits.filter((trait) => trait.addsTo === 'hit').map(line),
    ...smites,
    ...riders,
    ...traits.filter((trait) => trait.addsTo === 'critical hit').map(line),
  ]
}

/**
 * The reminders of one moment, from the state after it happened. A moment nobody wants to be
 * reminded of gives none.
 */
export function remindersFor(
  trigger: PlayTrigger,
  sheet: Sheet,
  state: PlayState,
  context: TriggerContext = {},
): PlayReminder[] {
  const campaign = (on: string) =>
    sheet.lasting.flatMap((effect) =>
      effect.triggers
        .filter((candidate) => candidate.on === on)
        .map((candidate) => ({
          id: `lasting:${effect.slug}`,
          from: effect.name,
          text: candidate.text,
        })),
    )
  switch (trigger) {
    case 'hit':
      return onHit(sheet, state, context.attack)
    case 'damaged':
      return state.effects.flatMap((effect) => {
        const line = saveLine(effect, sheet, state)
        return line && effect.repeatSave!.moments.includes('damaged')
          ? [{ id: `effect:${effect.id}`, from: effect.name, text: `You took damage: ${line}` }]
          : []
      })
    case 'wouldDie': {
      const endurance = sheet.dropToOne && usesLeft(state, sheet, sheet.dropToOne) > 0
      return [
        ...(endurance
          ? [
              {
                id: 'drop-to-one',
                from: sheet.limited[sheet.dropToOne!]!.name,
                text: 'You can drop to 1 HP instead: the button is with your death saves.',
              },
            ]
          : []),
        ...campaign('wouldDie'),
        ...(state.companion && sheet.companion?.spell
          ? [
              {
                id: 'companion',
                from: sheet.companion.name,
                text: 'It stays while you live, and acts by itself to protect you while you’re down.',
              },
            ]
          : []),
      ]
    }
    case 'cast': {
      const spell = context.spell ? sheet.sheetSpells[context.spell] : undefined
      const bond =
        spell?.group === 'healing' && spell.level >= 1 && state.companion && sheet.companion?.spell
      return bond
        ? [
            {
              id: 'life-bond',
              from: `${sheet.companion!.name}: Life Bond`,
              text: 'If you healed yourself with it and your steed is within 5 ft., it regains the same number of hit points.',
            },
          ]
        : []
    }
    case 'shortRest':
    case 'longRest':
      return [
        ...state.effects
          .filter((effect) => outlastedBy(effect, trigger))
          .map((effect) => ({
            id: `effect:${effect.id}`,
            from: effect.name,
            text: `It lasts ${effect.duration}, so it has run out by now.`,
            effect: effect.id,
          })),
        ...(trigger === 'longRest' ? campaign('longRest') : []),
      ]
    case 'ended':
      return context.effect && changesRolls(context.effect)
        ? [
            {
              id: `ended:${context.effect.id}`,
              from: context.effect.name,
              text: 'It no longer changes your rolls: the numbers on your sheet are back to normal.',
            },
          ]
        : []
  }
}
