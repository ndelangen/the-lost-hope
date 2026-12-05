import { z } from 'zod'

import { ClassKey } from './character-class'
import { Background, Content } from './content'
import { makeCreate } from './create'
import { entityRefOf } from './kind'
import { DEFAULT_AVATAR, MediaUrl, Portrait } from './media'
import { Membership } from './organization'
import { deriveSlug } from './slug'
import { PcStatBlock } from './stat-block'

const PC_STATUSES = ['active', 'retired', 'occasional'] as const

const PreviousPortrait = Portrait.extend({
  until: z
    .number()
    .int()
    .positive()
    .optional()
    .describe(
      'Last campaign day this portrait showed the character. Event marks on or before that day use it.',
    ),
})

export type PreviousPortrait = z.infer<typeof PreviousPortrait>

/** Levels in one class, and the subclass taken in it. */
const PcClass = z.strictObject({
  class: ClassKey,
  subclass: z
    .string()
    .trim()
    .min(1)
    .optional()
    .describe('Subclass / archetype, e.g. "Great Old One Patron"'),
  level: z
    .number()
    .int()
    .min(1)
    .max(20)
    .optional()
    .describe('Levels in this class; left out while nobody knows it'),
})

export type PcClass = z.infer<typeof PcClass>

/**
 * A creature a PC keeps or summons. A creature of the campaign (Wolfie) is its own record with its
 * own stat block. A library creature (a steed, a familiar, a steel defender) has numbers that
 * follow its PC: the spell that summons it, or the class whose feature gives it, says how.
 */
export const Companion = z.union([
  z
    .strictObject({ beast: entityRefOf('beast').describe('e.g. `refs.beasts.wolfie`') })
    .describe('A creature of the campaign with its own stat block'),
  z
    .strictObject({
      creature: entityRefOf('monster').describe(
        'The library creature, e.g. `libraryRefs.monsters.steel_defender`',
      ),
      publication: entityRefOf('publication').describe('Which printing of it the PC uses'),
      name: z.string().trim().min(1).optional().describe('What the PC calls it, e.g. `Bolt`'),
      options: z
        .array(z.string().min(1))
        .optional()
        .describe('Keys of the options or form it has, e.g. `land` for a Beast of the Land'),
      spell: entityRefOf('spell')
        .optional()
        .describe('The spell on the build that summons it; its casting class gives the numbers'),
      class: ClassKey.optional().describe(
        'The class whose feature gives it, when no spell does: its level and casting are that class’s',
      ),
    })
    .refine(
      (companion) => (companion.spell === undefined) !== (companion.class === undefined),
      'Say what gives the companion: the `spell` that summons it, or the `class` whose feature does',
    ),
])

export type Companion = z.infer<typeof Companion>

type Build = {
  classes?: readonly PcClass[]
  level?: number
  companions?: readonly Companion[]
  stats?: { spells?: readonly { spell: { key: string }; class: ClassKey }[] }
}

/**
 * Class levels have one owner: each class's own, or the character level while a multiclass split
 * is unknown. Spells and companions name classes and spells the build has.
 */
function checkBuild(pc: Build, context: z.RefinementCtx) {
  const classes = pc.classes ?? []
  const taken = new Set(classes.map((entry) => entry.class))
  if (taken.size !== classes.length)
    context.addIssue({ code: 'custom', message: 'A class is listed twice' })
  const known = classes.flatMap((entry) => (entry.level ? [entry.level] : []))
  if (pc.level !== undefined) {
    if (classes.length === 1)
      context.addIssue({ code: 'custom', message: 'Give a single class its level on the class' })
    else if (classes.length > 0 && known.length === classes.length)
      context.addIssue({
        code: 'custom',
        message: 'Leave out `level` when every class has its own: it is their sum',
      })
    else if (
      known.reduce((sum, level) => sum + level, 0) + classes.length - known.length >
      pc.level
    )
      context.addIssue({ code: 'custom', message: 'The class levels add up to more than `level`' })
  }
  const spells = new Set((pc.stats?.spells ?? []).map((entry) => entry.spell.key))
  for (const entry of pc.stats?.spells ?? [])
    if (!taken.has(entry.class))
      context.addIssue({
        code: 'custom',
        message: `${entry.spell.key} is cast as a ${entry.class}, a class the PC doesn't have`,
      })
  for (const companion of pc.companions ?? []) {
    if ('beast' in companion) continue
    if (companion.spell && !spells.has(companion.spell.key))
      context.addIssue({
        code: 'custom',
        message: `${companion.creature.key} is summoned by ${companion.spell.key}, which is not on the build`,
      })
    if (companion.class && !taken.has(companion.class))
      context.addIssue({
        code: 'custom',
        message: `${companion.creature.key} comes from ${companion.class}, a class the PC doesn't have`,
      })
  }
}

export const PC = deriveSlug(
  z
    .strictObject({
      name: z.string().describe('The character name of the PC'),
      player: z.string().describe('The player name of the PC'),
      url: z.string().optional().default('').describe('The URL of the character sheet'),
      avatar: MediaUrl.default(DEFAULT_AVATAR).describe('The avatar of the PC'),
      previousPortraits: z
        .array(PreviousPortrait)
        .optional()
        .describe('Earlier portraits, ordered from newest to oldest'),
      status: z.enum(PC_STATUSES).describe('The status of the PC'),
      // Mechanical facts (source of truth) — never restated in prose; stat line derives from these.
      species: z.string().optional().describe('Species/ancestry, e.g. "Human"'),
      height: z.number().positive().optional().describe('How tall they stand, in metres'),
      classes: z
        .array(PcClass)
        .min(1)
        .optional()
        .describe('Classes in the order taken: the first is the class the character started in'),
      level: z
        .number()
        .int()
        .positive()
        .optional()
        .describe(
          'Character level, only for a multiclass whose split is not known; otherwise it is the sum of the class levels',
        ),
      languages: z
        .array(z.string())
        .optional()
        .describe("Languages the character speaks, e.g. ['Common', 'Elvish']"),
      notes: Content.optional().describe('Short narrative flavor — NOT the stat line'),
      memberships: z.array(Membership).optional(),
      secretMemberships: z
        .array(Membership)
        .optional()
        .describe('DM only: memberships the party has not discovered'),
      companions: z
        .array(Companion)
        .min(1)
        .optional()
        .describe(
          'DM only: creatures the character keeps or summons whose numbers follow theirs, e.g. a steel defender',
        ),
      stats: PcStatBlock.optional().describe(
        'DM only: the character sheet as a stat block, so the encounter runs the PC like any creature',
      ),
      background: Background,
    })
    .superRefine(checkBuild),
)

export const create = makeCreate(PC)

export type PC = z.infer<typeof PC>
