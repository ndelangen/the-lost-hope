import { z } from 'zod'

import type { EntityRef } from '#/definitions/kind'
import type { Condition } from '#/lib/rules'

import {
  CombatFields,
  applyTurnBoundary,
  applyEffectTo,
  endConcentrationEffects,
  replaceable,
  makeCondition,
  recordDeathSave,
  recordEffectSave,
  removeConditionFrom,
  removeEffectFrom,
  type DurationChoice,
  type EffectApplication,
  type TurnNote,
} from './encounter-combat'

/**
 * Browser-local encounter tracking. The DM prepares several encounters; each owns its roster, turn
 * order, and the live values of its combatants. The campaign record supplies starting values;
 * values the DM changes during play are saved on the encounter and take precedence until reset.
 */

const CreatureRef = z.strictObject({ ref: z.enum(['npc', 'beast']), key: z.string().min(1) })
const PcRef = z.strictObject({ ref: z.literal('pc'), key: z.string().min(1) })

const RosterEntry = z.discriminatedUnion('kind', [
  z.strictObject({
    id: z.string(),
    kind: z.literal('creature'),
    source: CreatureRef,
    copy: z.number().int().positive(),
    /**
     * What the table calls this creature ("B is down"), given when it joins and kept however the
     * turn order changes. No two creatures in a fight share one.
     */
    letter: z.string().regex(/^[A-Z]{1,2}$/),
  }),
  z.strictObject({ id: z.string(), kind: z.literal('pc'), source: PcRef }),
  z.strictObject({ id: z.string(), kind: z.literal('placeholder'), label: z.string().min(1) }),
])

const CombatantValues = z.strictObject({
  hp: z.number().int().nonnegative().optional(),
  maxHp: z.number().int().positive().optional(),
  ac: z.number().int().nonnegative().optional(),
  /** Temporary hit points, which damage uses up first. */
  temp: z.number().int().positive().optional(),
  /** Exhaustion level, 1 to 6. Absent when not exhausted. */
  exhaustion: z.number().int().min(1).max(6).optional(),
  /** Heroic Inspiration, held until spent. */
  inspiration: z.boolean().optional(),
  uses: z.record(z.string(), z.number().int().nonnegative()).optional(),
  maxUses: z.record(z.string(), z.number().int().nonnegative()).optional(),
  ...CombatFields,
})

const Encounter = z.strictObject({
  /** The scene the fight was loaded from, whose notes and fights the encounter shows. */
  scene: z.strictObject({ ref: z.literal('scene'), key: z.string().min(1) }).optional(),
  roster: z.array(RosterEntry),
  active: z.string().optional(),
  round: z.number().int().positive(),
  /** Live values per combatant in this encounter, keyed by roster entry id. */
  values: z.record(z.string(), CombatantValues),
  /** How many times each prepared group was brought in, by `fightKey`. */
  joined: z.record(z.string(), z.number().int().positive()),
})

export type CreatureRef = EntityRef<'npc'> | EntityRef<'beast'>
export type RosterEntry = z.infer<typeof RosterEntry>
export type CombatantValues = z.infer<typeof CombatantValues>
export type Encounter = z.infer<typeof Encounter>

export const ENCOUNTER_STORAGE_KEY = 'lost-hope:dm-encounter'

export const LEGENDARY_POOL = 'legendary'

/** The fight with nobody in it. */
export function emptyEncounter(): Encounter {
  return { roster: [], active: undefined, round: 1, values: {}, joined: {} }
}

/** Read the saved fight, discarding anything that no longer matches the current shape. */
export function parseEncounter(raw: string | null): Encounter {
  if (!raw) return emptyEncounter()
  try {
    const parsed = Encounter.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : emptyEncounter()
  } catch {
    return emptyEncounter()
  }
}

/** Whether anyone is in the fight. */
export function isRunning(encounter: Encounter) {
  return encounter.roster.length > 0
}

/** The records in the fight, in turn order, each once: the PCs and the creatures they face. */
export function fightRecords(encounter: Encounter): Array<EntityRef<'pc'> | CreatureRef> {
  const seen = new Set<string>()
  return encounter.roster.flatMap((entry) => {
    if (entry.kind === 'placeholder') return []
    const id = `${entry.source.ref}:${entry.source.key}`
    if (seen.has(id)) return []
    seen.add(id)
    return [entry.source]
  })
}

