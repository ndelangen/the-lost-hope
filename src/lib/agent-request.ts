import { z } from 'zod'

import type { CombatantValues, Encounter } from '#/lib/encounter'

/**
 * A request the DM sends from a fight on localhost to a Claude session in the checkout (#168):
 * what the DM wants, and the state of the fight it is about. The dev server writes it to
 * `output/agent-requests/`, where the session reads it. It never leaves the DM's machine.
 *
 * The request names records by ref, so the reader looks the stat blocks up in the data. `values`
 * are the fight's own numbers (the DM's overrides, damage, spent uses, conditions, effects), in the
 * encounter's stored shape; a value the record already has is absent.
 */

const RecordRef = z.strictObject({
  ref: z.enum(['pc', 'npc', 'beast', 'scene']),
  key: z.string().min(1),
})

const RequestCombatant = z.strictObject({
  /** The fight's id for this combatant, which effects and turns refer to. */
  id: z.string().min(1),
  name: z.string().min(1),
  /** What the table calls a creature: A, B, … */
  letter: z.string().optional(),
  /** The campaign record behind it. A placeholder has none. */
  record: RecordRef.optional(),
  /** Max HP and AC the record gives it, to compare the fight's values with. */
  start: z.strictObject({ maxHp: z.number().optional(), ac: z.number().optional() }).optional(),
  values: z.record(z.string(), z.unknown()).optional(),
})

export const AgentRequest = z.strictObject({
  requestVersion: z.literal(1),
  sentAt: z.string().min(1),
  /** What the DM asks for, in their words. */
  note: z.string().trim().min(1).max(4000),
  /** The page it was sent from. */
  page: z.string(),
  scene: z.strictObject({ ref: z.literal('scene'), key: z.string(), name: z.string() }).optional(),
  /** Whether the whole fight is attached, or only the combatant the DM had open. */
  about: z.enum(['fight', 'combatant']),
  round: z.number().int().positive(),
  /** Whose turn it is, by combatant id. */
  active: z.string().optional(),
  combatants: z.array(RequestCombatant),
})

export type AgentRequest = z.infer<typeof AgentRequest>

/** Where the dev server takes requests. */
export const AGENT_REQUEST_ENDPOINT = '/__dm/requests'

/** A combatant as the fight shows it, ready for the request. */
export type CombatantFacts = {
  id: string
  name: string
  letter?: string
  start?: { maxHp?: number; ac?: number }
}

export type RequestScope = { about: 'fight' } | { about: 'combatant'; id: string }

/** The request for this fight: everyone in it, or only one combatant. */
export function buildAgentRequest({
  encounter,
  facts,
  scope,
  note,
  page,
  sceneName,
  sentAt,
}: {
  encounter: Encounter
  facts: readonly CombatantFacts[]
  scope: RequestScope
  note: string
  page: string
  sceneName: string | undefined
  sentAt: string
}): AgentRequest {
  const byId = new Map(facts.map((fact) => [fact.id, fact]))
  const entries = encounter.roster.filter(
    (entry) => scope.about === 'fight' || entry.id === scope.id,
  )
  return {
    requestVersion: 1,
    sentAt,
    note: note.trim(),
    page,
    scene:
      encounter.scene && sceneName
        ? { ref: 'scene', key: encounter.scene.key, name: sceneName }
        : undefined,
    about: scope.about,
    round: encounter.round,
    active: encounter.active,
    combatants: entries.map((entry) => {
      const fact = byId.get(entry.id)
      return {
        id: entry.id,
        name: fact?.name ?? (entry.kind === 'placeholder' ? entry.label : entry.source.key),
        letter: fact?.letter,
        record:
          entry.kind === 'placeholder'
            ? undefined
            : { ref: entry.source.ref, key: entry.source.key },
        start: fact?.start,
        values: withoutEmpty(encounter.values[entry.id]),
      }
    }),
  }
}

/** The fight's values, or nothing when the DM has changed nothing. */
function withoutEmpty(values: CombatantValues | undefined) {
  if (!values) return undefined
  const kept = Object.fromEntries(
    Object.entries(values).filter(([, value]) =>
      Array.isArray(value) ? value.length > 0 : value !== undefined,
    ),
  )
  return Object.keys(kept).length > 0 ? kept : undefined
}

/** The file name a request is saved under: its time, sortable, safe on every filesystem. */
export function agentRequestFileName(sentAt: string) {
  return `${sentAt.replaceAll(':', '-')}.json`
}
