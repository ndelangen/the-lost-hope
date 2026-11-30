import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Steve awakens as a magical mace of returning',
  day: 19,
  location: refs.locations.the_flying_whale,
  mark: { type: 'avatar', of: refs.pcs.devan },
  notes: [
    [
      refs.pcs.devan,
      ' awoke to find that ',
      refs.npcs.bessy,
      ' had completed his request by combining ',
      refs.items.steve_the_interrogation_rock,
      ' with the mace he had been carrying, creating ',
      refs.items.steve_mace_of_returning,
      ': a magical mace with a polished obsidian head, an ancient-bark haft, and an enchantment that returns it to its wielder after a thrown attack.',
    ],
  ],
  illustrations: ['/assets/scenes/steve-awakens-as-a-magical-mace-of-returning.webp'],
})