// --- Roster -------------------------------------------------------------------------------------

function sameSource(entry: RosterEntry, source: CreatureRef) {
  return (
    entry.kind === 'creature' && entry.source.ref === source.ref && entry.source.key === source.key
  )
}

/** A, B, … Z, then AA, AB, … for the n-th letter, counted from 0. */
export function letterAt(index: number): string {
  const letter = String.fromCharCode(65 + (index % 26))
  return index < 26 ? letter : letterAt(Math.floor(index / 26) - 1) + letter
}

/** The creature that already carries a letter in this fight, if any. */
export function letterHolder(encounter: Encounter, letter: string) {
  return encounter.roster.find((entry) => entry.kind === 'creature' && entry.letter === letter)
}

/** The first letter no creature in the fight carries. */
function freeLetter(encounter: Encounter) {
  let index = 0
  while (letterHolder(encounter, letterAt(index))) index += 1
  return letterAt(index)
}

/** Why a letter typed for a creature can't be used, or nothing when it can. */
export function letterProblem(encounter: Encounter, id: string, letter: string) {
  if (!/^[A-Z]{1,2}$/.test(letter)) return 'One or two letters, A to Z'
  const holder = letterHolder(encounter, letter)
  if (holder && holder.id !== id) return `${letter} is taken`
  return undefined
}

/** Give a creature another letter by hand. A letter another creature carries is refused. */
export function setLetter(encounter: Encounter, id: string, typed: string): Encounter {
  const letter = typed.trim().toUpperCase()
  if (letterProblem(encounter, id, letter)) return encounter
  return {
    ...encounter,
    roster: encounter.roster.map((entry) =>
      entry.id === id && entry.kind === 'creature' ? { ...entry, letter } : entry,
    ),
  }
}

/**
 * Add a creature as its own combatant, with the first letter free in the fight. Copies of one
 * record take the lowest free copy number, so names stay short after a copy is removed.
 */
export function addCreature(encounter: Encounter, source: CreatureRef): Encounter {
  const taken = new Set(
    encounter.roster.flatMap((entry) =>
      entry.kind === 'creature' && sameSource(entry, source) ? [entry.copy] : [],
    ),
  )
  let copy = 1
  while (taken.has(copy)) copy += 1
  return appendEntry(encounter, {
    id: `${source.ref}:${source.key}:${copy}`,
    kind: 'creature',
    source: { ref: source.ref, key: source.key },
    copy,
    letter: freeLetter(encounter),
  })
}

/** When creatures that join a running fight take their turns. */
export type Arrival = 'next' | 'end'

/**
 * Creatures and PCs join a running fight together: at the end of the round, or right after the current
 * turn. Before the fight has a current turn, they simply join the end of the order.
 */
export function bringIn(
  encounter: Encounter,
  creatures: readonly CreatureRef[],
  arrival: Arrival = 'end',
  pcs: readonly EntityRef<'pc'>[] = [],
): Encounter {
  const added = addParty(creatures.reduce<Encounter>(addCreature, encounter), pcs)
  const at = encounter.roster.findIndex((entry) => entry.id === encounter.active) + 1
  if (arrival === 'end' || at === 0) return added
  const newcomers = added.roster.slice(encounter.roster.length)
  return { ...added, roster: encounter.roster.toSpliced(at, 0, ...newcomers) }
}

/** Tells a scene's prepared groups apart across scenes. */
export function fightKey(scene: EntityRef<'scene'>, title: string) {
  return `${scene.key}:${title}`
}

/** What a scene tells the encounter to load: its starting enemies, or one prepared group. */
export type Preset = {
  scene: EntityRef<'scene'>
  /** The title of the prepared group's beat. None for the scene's starting enemies. */
  fight?: string
  creatures: readonly CreatureRef[]
}

/**
 * Load a preset. Adding brings its creatures into the running fight. Replacing discards the
 * running fight and starts this one fresh: the PCs stay, with their HP and conditions, and
 * everyone else leaves.
 */
