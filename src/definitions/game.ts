import { z } from 'zod'

import { Background, Content } from './content'
import { makeCreate } from './create'
import { entityRefOf } from './kind'
import { deriveSlug } from './slug'

/**
 * A betting game someone runs at a table, such as the Fiddler's games. The game owns its rules as
 * players learn them, how the house plays it, and what it costs a player in the long run. Who
 * played it, and what they won or lost, is owned by the events.
 */
export const Game = deriveSlug(
  z.strictObject({
    name: z.string().trim().min(1).describe('What the table calls the game, e.g. `Twenty-One`'),
    dealers: z
      .array(entityRefOf('npc'))
      .min(1)
      .describe('Who runs the game: the house the players bet against'),
    playedWith: entityRefOf('item')
      .optional()
      .describe('The item the game is played with, when it needs one, e.g. a deck'),
    summary: z
      .string()
      .trim()
      .min(1)
      .describe('The game in one sentence, as a player would say it'),
    rules: Content.describe('How a round goes, one paragraph per step, as players learn it'),
    houseEdge: z
      .number()
      .optional()
      .describe(
        'DM only: the percent of every bet the house keeps on average when players play well. Negative when players come out ahead. Omit when the stakes are not gold.',
      ),
    dealing: Content.optional().describe(
      'DM only: how the house plays its part, and what the DM needs to run the table',
    ),
    background: Background,
  }),
)

export const create = makeCreate(Game)

export type Game = z.infer<typeof Game>
