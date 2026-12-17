import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Continent of the Dead',
  illustration: '/assets/locations/continent-of-the-dead-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiDeathZone',
  aliases: ['Rotten Continent'],
  type: 'continent',
  parent: refs.locations.world,
  at: [1406, 794],
  map: { url: '/assets/maps/continent-of-the-dead.jpg', width: 3072, height: 2048 },
  notes: [
    [
      'A continent said by ',
      refs.npcs.roberto,
      ' to lie across the ',
      refs.locations.sea_of_unknown,
      '; the reliability of this claim is unconfirmed.',
    ],
  ],
  background: [
    [
      'Its coasts are held by Violet Fungus Necrohulks, so no landing by sea survives. Inland, a Gulthias Blight and the blights it seeds kill the land: that is the curse, spreading. Their servants are blights and drained husks that drink Arcane Dust through their roots. There are no souls left here to save.',
    ],
    [
      'At the heart of the continent is the realm of the 3rd Marshal, a lich. It burns Arcane Dust to wear a second thin place into the world, a rift of its own, and that rift is not ready yet. ',
      refs.npcs.light_13th_marshal,
      ' holds the rift at ',
      refs.locations.fajanet,
      '. If he shuts it, he forces the 3rd Marshal’s hand: it must attempt its own rift before it is ready, which could open a much bigger rift than intended. So it must be killed before Light’s plan can succeed.',
    ],
    [
      'The lich cannot attack ',
      refs.npcs.light_13th_marshal,
      ': it would face the wrath of all the other marshals for destroying the source of the Dust. It is slowly weakening, because no souls are left on its continent, so now and then it orders a ship full of people. Where its phylactery is has not been decided.',
    ],
    [
      'Several slavers around the world sell it those people, and ',
      refs.npcs.charles_tempest,
      ' is one of them. He knows only that the buyer pays well and that the ships never come back. Stopping one slaver hurts the lich, but does not end it.',
    ],
  ],
})