export function loadPreset(
  encounter: Encounter,
  preset: Preset,
  mode: 'add' | 'replace',
  arrival: Arrival = 'end',
): Encounter {
  const base =
    mode === 'add'
      ? { ...encounter, scene: encounter.scene ?? sceneRef(preset.scene) }
      : replaceWith(encounter, preset.scene)
  const loaded = bringIn(base, preset.creatures, mode === 'add' ? arrival : 'end')
  if (!preset.fight) return loaded
  const key = fightKey(preset.scene, preset.fight)
  return { ...loaded, joined: { ...loaded.joined, [key]: (loaded.joined[key] ?? 0) + 1 } }
}

function sceneRef(scene: EntityRef<'scene'>) {
  return { ref: 'scene' as const, key: scene.key }
}

function replaceWith(encounter: Encounter, scene: EntityRef<'scene'>): Encounter {
  const roster = encounter.roster.filter((entry) => entry.kind !== 'creature')
  const ids = new Set(roster.map(({ id }) => id))
  return {
    ...emptyEncounter(),
    scene: sceneRef(scene),
    roster,
    active: roster[0]?.id,
    values: Object.fromEntries(Object.entries(encounter.values).filter(([id]) => ids.has(id))),
  }
}

export function addPc(encounter: Encounter, source: EntityRef<'pc'>): Encounter {
  const id = `pc:${source.key}`
  if (encounter.roster.some((entry) => entry.id === id)) return encounter
  return appendEntry(encounter, { id, kind: 'pc', source: { ref: 'pc', key: source.key } })
}

export function addPlaceholder(encounter: Encounter, label: string): Encounter {
  const trimmed = label.trim()
  if (!trimmed) return encounter
  const ids = new Set(encounter.roster.map((entry) => entry.id))
  let index = 1
  while (ids.has(`placeholder:${index}`)) index += 1
  return appendEntry(encounter, { id: `placeholder:${index}`, kind: 'placeholder', label: trimmed })
}

function appendEntry(encounter: Encounter, entry: RosterEntry): Encounter {
  return {
    ...encounter,
    roster: [...encounter.roster, entry],
    active: encounter.active ?? entry.id,
  }
}

export function removeCombatant(encounter: Encounter, id: string): Encounter {
  const index = encounter.roster.findIndex((entry) => entry.id === id)
  if (index < 0) return encounter
  const roster = encounter.roster.toSpliced(index, 1)
  const active = encounter.active === id ? (roster[index] ?? roster[0])?.id : encounter.active
  // A caster who leaves the fight stops concentrating, which ends what it was holding.
  const { [id]: _removed, ...values } = setConcentration(encounter, id, undefined).values
  return { ...encounter, roster, active, values }
}

/** Move a combatant within the initiative order. The active combatant stays active. */
export function moveCombatant(encounter: Encounter, id: string, toIndex: number): Encounter {
  const from = encounter.roster.findIndex((entry) => entry.id === id)
  if (from < 0) return encounter
  const target = Math.max(0, Math.min(encounter.roster.length - 1, toIndex))
  if (target === from) return encounter
  const roster = encounter.roster.toSpliced(from, 1)
  roster.splice(target, 0, encounter.roster[from]!)
  return { ...encounter, roster }
}

/**
 * Advance or rewind the turn. Wrapping past the last entry advances the round. Combatants that are
 * out of the fight are skipped. Turn navigation changes only the active entry and round.
 */
export function stepTurn(
  encounter: Encounter,
  step: 1 | -1,
  isOut: (id: string) => boolean = () => false,
): Encounter {
  const { roster } = encounter
  if (roster.length === 0) return encounter
  let index = Math.max(
    0,
    roster.findIndex((entry) => entry.id === encounter.active),
  )
  let round = encounter.round
  for (let tried = 0; tried < roster.length; tried += 1) {
    const next = index + step
    if (next < 0 && round === 1)
      return tried === 0 ? encounter : { ...encounter, round, active: roster[index]!.id }
    if (next < 0) round -= 1
    if (next >= roster.length) round += 1
    index = (next + roster.length) % roster.length
    if (!isOut(roster[index]!.id)) break
  }
  return { ...encounter, round, active: roster[index]!.id }
}

