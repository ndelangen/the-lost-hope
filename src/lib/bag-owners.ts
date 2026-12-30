import type { Vehicle } from '#/definitions/vehicle'

import type { LoggedEntry } from './bag-log'

/**
 * Whose bag it is, as one id: a PC's campaign key, or a ship's as `vehicle:little_purple`. The
 * store keeps the two apart (sheets and holds); the DM's bags page and the player's sheet treat them alike.
 */

const SHIP = 'vehicle:'

export const shipOwner = (vehicle: string) => `${SHIP}${vehicle}`

/**
 * The DM's holding area: where things wait that the DM took out of a bag, until they go to another
 * bag or are removed for good. The store keeps it as a hold under a key no vehicle has, so it is
 * the same on every device of the DM's. It is nobody's bag: no page for players lists it.
 */
const HOLDING_VEHICLE = 'dm_holding'
export const DM_HOLDING = shipOwner(HOLDING_VEHICLE)
export const DM_HOLDING_OWNER: BagOwner = {
  key: DM_HOLDING,
  name: 'Holding area',
  short: 'your holding area',
  ship: true,
}

/** The stored holds that are a ship's: every one but the DM's holding area. */
export const shipHolds = <Hold extends { vehicle: string }>(holds: readonly Hold[]): Hold[] =>
  holds.filter((hold) => hold.vehicle !== HOLDING_VEHICLE)
export const isShip = (owner: string) => owner.startsWith(SHIP)
/** The vehicle's campaign key behind a ship's id. */
export const vehicleOf = (owner: string) => owner.slice(SHIP.length)

export type BagOwner = {
  key: string
  name: string
  /** What a sentence calls them: "Cassian", "Little Purple". */
  short: string
  avatar?: string
  /** It is a ship's hold. */
  ship?: true
}

/** The party's own ships in service, each with a hold to keep things in. */
export const partyShips = (vehicles: Readonly<Record<string, Vehicle>>): BagOwner[] =>
  Object.entries(vehicles)
    .filter(
      ([, { owner, status }]) =>
        !status && owner?.ref === 'organization' && owner.key === 'beasts_and_dwarf',
    )
    .map(([key, { name, avatar }]) => ({
      key: shipOwner(key),
      name,
      short: name,
      ...(avatar ? { avatar } : {}),
      ship: true as const,
    }))

export const pcOwner = ({
  key,
  name,
  avatar,
}: {
  key: string
  name: string
  avatar?: string
}): BagOwner => ({
  key,
  name,
  short: name.split(' ')[0] ?? name,
  ...(avatar ? { avatar } : {}),
})

type Stored = Omit<LoggedEntry, 'owner' | 'other'> & {
  other?: string
  otherVehicle?: string
} & ({ pc: string } | { vehicle: string })

/** A stored log entry with both sides of it by the id of the bag. */
export function loggedEntryOf({ other, otherVehicle, ...entry }: Stored): LoggedEntry {
  const { _id, at, source, person, undoes, items, coins } = entry
  const otherSide = otherVehicle ? shipOwner(otherVehicle) : other
  return {
    _id,
    at,
    source,
    items,
    coins,
    owner: 'pc' in entry ? entry.pc : shipOwner(entry.vehicle),
    ...(otherSide ? { other: otherSide } : {}),
    ...(person ? { person } : {}),
    ...(undoes ? { undoes } : {}),
  }
}

/** A write's bag and the one on the other side of it, in the store's words. */
export function storedSides({ owner, other }: { owner: string; other?: string }) {
  return {
    ...(isShip(owner) ? { vehicle: vehicleOf(owner) } : { pc: owner }),
    ...(other ? (isShip(other) ? { otherVehicle: vehicleOf(other) } : { other }) : {}),
  } as ({ vehicle: string } | { pc: string }) & { other?: string; otherVehicle?: string }
}
