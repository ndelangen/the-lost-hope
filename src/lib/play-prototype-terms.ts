import { ATTUNEMENT_LIMIT } from './play-prototype'
import type { Sheet } from './play-prototype-sheet'
import { signed } from './stat-block'

/** How many of something, in a word: "five d10s". */
const COUNT_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
const countWord = (count: number) => COUNT_WORDS[count] ?? String(count)

/**
 * The rule words the player sheet explains in place, in the player's voice and with their own
 * numbers and feature names filled in.
 */
export function termTexts(sheet: Sheet): Record<string, string> {
  const dice = sheet.hitDice.map(
    ({ count, die }) => `${countWord(count)} d${die}${count === 1 ? '' : 's'}`,
  )
  const always = sheet.alwaysPrepared.map((key) => sheet.sheetSpells[key]!.name)
  const backOnShortRest = Object.values(sheet.limited)
    .filter((limited) => limited.shortRest !== 'none')
    .map((limited) =>
      limited.shortRest === 'one' ? `one use of ${limited.name}` : `your uses of ${limited.name}`,
    )
  const pools = sheet.healingPools.map((pool) => `your ${pool.name} pool`)
  return {
    temp: 'Temp HP are a buffer on top of your hit points. Damage eats them first. They don’t stack: a new amount replaces the old one. Healing doesn’t bring them back, and a long rest ends them.',
    conc: 'Some spells only last while you keep concentrating. You can concentrate on one spell at a time: casting another one ends the first. When you take damage you roll a Constitution save to keep it, and it ends if you drop to 0 HP.',
    slot: 'Casting a spell uses up one slot of the spell’s level or higher. A higher slot often makes the spell stronger. All your slots come back after a long rest.',
    death:
      'At 0 HP you roll a d20 at the start of each of your turns. 10 or higher is a success. Three successes and you’re stable; three failures and you die.',
    prepared: `You know more spells than you can have ready. After a long rest you choose which ones are prepared; only those can be cast.${
      always.length
        ? ` ${always.join(' and ')} ${always.length === 1 ? 'is' : 'are'} always prepared and ${always.length === 1 ? 'doesn’t' : 'don’t'} count.`
        : ''
    }`,
    attune: `Some magic items only work once you’ve bonded with them, which takes a short rest. You can be attuned to ${ATTUNEMENT_LIMIT} items at most.`,
    hitdie: `Hit dice are healing you can use on a short rest. You have ${dice.join(' and ')}. Spend one, roll it, and the sheet adds your Constitution (${signed(sheet.conModifier)}): you regain that many hit points, 1 at the least. They all come back after a long rest.`,
    short: `A short rest is about an hour of taking it easy. You can spend hit dice to heal${
      backOnShortRest.length ? `, and ${backOnShortRest.join(' and ')} comes back` : ''
    }.`,
    long: `A long rest is a night’s sleep. You regain all hit points, spell slots, uses${
      pools.length ? `, ${pools.join(', ')}` : ''
    } and your hit dice. Temp HP and concentration end.`,
    pool: 'A pool is a number of points you spend a few at a time, instead of uses.',
    dc: 'When your spell or ability forces a saving throw, the target has to roll this number or higher.',
    ritual:
      'A spell marked as a ritual can be cast without a slot when you take ten minutes longer over it. Not for the middle of a fight.',
    free: 'A free cast uses no spell slot. It comes back after a long rest.',
    passive:
      'A passive score is 10 plus what you add to the check. Your DM uses it without asking you to roll, for example to see whether you notice something.',
    save: 'When something forces a saving throw, you roll a d20 and add this number. Outlined ones are the saves you’re trained in.',
    stable:
      'You’re still unconscious at 0 HP, but no longer dying: no more death saves. Any healing wakes you.',
  }
}
