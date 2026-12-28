import {
  castOptions,
  poolLeft,
  usesLeft,
  type BagEntry,
  type CastOption,
  type PlayState,
} from './player-sheet'
import type {
  LimitedAbility,
  Sheet,
  SheetAbility,
  SheetAttack,
  SheetSpell,
} from './player-sheet-build'
import { catalogueById, type CatalogueEntry } from './player-sheet-catalogue'
import { cantAct, rollNotes, type OnYou, type RollNote } from './player-sheet-rolls'

/**
 * "What can I do right now?" on the player sheet: everything a character can do
 * (attacks, spells, limited uses, pools, potions) as one list, each thing in one of three groups
 * and with what it costs on a turn, and whether it can be done at this moment.
 */

/** The three groups every action belongs to, in the order the sheet shows them. */
export const ACTION_GROUPS = [
  { key: 'damage', title: 'Damage', hint: 'Things that hurt.' },
  { key: 'healing', title: 'Healing', hint: 'Hit points back, and cures.' },
  { key: 'utility', title: 'Utility', hint: 'Help, protection, senses and movement.' },
] as const

export type ActionGroup = (typeof ACTION_GROUPS)[number]['key']

/** The group the DM tool's ability colour stands for. */
export const groupOfIntent = (intent: 'damage' | 'healing' | 'support'): ActionGroup =>
  intent === 'support' ? 'utility' : intent

/**
 * The group of a spell, read from its text: one that gives hit points (back or extra) or ends a
 * condition heals, one that names damage dice hurts, and the rest is utility.
 */
export function spellGroup(text: string): ActionGroup {
  if (
    /regains? (?:a number of )?hit points|restores? .*hit points|current hit points increase|end one condition/i.test(
      text,
    )
  )
    return 'healing'
  return /\d+d\d+(?: \+ \d+)?\s+\w+\s+damage|extra \d+d\d+/i.test(text) ? 'damage' : 'utility'
}

/** What something costs on a turn, in the order the combat tab lists them. */
export const TURN_COSTS = {
  action: { label: 'Action', hint: 'One on your turn' },
  bonus: { label: 'Bonus action', hint: 'One more, on top of your action' },
  reaction: { label: 'Reaction', hint: 'One a round, on someone else’s turn' },
  free: { label: 'No action', hint: 'Costs nothing on your turn' },
  longer: { label: 'Takes longer', hint: 'Not for the middle of a fight' },
} as const

export type TurnCost = keyof typeof TURN_COSTS

/** What something costs you in a round, from how its timing is written ("Bonus Action"). */
export function turnCost(when: string): TurnCost {
  const timing = when.trim().toLowerCase()
  if (timing.startsWith('bonus action')) return 'bonus'
  if (timing.startsWith('reaction')) return 'reaction'
  if (timing === 'no action') return 'free'
  return timing.startsWith('action') ? 'action' : 'longer'
}

type Base = {
  /** Unique on the sheet: `spell:bless`, `attack:warhammer`. */
  id: string
  name: string
  /** Icon-catalog id of its own picture, when it has one. */
  icon?: string
  group: ActionGroup
  cost: TurnCost
}

export type SheetAction = Base &
  /** `lead` says when an attack that isn't yours to start can be made. */
  (
    | { kind: 'attack'; attack: SheetAttack; lead?: string }
    | { kind: 'spell'; spell: SheetSpell }
    /** A limited ability the player uses on purpose. */
    | { kind: 'use'; ability: LimitedAbility }
    | { kind: 'pool'; pool: Sheet['healingPools'][number] }
    /** Something you can always do, such as Extra Attack. */
    | { kind: 'feature'; ability: SheetAbility }
    | { kind: 'item'; entry: CatalogueEntry; count: number }
  )

/**
 * What to say after a cast that spent a slot on your own turn: the 2024 rules let you spend one
 * spell slot a turn. A cantrip, a free cast and a ritual spend none, and a reaction is mostly cast
 * on someone else's turn.
 */
export function oneSlotNote(spell: SheetSpell, kind: CastOption['kind']): string | undefined {
  const cost = turnCost(spell.time)
  return (kind === 'slot' || kind === 'pact') && (cost === 'action' || cost === 'bonus')
    ? 'That’s your one spell slot for this turn. Cantrips and free casts are still fine.'
    : undefined
}

const byLevelThenName = (left: SheetSpell, right: SheetSpell) =>
  left.level - right.level || left.name.localeCompare(right.name)

