import type { Ability, PrintedStatBlock, StatBlock } from '#/definitions/stat-block'

import { ownedStats, type OwnedCreature } from './owned-creature'
import type { ActionGroup } from './player-sheet-actions'
import { groupOfIntent } from './player-sheet-actions'
import type { CastingNumbers, Sheet } from './player-sheet-build'
import {
  abilitySummary,
  allAbilities,
  deriveStatBlock,
  formatSpeed,
  plainStatParts,
  type DerivedStats,
} from './stat-block'

/**
 * The companion on the player sheet: a library creature whose numbers follow its owner, worked
 * out for the slot it was summoned with, or a campaign beast with its own stat block.
 */

export type CompanionAbility = {
  key: string
  name: string
  icon: string
  group: ActionGroup
  /** "Action", "Bonus action", or "Always on" for a trait. */
  when: string
  /** Its numbers in one line: "+6 to hit, 1d8 + 2 radiant". */
  summary?: string
  text: Ability['text']
  /** How often it can be used before a long rest, when limited. */
  uses?: number
}

export type CompanionBlock = {
  stats: PrintedStatBlock | StatBlock
  block: DerivedStats
  ac: number
  maxHp: number
  speed: string
  abilities: CompanionAbility[]
}

const capitalized = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** The companion's stat block at one spell slot, with the owner's own numbers filled in. */
export function companionBlock(
  printed: PrintedStatBlock,
  creature: OwnedCreature,
  sheet: Pick<Sheet, 'block' | 'maxHp'>,
  /** The owner's numbers for the spell that summons it. */
  casting: CastingNumbers | undefined,
  level: number,
  option: string | undefined,
): CompanionBlock {
  const proficiencyBonus = sheet.block.proficiencyBonus
  const stats = ownedStats(
    creature,
    printed,
    {
      level,
      proficiencyBonus,
      spellAttack: casting?.attack ?? proficiencyBonus,
      spellSaveDc: casting?.saveDc ?? 8 + proficiencyBonus,
      hitPointMaximum: sheet.maxHp,
      modifiers: sheet.block.modifier,
    },
    option ? [option] : [],
  )
  return blockOf(stats)
}

/** A campaign beast's own stat block as the sheet shows it. */
export function beastBlock(stats: StatBlock): CompanionBlock {
  return blockOf(stats)
}

function blockOf(stats: PrintedStatBlock | StatBlock): CompanionBlock {
  const block = deriveStatBlock(stats)
  return {
    stats,
    block,
    ac: block.ac,
    maxHp: block.maxHp,
    speed: formatSpeed(stats.speed),
    abilities: allAbilities(stats).map((ability) => {
      const summary = abilitySummary(ability, stats)
      const timing = 'timing' in ability ? String(ability.timing) : 'trait'
      return {
        key: ability.key,
        name: ability.name,
        icon: ability.icon,
        group: ability.attack ? 'damage' : groupOfIntent(ability.intent),
        when: timing === 'trait' ? 'Always on' : capitalized(timing),
        ...(summary ? { summary: plainStatParts(summary) } : {}),
        text: ability.text,
        ...(ability.uses ? { uses: ability.uses } : {}),
      }
    }),
  }
}
