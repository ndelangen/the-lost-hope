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
  controlledBy: refs.organizations.the_eyeless_hand,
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
  ],
  background: [
    ['It is the cruiser the party is asked to take back.'],
    [
      'The vessel draws its exceptional speed from a unique propulsion crystal. Around it, time runs much faster than in the rest of the world: a time warp. The closer to the crystal, the faster. Whoever spends time in the crystal room, even a ',
      refs.rules.long_rest,
      ', comes out to find that almost no time has passed outside.',
    ],
    [
      'Whoever looks at the crystal very carefully can see that it is infused with Arcane Dust. The ship is a hybrid of the two ways of powering large machinery, and crystals are the more antiquated of the two. Infusing Dust into a crystal is new, experimental and unstable.',
    ],
  ],
})
