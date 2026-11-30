import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Friendly goblin grass-keepers try to kidnap Mr. Peace',
  day: 3,
  location: refs.locations.fajanet,
  illustrations: ['/assets/scenes/friendly-goblin-grass-keepers-try-to-kidnap-mr-peace.webp'],
  mark: { type: 'icon', name: 'gi/GiGoblinHead' },
  notes: [
    [
      refs.pcs.mr_peace,
      "'s flower magic ruined the beautiful turf kept in absolute perfect condition by the ",
      refs.npcs.goblin_grass_keepers,
      ' who maintained the grass.',
    ],
    [refs.npcs.goblin_grass_keepers, ' hated him for it.'],
    [
      'At night, ',
      refs.npcs.goblin_grass_keepers,
      ' tried to kidnap ',
      refs.pcs.mr_peace,
      '. The party stopped it from happening.',
    ],
    [
      'Party: ',
      refs.pcs.jim,
      ', ',
      refs.pcs.william_greenhove,
      ', ',
      refs.pcs.revin_grumblefist,
      ', ',
      refs.pcs.swift_starblade,
      ', ',
      refs.pcs.mr_peace,
    ],
  ],
})
