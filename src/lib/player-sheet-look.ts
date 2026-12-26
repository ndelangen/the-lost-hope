import type { ClassKey } from '#/definitions/character-class'

/**
 * How a character's sheet looks: what it is made of comes from their classes. The class with the
 * most levels gives the sheet its ground and its metal, and the craft that class belongs to gives
 * its corners, the face of the name, the pattern of its ornament and the hand its motion has. A
 * second class shows as an inlay. Colour keeps meaning what a thing does, so a look never touches
 * the colours of damage, healing and the rest.
 */
export const CRAFTS = ['forged', 'sworn', 'occult', 'sly'] as const

export type Craft = (typeof CRAFTS)[number]

/** The craft of every class: a class without one doesn't compile. */
export const CRAFT_OF: Record<ClassKey, Craft> = {
  artificer: 'forged',
  barbarian: 'forged',
  fighter: 'forged',
  cleric: 'sworn',
  druid: 'sworn',
  monk: 'sworn',
  paladin: 'sworn',
  sorcerer: 'occult',
  warlock: 'occult',
  wizard: 'occult',
  bard: 'sly',
  ranger: 'sly',
  rogue: 'sly',
}

export type SheetLook = {
  /** `plain` is the ledger as it comes, for a character whose classes aren't known. */
  craft: Craft | 'plain'
  /** The class the ground and the metal come from. */
  class?: ClassKey
  /** A second class, as a hairline of its metal inside the first. */
  inlay?: ClassKey
}

export const PLAIN_LOOK: SheetLook = { craft: 'plain' }

/**
 * The look of a character with these class levels. The most levels win; on a tie, the class the
 * build names first. A level that isn't known counts as none.
 */
export function sheetLook(
  classes: readonly { class: ClassKey; level?: number }[] | undefined,
): SheetLook {
  if (!classes?.length) return PLAIN_LOOK
  const [first, second] = classes
    .map((entry, order) => ({ ...entry, order }))
    .toSorted((left, right) => (right.level ?? 0) - (left.level ?? 0) || left.order - right.order)
  if (!first) return PLAIN_LOOK
  return {
    craft: CRAFT_OF[first.class],
    class: first.class,
    ...(second ? { inlay: second.class } : {}),
  }
}

/** A look read back from something untrusted (the browser's storage): anything unknown is plain. */
export function readLook(raw: unknown): SheetLook {
  if (!raw || typeof raw !== 'object') return PLAIN_LOOK
  const { class: main, inlay } = raw as Record<string, unknown>
  const known = (value: unknown): value is ClassKey =>
    typeof value === 'string' && Object.hasOwn(CRAFT_OF, value)
  if (!known(main)) return PLAIN_LOOK
  return { craft: CRAFT_OF[main], class: main, ...(known(inlay) ? { inlay } : {}) }
}
