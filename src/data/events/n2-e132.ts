import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'The high priest frees Jim from pain and cleanses the Shadow Sword',
  day: 21,
  location: refs.locations.gruumsh_temple_ritual_room,
  mark: { type: 'avatar', of: refs.pcs.jim },
  notes: [
    [
      refs.pcs.jim,
      ' incurred a 20 GP debt specifically for the pain-removal ritual performed by the ',
      refs.npcs.gruumsh_high_priest,
      '. ',
      refs.npcs.gruumsh_high_priest,
      ' removed the ',
      refs.effects.excruciating_pain,
      ' inflicted during ',
      refs.events.n2_e105,
      '. The ',
      refs.effects.storm,
      ' remained attached to ',
      refs.pcs.jim,
      '.',
    ],
    [
      refs.pcs.jim,
      ' then asked the ',
      refs.npcs.gruumsh_high_priest,
      ' to cleanse the ',
      refs.items.cursed_shadow_sword,
      ' as a favor separate from the 20 GP debt. When the ',
      refs.npcs.gruumsh_high_priest,
      ' examined the drawn ',
      refs.items.cursed_shadow_sword,
      ', his hand began to blacken before the curse recoiled from him.',
    ],
    [
      refs.npcs.gruumsh_high_priest,
      ' worked on the curse of the ',
      refs.items.cursed_shadow_sword,
      '. The result of that treatment was clarified when the blade was returned during ',
      refs.events.n2_e162,
      '.',
    ],
  ],
  illustrations: [
    '/assets/scenes/the-high-priest-frees-jim-from-pain-and-cleanses-the-shadow-sword.webp',
  ],
})
