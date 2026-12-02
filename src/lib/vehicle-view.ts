import type { EntityRef } from '#/definitions/kind'
import {
  VEHICLE_CLASS_LABELS,
  VEHICLE_ELEMENT_LABELS,
  type Vehicle,
  type VehicleWeapon,
} from '#/definitions/vehicle'

/** One line of a vehicle's spec sheet, ready to show. */
export type VehicleSpec = { label: string; value: string }

const metres = (value: number) => `${value.toLocaleString('en')} m`

/** The class, what it travels through, its size and capacity, as labelled lines. */
export function vehicleSpecs(vehicle: Vehicle): VehicleSpec[] {
  const specs: VehicleSpec[] = [
    { label: 'Class', value: VEHICLE_CLASS_LABELS[vehicle.class] },
    {
      label: 'Travels',
      value: vehicle.travels.map((element) => VEHICLE_ELEMENT_LABELS[element]).join(', '),
    },
  ]
  const { size, capacity } = vehicle
  if (size) {
    specs.push({ label: 'Length', value: metres(size.length) })
    specs.push({ label: 'Beam', value: metres(size.beam) })
    if (size.height) specs.push({ label: 'Height', value: metres(size.height) })
    specs.push({ label: 'Decks', value: String(size.decks) })
  }
  if (capacity?.crew) specs.push({ label: 'Crew', value: capacity.crew.toLocaleString('en') })
  if (capacity?.people)
    specs.push({ label: 'Carries', value: `${capacity.people.toLocaleString('en')} people` })
  if (capacity?.packed)
    specs.push({ label: 'Packed', value: `${capacity.packed.toLocaleString('en')} people` })
  return specs
}

/** "40 cannons" from a weapon line, pluralising the weapon when there is more than one. */
export function weaponCount({ count, weapon }: Pick<VehicleWeapon, 'count' | 'weapon'>): string {
  return `${count} ${count === 1 ? weapon : plural(weapon)}`
}

function plural(word: string): string {
  if (/(s|x|ch|sh)$/u.test(word)) return `${word}es`
  return `${word}s`
}

/** Who owns, commands, holds and built the vehicle, in that order, leaving out unknowns. */
export function vehiclePeople(vehicle: Vehicle): { label: string; ref: EntityRef }[] {
  return [
    vehicle.captain ? { label: 'Captain', ref: vehicle.captain } : undefined,
    vehicle.owner ? { label: 'Owner', ref: vehicle.owner } : undefined,
    vehicle.controlledBy ? { label: 'Held by', ref: vehicle.controlledBy } : undefined,
    vehicle.builtBy ? { label: 'Built by', ref: vehicle.builtBy } : undefined,
  ].filter((entry) => entry !== undefined)
}

/**
 * The decks of a vehicle: every place aboard it, in the order of the given locations. A deck is
 * named without the vehicle's name in front, as "Main Deck".
 */
export function vehicleDecks(
  vehicleKey: string,
  vehicleName: string,
  locations: Readonly<Record<string, { name: string; aboard?: EntityRef<'vehicle'> }>>,
): { key: string; name: string }[] {
  return Object.entries(locations).flatMap(([key, location]) => {
    if (location.aboard?.key !== vehicleKey) return []
    const name = location.name.startsWith(`${vehicleName} `)
      ? location.name.slice(vehicleName.length + 1)
      : location.name
    return [{ key, name }]
  })
}
