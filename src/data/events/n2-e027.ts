import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Meet Light in the morning and leave Fajanet',
  day: 9,
  location: refs.locations.fajanet,
  illustrations: ['/assets/scenes/meet-light-in-the-morning-and-leave-fajanet.webp'],
  mark: { type: 'icon', name: 'gi/GiPathDistance' },
  notes: [
    [
      refs.pcs.jim,
      " rejected the letter's invitation and hurried the party to meet with ",
      refs.npcs.light_13th_marshal,
      ', then made for a hasty leave of ',
      refs.locations.fajanet,
      '.',
    ],
    [
      'Party: ',
      refs.pcs.jim,
      ', ',
      refs.pcs.william_greenhove,
      ', ',
      refs.pcs.revin_grumblefist,
      ', ',
      refs.pcs.devan,
      ', ',
      refs.pcs.swift_starblade,
    ],
  ],
})
