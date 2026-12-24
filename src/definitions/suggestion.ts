import { z } from 'zod'

import { Content } from './content'
import { makeCreate } from './create'
import { entityRefOf } from './kind'

/** How much a suggestion matters, most pressing first. */
export const SUGGESTION_KINDS = ['choice', 'check', 'idea'] as const

const SuggestionOption = z.strictObject({
  label: z.string().min(1).max(80),
  /** What picking it does for the character, in one or two sentences. */
  about: Content.optional(),
  /** The one we would pick. At most one per suggestion. */
  recommended: z.literal(true).optional(),
})

/** One thing the player may want to change or settle about their character. */
const Suggestion = z.strictObject({
  key: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  /**
   * `choice`: the rules give a choice that was never made. `check`: something doesn't add up and
   * only the player knows. `idea`: it works, but something else may play better.
   */
  kind: z.enum(SUGGESTION_KINDS),
  title: z.string().min(1).max(120),
  /** Why it comes up and what it changes at the table. */
  text: Content,
  /** Answers to tap. The player can always write their own instead. */
  options: z
    .array(SuggestionOption)
    .refine(
      (options) => new Set(options.map(({ label }) => label)).size === options.length,
      'Two options share a label',
    )
    .refine(
      (options) => options.filter((option) => option.recommended).length <= 1,
      'Recommend one option at most',
    )
    .default([]),
  /** Our answer to what the player wrote. Adding it opens the suggestion again for them. */
  reply: Content.optional(),
})
export type Suggestion = z.output<typeof Suggestion>

/**
 * What we would like one player to look at in their character. It is a conversation, not canon:
 * an entry goes away once the player has answered and the build is changed.
 */
const CharacterSuggestions = z.strictObject({
  pc: entityRefOf('pc'),
  suggestions: z
    .array(Suggestion)
    .refine(
      (all) => new Set(all.map(({ key }) => key)).size === all.length,
      'Two suggestions share a key',
    ),
})
export type CharacterSuggestions = z.output<typeof CharacterSuggestions>

export const create = makeCreate(CharacterSuggestions)