/** The spells that can be cast today: the always-prepared ones, then today's prepared ones. */
export function castableSpells(sheet: Sheet, state: Pick<PlayState, 'prepared'>): SheetSpell[] {
  return [
    ...sheet.alwaysPrepared.map((key) => sheet.sheetSpells[key]!),
    ...sheet.known
      .filter((key) => state.prepared.includes(key))
      .map((key) => sheet.sheetSpells[key]!)
      .toSorted(byLevelThenName),
  ]
}

const ability = <Kind extends 'use' | 'feature', Entry extends SheetAbility>(
  kind: Kind,
  entry: Entry,
) => ({
  kind,
  id: `${kind}:${entry.key}`,
  name: entry.name,
  icon: entry.icon,
  group: entry.group,
  cost: entry.cost,
  ability: entry,
})

/** The items in the bag that are used up in a fight, with how many are left. */
export function usableItems(
  bag: readonly BagEntry[],
  catalogue: readonly CatalogueEntry[] | undefined,
): SheetAction[] {
  const byId = catalogueById(catalogue)
  // The same item in two containers is one action, with every one of them counted.
  const counts = new Map<string, number>()
  for (const held of bag) counts.set(held.item, (counts.get(held.item) ?? 0) + held.count)
  return [...counts].flatMap(([item, count]): SheetAction[] => {
    const entry = byId.get(item)
    if (!entry?.use) return []
    return [
      {
        kind: 'item',
        id: `item:${entry.id}`,
        name: entry.name,
        group: entry.use.heals ? 'healing' : 'utility',
        // Drinking a potion is a bonus action in the 2024 rules.
        cost: 'bonus',
        entry,
        count,
      },
    ]
  })
}

/** Everything the character can do, in sheet order. Grouping is the caller's. */
export function sheetActions(
  sheet: Sheet,
  state: Pick<PlayState, 'prepared' | 'bag'>,
  catalogue: readonly CatalogueEntry[] | undefined,
): SheetAction[] {
  return [
    ...sheet.attacks.map((attack): SheetAction => ({
      kind: 'attack',
      id: `attack:${attack.key}`,
      name: attack.name,
      icon: attack.icon,
      group: 'damage',
      cost: attack.cost,
      attack,
    })),
    {
      kind: 'attack',
      id: 'attack:opportunity',
      name: 'Opportunity Attack',
      icon: sheet.opportunity.icon,
      group: 'damage',
      cost: 'reaction',
      attack: sheet.opportunity,
      lead: `When a creature you can see leaves your reach, you can attack it once with your ${sheet.opportunity.name}. Disengage, teleporting and being moved by someone else don’t count.`,
    },
    ...sheet.features.map((entry): SheetAction => ability('feature', entry)),
    ...sheet.healingPools.map((pool): SheetAction => ({
      kind: 'pool',
      id: `pool:${pool.key}`,
      name: pool.name,
      icon: pool.icon,
      group: pool.group,
      cost: pool.cost,
      pool,
    })),
    ...sheet.usable.map((entry): SheetAction => ability('use', entry)),
    ...castableSpells(sheet, state).map((spell): SheetAction => ({
      kind: 'spell',
      id: `spell:${spell.key}`,
      name: spell.name,
      ...(spell.icon ? { icon: spell.icon } : {}),
      group: spell.group,
      cost: turnCost(spell.time),
      spell,
    })),
    ...usableItems(state.bag, catalogue),
  ]
}

/** The actions of each group, in the order the sheet shows the groups. Empty groups stay. */
/**
 * Everything you can do, by what it costs on your turn: actions, bonus actions, reactions, then
 * what takes longer. Within each, damage comes first, then healing, then utility.
 */
export function actionsByCost(actions: readonly SheetAction[]) {
  const rank = (action: SheetAction) =>
    ACTION_GROUPS.findIndex((group) => group.key === action.group)
  return (Object.keys(TURN_COSTS) as TurnCost[]).map((cost) => ({
    cost,
    ...TURN_COSTS[cost],
    actions: actions
      .filter((action) => action.cost === cost)
      .toSorted((left, right) => rank(left) - rank(right)),
  }))
}

/**
 * A list with its pins first. With a pin in it, the rest waits behind "show the rest", except the
 * one that is open.
 */
