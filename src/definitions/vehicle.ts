import { z } from 'zod'

import { Background, Content } from './content'
import { makeCreate } from './create'
import { EntityRefSchema, entityRefOf } from './kind'
import { MediaUrl, Portrait } from './media'
import { deriveSlug } from './slug'

/** What kind of vessel it is. Ships of one class share a hull, a size and their guns. */
export const VEHICLE_CLASSES = [
  'battle-cruiser',
  'flying-warship',
  'airship',
  'subship',
  'sailing-ship',
  'boat',
] as const

export type VehicleClass = (typeof VEHICLE_CLASSES)[number]

export const VEHICLE_CLASS_LABELS: Record<VehicleClass, string> = {
  'battle-cruiser': 'Battle-cruiser',
  'flying-warship': 'Flying warship',
  airship: 'Airship',
  subship: 'Subship',
  'sailing-ship': 'Sailing ship',
  boat: 'Boat',
}

export const VEHICLE_ELEMENTS = ['air', 'sea', 'underwater'] as const

export type VehicleElement = (typeof VEHICLE_ELEMENTS)[number]

export const VEHICLE_ELEMENT_LABELS: Record<VehicleElement, string> = {
  air: 'Air',
  sea: 'Sea',
  underwater: 'Underwater',
}

export const VEHICLE_STATUSES = ['under-construction', 'destroyed'] as const

export type VehicleStatus = (typeof VEHICLE_STATUSES)[number]

export const VEHICLE_STATUS_LABELS: Record<VehicleStatus, string> = {
  'under-construction': 'Under construction',
  destroyed: 'Destroyed',
}

const Metres = z.number().positive()

/** How big the vessel is, in metres: estimated from its deck maps and pictures where not stated. */
export const VehicleSize = z.strictObject({
  length: Metres.describe('Bow to stern, in metres'),
  beam: Metres.describe('Widest point of the hull, in metres'),
  height: Metres.optional().describe(
    'Keel to the top of the hull or tower, in metres, masts left out',
  ),
  decks: z.number().int().positive().describe('How many decks it has, mapped or not'),
})

export type VehicleSize = z.infer<typeof VehicleSize>

/** One kind of weapon the vessel carries, and where. */
export const VehicleWeapon = z.strictObject({
  count: z.number().int().positive(),
  weapon: z.string().trim().min(1).describe('What it is, e.g. `cannon` or `harpoon gun`'),
  ammunition: entityRefOf('item')
    .optional()
    .describe('The item it uses up one of with every shot, kept in the hold'),
  deck: entityRefOf('location')
    .optional()
    .describe('The deck it is mounted on, when that deck has a map'),
  mount: z
    .string()
    .trim()
    .min(1)
    .optional()
    .describe('Where it sits when that is not just a deck, e.g. `round side mounts, three a side`'),
})

export type VehicleWeapon = z.infer<typeof VehicleWeapon>

/** Drawing dimensions and model views supplement the vessel's size and armament. */
const VehicleArtReference = z.strictObject({
  from: entityRefOf('event').optional().describe('Event introducing a change of configuration'),
  model: MediaUrl.optional().describe('Scale model in binary glTF format, in metres'),
  estimatedHull: VehicleSize.pick({ length: true, beam: true })
    .optional()
    .describe('Drawing dimensions in metres when the vessel has no recorded size'),
  guide: Content,
  metres: z.record(z.string().trim().min(1), Metres),
  views: z.array(Portrait).min(1),
})

/** How many people it carries. */
export const VehicleCapacity = z.strictObject({
  crew: z.number().int().positive().optional().describe('The crew it needs to sail'),
  people: z
    .number()
    .int()
    .positive()
    .optional()
    .describe('Everyone it carries comfortably, crew included'),
  packed: z
    .number()
    .int()
    .positive()
    .optional()
    .describe('Everyone it carries when packed, crew included'),
})

const ShipSector = z.strictObject({
  name: z.string().trim().min(1),
  escapePods: z.boolean().describe('Whether this sector has a way off the ship'),
})

/** A vessel's layout, in slices from bow to stern, each with a port and a starboard sector. */
export const ShipHull = z
  .strictObject({
    port: z.array(ShipSector).min(1).describe('Port sectors, from bow to stern'),
    starboard: z.array(ShipSector).min(1).describe('Starboard sectors, from bow to stern'),
  })
  .refine((hull) => hull.port.length === hull.starboard.length, {
    message: 'Port and starboard need the same number of sectors',
  })

export type ShipHull = z.infer<typeof ShipHull>

/**
 * A ship, airship or boat. The vehicle owns what it is: its class, size, guns, who owns and
 * commands it. Its decks are locations that point at it with `aboard`, and events happen there.
 */
export const Vehicle = deriveSlug(
  z.strictObject({
    name: z.string().trim().min(1).describe('The name painted on the hull'),
    avatar: MediaUrl.optional().describe('The square picture of the whole vessel'),
    icon: z.string().describe('A unique icon-catalog id for this vehicle, e.g. `gi/GiGalleon`'),
    class: z.enum(VEHICLE_CLASSES),
    travels: z
      .array(z.enum(VEHICLE_ELEMENTS))
      .min(1)
      .describe('Where it can go: through the air, on the sea, under it'),
    size: VehicleSize.optional(),
    armament: z.array(VehicleWeapon).default([]),
    capacity: VehicleCapacity.optional(),
    captain: EntityRefSchema.optional().describe('Who commands it aboard'),
    owner: EntityRefSchema.nullable().describe('Who owns it, or null when that is unknown'),
    controlledBy: EntityRefSchema.optional().describe(
      'Who holds it when that is not its owner, such as a crew that seized it',
    ),
    builtBy: EntityRefSchema.optional().describe('Who built it'),
    status: z
      .enum(VEHICLE_STATUSES)
      .optional()
      .describe('Whether it is not sailing yet or no longer exists; absent when in service'),
    hull: ShipHull.optional().describe('Its sectors, for fights aboard it'),
    artReference: VehicleArtReference.optional().describe(
      'DM drawing guide for this configuration',
    ),
    notes: Content.optional().describe('What it looks like and anything with no better field'),
    background: Background,
  }),
)

export const create = makeCreate(Vehicle)

export type Vehicle = z.infer<typeof Vehicle>
