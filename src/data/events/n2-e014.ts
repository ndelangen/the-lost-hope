import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Enter the tunnel via trapdoor',
  day: 2,
  location: refs.locations.fajanet,
  illustrations: ['/assets/scenes/enter-the-tunnel-via-trapdoor.webp'],
  mark: { type: 'icon', name: 'gi/GiFloorHatch' },
  notes: [
    [
      'The party went through a ',
      refs.locations.trapdoor,
      ' to reach a tunnel — ',
      refs.npcs.rare_animal_dealer,
      ' (or the city) presumably keeps the entrance.',
    ],
    ['The party descended into the tunnel in pursuit of the missing animals.'],
    ['Party: ', refs.pcs.jim, ', ', refs.pcs.william_greenhove, ', ', refs.pcs.revin_grumblefist],
  ],
})