export function pinnedFirst(
  actions: readonly SheetAction[],
  pins: readonly string[],
  open?: string,
): { shown: SheetAction[]; rest: SheetAction[] } {
  const pinned = actions.filter((action) => pins.includes(action.id))
  const others = actions.filter((action) => !pins.includes(action.id))
  if (!pinned.length) return { shown: others, rest: [] }
  return {
    shown: [...pinned, ...others.filter((action) => action.id === open)],
    rest: others.filter((action) => action.id !== open),
  }
}

/** Whether something belongs outside a fight: a ritual, a slow cast, or a pick made by hand. */
export function isOutOfCombat(action: SheetAction, sheet: Pick<Sheet, 'outOfCombat'>): boolean {
  if (action.kind === 'spell')
    return (
      Boolean(action.spell.ritual) ||
      action.cost === 'longer' ||
      sheet.outOfCombat.includes(action.spell.key)
    )
  if (action.kind === 'use' || action.kind === 'feature')
    return action.cost === 'longer' || sheet.outOfCombat.includes(action.ability.key)
  return false
}

export type Availability =
  /** `notes` is what the things on you do to its attack roll. */
  | { can: true; left?: { count: number; max: number; of: string }; notes: readonly RollNote[] }
  /** `short` fits on the row ("No slot left"); `why` is the whole sentence. */
  | {
      can: false
      short: string
      why: string
      left?: { count: number; max: number; of: string }
    }

/**
 * Whether one thing can be done right now, from what the sheet knows: hit points, the conditions
 * on you, and what is left of its slots, uses or points. In a fight a ritual doesn't count as a
 * way to cast.
 */
export function availability(
  action: SheetAction,
  sheet: Sheet,
  state: PlayState,
  where: 'fight' | 'roleplay' = 'fight',
): Availability {
  const on: OnYou = { effects: state.effects, exhaustion: state.exhaustion, hp: state.hp }
  const blocked = state.dead ? 'You died.' : cantAct(on)
  const left = leftOf(action, sheet, state)
  if (blocked) return { can: false, short: 'Can’t act', why: blocked, ...(left ? { left } : {}) }
  if (action.kind === 'spell') {
    const options = castOptions(state, sheet, action.spell.key)
    const usable = options.filter(
      (option) => option.left > 0 && (where === 'roleplay' || option.kind !== 'ritual'),
    )
    if (!usable.length) {
      const free = options.find((option) => option.kind === 'free')
      return {
        can: false,
        short: 'No slot left',
        // A Pact Magic slot is the first one back, after a short rest.
        why: `${free ? 'Free cast used and no' : 'No'} slot left${
          action.spell.ritual ? ' (ritual only, 10 minutes)' : ''
        }: back after a ${options.some(({ kind }) => kind === 'pact') ? 'short' : 'long'} rest.`,
        ...(left ? { left } : {}),
      }
    }
  }
  if (left && left.count <= 0 && action.kind !== 'spell')
    return {
      can: false,
      short: action.kind === 'pool' ? 'Empty' : 'Used up',
      why:
        action.kind === 'pool'
          ? 'The pool is empty: it refills after a long rest.'
          : `Used up: ${backText(action.kind === 'use' ? sheet.limited[action.ability.spends]?.shortRest : 'none')}`,
      left,
    }
  const attacks =
    action.kind === 'attack' || (action.kind === 'spell' && action.spell.spellAttack === true)
  return {
    can: true,
    ...(left ? { left } : {}),
    notes: attacks ? rollNotes(on, { kind: 'attack' }) : [],
  }
}

function leftOf(action: SheetAction, sheet: Sheet, state: PlayState) {
  if (action.kind === 'use') {
    const max = sheet.limited[action.ability.spends]?.max ?? 0
    return {
      count: usesLeft(state, sheet, action.ability.spends),
      max,
      of: max === 1 ? 'use' : 'uses',
    }
  }
  if (action.kind === 'pool')
    return { count: poolLeft(state, sheet, action.pool.key), max: action.pool.max, of: 'points' }
  if (action.kind === 'item') return { count: action.count, max: action.count, of: 'in your bag' }
  if (action.kind === 'spell' && action.spell.freeCast) {
    const max = sheet.limited[action.spell.freeCast]?.max ?? 0
    return { count: usesLeft(state, sheet, action.spell.freeCast), max, of: 'free' }
  }
  return undefined
}

/** When a limited thing comes back, as a sentence. */
export function backText(shortRest: 'all' | 'one' | 'none' | undefined) {
  if (shortRest === 'all') return 'Back after a short rest.'
  if (shortRest === 'one') return 'Back after a long rest; 1 comes back on a short rest.'
  return 'Back after a long rest.'
}
