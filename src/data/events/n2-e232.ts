import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Onana returns Little Purple and points the party to Light',
  day: 24,
  location: refs.locations.master_of_puppets_commanders_office,
  mark: { type: 'icon', name: 'gi/GiCargoShip' },
  notes: [
    [
      refs.npcs.onana_tempest,
      ' returned ',
      refs.vehicles.little_purple,
      ' repaired and fully charged, with a bow-mounted boarding cannon. He told the party that people on ',
      refs.locations.nimbus,
      ' had retrieved ',
      refs.beasts.wolfie,
      ' and that he was safe. The party asked about the rest of the reward.',
    ],
  ],
  foretold: [
    {
      what: [
        [
          refs.npcs.onana_tempest,
          ' says ',
          refs.npcs.light_13th_marshal,
          ' will give the party the rest of their reward when they reach him.',
        ],
      ],
    },
  ],
  illustrations: ['/assets/scenes/onana-returns-little-purple-and-points-the-party-to-light.webp'],
})