/**
 * Move to the next turn and apply what happens at the boundary: conditions expire, save-ends
 * conditions prompt a save, and the starting creature's legendary actions refill.
 */
export function advanceTurn(
  encounter: Encounter,
  {
    isOut = () => false,
    legendaryUses = () => undefined,
  }: {
    isOut?: (id: string) => boolean
    legendaryUses?: (id: string) => number | undefined
  } = {},
): { encounter: Encounter; notes: TurnNote[] } {
  const moved = stepTurn(encounter, 1, isOut)
  if (moved === encounter || !moved.active) return { encounter: moved, notes: [] }
  // A skipped combatant's turn still passes: what lasts until its turn starts or ends expires.
  const turns = [...skippedTurns(encounter, moved), { id: moved.active, round: moved.round }]
  let previous = { id: encounter.active, round: encounter.round }
  let values = encounter.values
  const notes: TurnNote[] = []
  for (const turn of turns) {
    const final = turn.id === moved.active && turn.round === moved.round
    const boundary = applyTurnBoundary(values, {
      ending: previous.id,
      starting: turn.id,
      endingRound: previous.round,
      startingRound: turn.round,
      legendaryUses: final ? legendaryUses(turn.id) : undefined,
      legendaryPool: LEGENDARY_POOL,
    })
    values = boundary.values
    const skipped = previous.id !== encounter.active
    // A combatant that is out of the fight makes no repeat saves.
    notes.push(
      ...boundary.notes.filter(
        (note) =>
          !skipped ||
          !(note.kind === 'effect-save' || note.kind === 'save-to-end') ||
          note.combatant !== previous.id,
      ),
    )
    previous = turn
  }
  return { encounter: { ...moved, values }, notes }
}

/** The turns `stepTurn` passed over between two positions in the order. */
function skippedTurns(from: Encounter, to: Encounter) {
  const { roster } = from
  let index = roster.findIndex((entry) => entry.id === from.active)
  if (index < 0) return []
  let round = from.round
  const skipped: { id: string; round: number }[] = []
  for (let step = 0; step < roster.length; step += 1) {
    index += 1
    if (index >= roster.length) {
      index = 0
      round += 1
    }
    const { id } = roster[index]!
    if (id === to.active && round === to.round) break
    skipped.push({ id, round })
  }
  return skipped
}

export function canStepBack(encounter: Encounter) {
  return encounter.round > 1 || encounter.roster[0]?.id !== encounter.active
}

/** Add each PC that is not already in the roster. */
export function addParty(encounter: Encounter, pcs: readonly EntityRef<'pc'>[]): Encounter {
  return pcs.reduce(addPc, encounter)
}

// --- Live values --------------------------------------------------------------------------------

export type LiveStats = { hp?: number; maxHp?: number; ac?: number; temp?: number }

/** Starting values from the creature's derived stat block. */
export type StartingStats = { maxHp?: number; ac?: number }

export function liveStats(start: StartingStats | undefined, saved: CombatantValues | undefined) {
  const maxHp = saved?.maxHp ?? start?.maxHp
  return {
    maxHp,
    hp: saved?.hp ?? maxHp,
    ac: saved?.ac ?? start?.ac,
    temp: saved?.temp,
  } satisfies LiveStats
}

/** What a caster's slots of one level are counted under, beside its abilities' uses. */
export const slotKey = (level: number) => `slot:${level}`

export type UseCount = { uses: number; maxUses: number }

/** Remaining and maximum uses for a limited ability or legendary pool, if it is limited. */
export function remainingUses(
  startingUses: number | undefined,
  saved: CombatantValues | undefined,
  key: string,
): UseCount | undefined {
  const maxUses = saved?.maxUses?.[key] ?? startingUses
  if (maxUses === undefined) return undefined
  return { maxUses, uses: saved?.uses?.[key] ?? maxUses }
}

function updateValues(
  encounter: Encounter,
  id: string,
  update: (values: CombatantValues) => CombatantValues,
): Encounter {
  return { ...encounter, values: { ...encounter.values, [id]: update(encounter.values[id] ?? {}) } }
}

