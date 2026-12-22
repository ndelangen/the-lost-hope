import { refs } from '#/data/generated/refs.ts'
import { create as createVehicle } from '#/definitions/vehicle.ts'

export default createVehicle({
  name: 'Ride the Lightning',
  avatar: '/assets/vehicles/ride-the-lightning.webp',
  icon: 'gi/GiGalleon',
  owner: refs.organizations.tempest_family,
  class: 'battle-cruiser',
  travels: ['air'],
  size: { length: 76, beam: 19, decks: 3 },
  armament: [{ count: 40, weapon: 'cannon', mount: 'gun deck, twenty a side' }],
  hull: {
    // Matches the deck maps, bow to the left: the helm's wheel is at the starboard stern, the
    // bunks and the stern cargo are on the port side. The crystal room sits in the centre.
    port: [
      { name: 'Port bow', escapePods: true },
      { name: 'Port battery', escapePods: true },
      { name: 'Barracks', escapePods: true },
      { name: 'Stern hold', escapePods: true },
    ],
    starboard: [
      { name: 'Starboard bow', escapePods: true },
      { name: 'Starboard battery', escapePods: true },
      { name: 'Control room', escapePods: false },
      { name: 'Helm', escapePods: false },
    ],
  },
  notes: [
    [
      'It has two masts, which hinge down and lie folded along the top deck in flight, with the sails furled.',
    ],
    [
      'The vessel draws its exceptional speed from a propulsion crystal. Time runs faster around it, and lowering the crystal’s output weakens the effect.',
    ],
  ],
  background: [
    [
      'The metallic flecks in the crystal are Arcane Dust. The ship is a hybrid of the two ways of powering large machinery, and crystals are the more antiquated of the two. Infusing Dust into a crystal is new, experimental and unstable.',
    ],
  ],
})
