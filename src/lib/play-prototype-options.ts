import type { PlayEffect } from './play-prototype'

/**
 * The open design questions of the player sheet prototype at `/play`, and the variants of each
 * that the "Design options" switcher lets a reviewer compare in the real page. Prototype-only:
 * once a variant is picked, the others and this file go.
 */

type Variant<Key extends string> = {
  key: Key
  label: string
  /** One line in the switcher: what you are comparing. */
  description: string
}

type Question<Key extends string, VariantKey extends string> = {
  key: Key
  title: string
  /** The question in the reviewer's words. */
  ask: string
  variants: readonly [Variant<VariantKey>, ...Variant<VariantKey>[]]
}

const question = <Key extends string, VariantKey extends string>(
  value: Question<Key, VariantKey>,
) => value

/** The first variant of each question is how the prototype worked before the switcher. */
export const DESIGN_QUESTIONS = [
  question({
    key: 'hp',
    title: 'HP control',
    ask: 'Hit points change several times a round. Where is the keypad?',
    variants: [
      {
        key: 'inline',
        label: 'Keypad under your HP',
        description:
          'Tap your HP at the top and the keypad opens right under it. Type the number, then say what it is.',
      },
      {
        key: 'sheet',
        label: 'Keypad at your thumb',
        description:
          'Tap your HP and the same keypad slides up from the bottom, with your HP repeated above it. Breaks “opens under the button” on purpose.',
      },
      {
        key: 'dock',
        label: 'HP dock above the tabs',
        description:
          'Your HP sits above the tabs with Damage, Heal and Temp buttons. Say what it is first, then type the number: one confirm, never a reach to the top.',
      },
    ],
  }),
  question({
    key: 'spells',
    title: 'Where spells live',
    ask: 'Bless takes Spells tab, Cast, slot. Where should prepared spells be?',
    variants: [
      {
        key: 'tab',
        label: 'Spells tab only',
        description:
          'Prepared spells live on the Spells tab. Fight shows only the spells with a free cast.',
      },
      {
        key: 'fight',
        label: 'Prepared spells on Fight too',
        description:
          'Fight gets a Prepared spells list with Cast buttons and your slots at a glance. The Spells tab stays for fixing slots and choosing.',
      },
      {
        key: 'turn',
        label: 'Fight sorted by your turn',
        description:
          'Fight becomes one list of everything you can do, grouped by what it costs: Action, Bonus action, Reaction. Attacks, limited uses and spells together.',
      },
    ],
  }),
  question({
    key: 'skills',
    title: 'Skill checks',
    ask: 'The DM says “roll Perception”. Where do you find what to add?',
    variants: [
      {
        key: 'rest',
        label: 'On the Rest tab',
        description:
          'Your trained skills are a plain list under “Your numbers” on the Rest tab. Conditions don’t show on them.',
      },
      {
        key: 'tab',
        label: 'A Checks tab',
        description:
          'Its own tab: all 18 skills under their ability, trained and expert marked, passive scores, and a warning right on each skill a condition changes.',
      },
      {
        key: 'lookup',
        label: '“What do I add?” under your HP',
        description:
          'A bar under your HP on every tab opens a search: the most-rolled skills first, passive scores, the same condition warnings. Costs one line of the header.',
      },
    ],
  }),
  question({
    key: 'effects',
    title: 'Effects from the DM',
    ask: 'The DM poisoned you. Who takes it off your sheet?',
    variants: [
      {
        key: 'player',
        label: 'You end them',
        description:
          'Every effect has a “This ended” button with undo, the DM’s too. Fast, and the DM’s tracker can drift from your sheet.',
      },
      {
        key: 'dm',
        label: 'Only the DM ends theirs',
        description:
          'Effects from the DM are read-only and say when they end. They leave when the DM takes them off. You still end your own.',
      },
      {
        key: 'timed',
        label: 'You end the ones on your clock',
        description:
          'You end a DM effect that runs out on your own turn. Open-ended ones, like someone else’s concentration, stay with the DM.',
      },
    ],
  }),
] as const

export type DesignQuestion = (typeof DESIGN_QUESTIONS)[number]
export type DesignKey = DesignQuestion['key']
export type DesignOptions = {
  [Q in DesignQuestion as Q['key']]: Q['variants'][number]['key']
}

export const DEFAULT_DESIGN_OPTIONS = Object.fromEntries(
  DESIGN_QUESTIONS.map((entry) => [entry.key, entry.variants[0].key]),
) as DesignOptions

/**
 * The choices in something untrusted (the URL's search, the browser's storage): only the known
 * questions with a known variant survive.
 */
export function readDesignOptions(raw: unknown): Partial<DesignOptions> {
  if (!raw || typeof raw !== 'object') return {}
  const record = raw as Record<string, unknown>
  return Object.fromEntries(
    DESIGN_QUESTIONS.flatMap((entry) =>
      entry.variants.some((variant) => variant.key === record[entry.key])
        ? [[entry.key, record[entry.key]]]
        : [],
    ),
  )
}

/** The link wins over what this device remembered, which wins over the defaults. */
export function resolveDesignOptions(
  remembered: Partial<DesignOptions>,
  linked: Partial<DesignOptions>,
): DesignOptions {
  return { ...DEFAULT_DESIGN_OPTIONS, ...remembered, ...linked }
}

/** The search string that links to exactly this combination: `hp=sheet&spells=fight&…`. */
export function designOptionsQuery(options: DesignOptions): string {
  return DESIGN_QUESTIONS.map((entry) => `${entry.key}=${options[entry.key]}`).join('&')
}

// --- Effects: who ends them ----------------------------------------------------------------------

/**
 * An effect whose end the player sees for themselves, because it runs out on one of their own
 * turns. Read from the duration's wording until the DM's tracker sends it as a fact.
 */
export const endsOnYourTurn = (effect: Pick<PlayEffect, 'duration'>) =>
  /\b(start|end) of your (next )?turn\b/i.test(effect.duration)

/** Who takes an effect off the sheet under each variant. Your own effects are always yours. */
export function whoEnds(
  effect: Pick<PlayEffect, 'by' | 'duration'>,
  variant: DesignOptions['effects'],
): 'you' | 'dm' {
  if (effect.by === 'you' || variant === 'player') return 'you'
  return variant === 'timed' && endsOnYourTurn(effect) ? 'you' : 'dm'
}

// --- Spells: the Fight tab by turn ---------------------------------------------------------------

export const TURN_COSTS = [
  { key: 'action', title: 'Action', hint: 'One on your turn.' },
  { key: 'bonus', title: 'Bonus action', hint: 'One on your turn, on top of your action.' },
  { key: 'reaction', title: 'Reaction', hint: 'One a round, usually on someone else’s turn.' },
  { key: 'longer', title: 'Takes longer', hint: 'Not for the middle of a fight.' },
] as const

export type TurnCost = (typeof TURN_COSTS)[number]['key']

/** What something costs you in a round, from how its timing is written ("Bonus Action"). */
export function turnCost(when: string): TurnCost {
  const timing = when.trim().toLowerCase()
  if (timing.startsWith('bonus action')) return 'bonus'
  if (timing.startsWith('reaction')) return 'reaction'
  return timing.startsWith('action') ? 'action' : 'longer'
}

/** The things you can do, grouped by what they cost, in turn order. Empty groups are left out. */
export function groupByTurnCost<Entry extends { when: string }>(entries: readonly Entry[]) {
  return TURN_COSTS.flatMap((cost) => {
    const group = entries.filter((entry) => turnCost(entry.when) === cost.key)
    return group.length ? [{ ...cost, entries: group }] : []
  })
}