export function setStat(
  encounter: Encounter,
  id: string,
  field: 'hp' | 'maxHp' | 'ac',
  value: number,
): Encounter {
  if (!Number.isInteger(value) || value < (field === 'maxHp' ? 1 : 0)) return encounter
  return updateValues(encounter, id, (values) => ({ ...values, [field]: value }))
}

/**
 * Apply damage (negative) or healing (positive). Damage uses up temporary hit points first;
 * healing stops at maximum HP.
 */
export function adjustHp(
  encounter: Encounter,
  id: string,
  start: StartingStats | undefined,
  delta: number,
): Encounter {
  const { hp, maxHp, temp = 0 } = liveStats(start, encounter.values[id])
  if (hp === undefined) return encounter
  const absorbed = delta < 0 ? Math.min(temp, -delta) : 0
  const ceiling = delta > 0 && maxHp !== undefined ? Math.max(hp, maxHp) : Infinity
  const shielded = absorbed ? setTemp(encounter, id, temp - absorbed) : encounter
  return setStat(shielded, id, 'hp', Math.max(0, Math.min(ceiling, hp + delta + absorbed)))
}

/** Set temporary hit points. They don't stack: a new amount replaces the old one. */
export function setTemp(encounter: Encounter, id: string, temp: number): Encounter {
  if (!Number.isInteger(temp) || temp < 0) return encounter
  return updateValues(encounter, id, ({ temp: _previous, ...values }) =>
    temp > 0 ? { ...values, temp } : values,
  )
}

export function setUses(
  encounter: Encounter,
  id: string,
  key: string,
  field: 'uses' | 'maxUses',
  value: number,
): Encounter {
  if (!Number.isInteger(value) || value < 0) return encounter
  return updateValues(encounter, id, (values) => ({
    ...values,
    [field]: { ...values[field], [key]: value },
  }))
}

export function spendUse(
  encounter: Encounter,
  id: string,
  key: string,
  count: UseCount,
): Encounter {
  return count.uses > 0 ? setUses(encounter, id, key, 'uses', count.uses - 1) : encounter
}

/** The DM marks an ability ready. Recharge is never automatic. */
export function recharge(
  encounter: Encounter,
  id: string,
  key: string,
  count: UseCount,
): Encounter {
  return setUses(encounter, id, key, 'uses', count.maxUses)
}

export function setExhaustion(encounter: Encounter, id: string, level: number): Encounter {
  const exhaustion = Math.max(0, Math.min(6, Math.trunc(level)))
  return updateValues(encounter, id, ({ exhaustion: _previous, ...values }) =>
    exhaustion > 0 ? { ...values, exhaustion } : values,
  )
}

export function setInspiration(encounter: Encounter, id: string, held: boolean): Encounter {
  return updateValues(encounter, id, ({ inspiration: _previous, ...values }) =>
    held ? { ...values, inspiration: true } : values,
  )
}

// --- Conditions, concentration, and 0 HP ---------------------------------------------------------

export function addCondition(
  encounter: Encounter,
  id: string,
  condition: Condition,
  duration: DurationChoice,
  conditionId: string,
): Encounter {
  const held = makeCondition(condition, duration, {
    id: conditionId,
    round: encounter.round,
    active: encounter.active,
  })
  return updateValues(encounter, id, (values) => ({
    ...values,
    conditions: [...replaceable(values, [condition]), held],
  }))
}

export function removeCondition(encounter: Encounter, id: string, conditionId: string): Encounter {
  return updateValues(encounter, id, (values) => removeConditionFrom(values, conditionId))
}

/**
 * Apply a spell or ability's effect to each target. `newId` gives each target's share its own id,
 * so one can end (a save succeeds) while the others hold.
 */
export function applyEffect(
  encounter: Encounter,
  targets: readonly string[],
  application: EffectApplication,
  newId: () => string,
): Encounter {
  return targets.reduce(
    (current, target) =>
      updateValues(current, target, (values) =>
        applyEffectTo(values, application, {
          id: newId(),
          target,
          round: current.round,
          active: current.active,
        }),
      ),
    encounter,
  )
}

