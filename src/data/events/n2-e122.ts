import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'The Eyeless Hand reveals it can still find Jim',
  day: 20,
  location: refs.locations.skynet_s_second_best_inn,
  mark: { type: 'avatar', of: refs.pcs.jim },
  notes: [
    [
      'That evening, shortly before going to sleep and suffering his first ',
      refs.effects.storm,
      ' strike the next morning, ',
      refs.pcs.jim,
      ' read the letters on ',
      refs.items.robertos_map_pages,
      '.',
    ],
    [
      'A message from ',
      refs.organizations.the_eyeless_hand,
      ' showed that the organization was again aware of where ',
      refs.pcs.jim,
      ' was. It indicated that ',
      refs.organizations.the_eyeless_hand,
      ' was backing off somewhat, but it did not say why.',
    ],
    [
      'It remains unknown whether the pages disclosed ',
      refs.pcs.jim,
      '’s location or whether the organization found him by another method.',
    ],
  ],
  illustrations: ['/assets/scenes/the-eyeless-hand-reveals-it-can-still-find-jim.webp'],
})
