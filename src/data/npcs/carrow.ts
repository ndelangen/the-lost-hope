import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Carrow',
  location: refs.locations.the_grand_hall,
  species: 'Human, changed by the aboleth',
  notes: [
    [
      'The carver of ',
      refs.locations.the_caves_of_steel,
      ', an elderly artist with shell dust in every wrinkle. She made the chair on the stage of ',
      refs.locations.the_grand_hall,
      ', and most of the art around it.',
    ],
  ],
  motivations: [
    [
      'To carve a face she has not seen before. She has carved everyone she knows, some of them twice.',
    ],
  ],
  background: [
    [
      'Play her delighted and a bit too close. She turns people’s chins to the light without asking.',
    ],
    [
      'The mermaid bone for the chair came out of the steel doors by the pool, the morning after a full moon. She thinks it is a shame to waste it, and says so quite cheerfully.',
    ],
  ],
  stats: refs.creatures.commoner,
})