export function removeEffect(encounter: Encounter, id: string, effectId: string): Encounter {
  return updateValues(encounter, id, (values) => removeEffectFrom(values, effectId))
}

/**
 * The target's repeat save against an effect: a success ends it or counts towards ending it, and
 * a failure counts towards its next stage, which `newId` names when it lands.
 */
export function recordSave(
  encounter: Encounter,
  id: string,
  effectId: string,
  result: 'saved' | 'failed',
  newId: () => string,
): Encounter {
  return updateValues(
    encounter,
    id,
    (values) =>
      recordEffectSave(values, effectId, result, {
        id: newId(),
        target: id,
        round: encounter.round,
        active: encounter.active,
      }).held,
  )
}

/**
 * Start or stop concentrating. Concentrating on a spell from the library (`spell`) ties it to the
 * effects of that casting: when the caster stops, or starts concentrating on anything else (a new
 * casting of the same spell too), those effects end on everyone.
 */
export function setConcentration(
  encounter: Encounter,
  id: string,
  on: string | undefined,
  spell?: EntityRef<'spell'>,
): Encounter {
  const previous = encounter.values[id]?.concentration?.spell
  const values = previous
    ? endConcentrationEffects(encounter.values, id, previous)
    : encounter.values
  return updateValues({ ...encounter, values }, id, ({ concentration: _previous, ...rest }) =>
    on === undefined ? rest : { ...rest, concentration: { on, ...(spell ? { spell } : {}) } },
  )
}

/** A PC drops to 0 HP and starts making death saves. */
export function startDying(encounter: Encounter, id: string): Encounter {
  return updateValues(encounter, id, ({ stable: _stable, dead: _dead, ...values }) => ({
    ...values,
    dying: { successes: 0, failures: 0 },
  }))
}

export function deathSave(
  encounter: Encounter,
  id: string,
  result: 'success' | 'failure',
  count = 1,
): Encounter {
  return updateValues(encounter, id, (values) => {
    if (!values.dying) return values
    const { saves, outcome } = recordDeathSave(values.dying, result, count)
    if (outcome === 'dead') return { ...values, dying: saves, dead: true }
    if (outcome === 'stable') return { ...values, dying: undefined, stable: true }
    return { ...values, dying: saves }
  })
}

/** Healing or the DM brings a PC back up: death saves reset. */
export function backUp(encounter: Encounter, id: string): Encounter {
  return updateValues(encounter, id, ({ dying: _d, stable: _s, dead: _x, ...values }) => values)
}

export function markDead(encounter: Encounter, id: string, dead: boolean): Encounter {
  return updateValues(encounter, id, ({ dying: _d, stable: _s, dead: _x, ...values }) =>
    dead ? { ...values, dead: true } : values,
  )
}

export function setInLair(encounter: Encounter, id: string, inLair: boolean): Encounter {
  return updateValues(encounter, id, ({ inLair: _previous, ...values }) =>
    inLair ? { ...values, inLair: true } : values,
  )
}

/** Record this round's lair action. */
export function recordLairAction(encounter: Encounter, id: string, key: string): Encounter {
  return updateValues(encounter, id, (values) => ({
    ...values,
    lastLairAction: { key, round: encounter.round },
  }))
}

/** Restore a combatant's starting values from the campaign record. */
export function resetCombatant(encounter: Encounter, id: string): Encounter {
  // Resetting a caster ends its concentration, and with it what it was holding on others.
  const { [id]: _reset, ...values } = setConcentration(encounter, id, undefined).values
  return { ...encounter, values }
}

/** Restore every combatant to full HP and uses. The roster and turn order stay. */
export function resetEncounter(encounter: Encounter): Encounter {
  return { ...encounter, values: {} }
}

// --- Display ------------------------------------------------------------------------------------

/** Number copies only when the roster holds several of one record, or a later copy remains. */
export function combatantName(entry: RosterEntry, roster: readonly RosterEntry[], name: string) {
  if (entry.kind !== 'creature') return name
  const copies = roster.filter((other) => sameSource(other, entry.source)).length
  return copies > 1 || entry.copy > 1 ? `${name} ${entry.copy}` : name
}
