import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Durgan and Collins fall on the bridge',
  day: 24,
  location: refs.locations.ride_the_lightning_main_deck,
  mark: { type: 'icon', name: 'gi/GiBrokenShield' },
  notes: [
    [
      'The party fought for the helm against ',
      refs.npcs.ilsa_corrow,
      ', ',
      refs.npcs.sergeant_collins,
      ' and ',
      refs.npcs.durgan_ashfang,
      '. ',
      refs.pcs.auren,
      ' seized the wheel and cast Thunderwave at Corrow.',
    ],
    [
      refs.npcs.ilsa_corrow,
      ' caught her own side along with the party in a Cone of Cold. The blast killed ',
      refs.npcs.durgan_ashfang,
      ' and left his body frozen. ',
      refs.pcs.auren,
      ' recognized ',
      refs.npcs.silas_wren,
      ' as a projection, then reached straight through him. Silas offered ',
      refs.pcs.swift_starblade,
      ' the captaincy if he helped them keep the cruiser.',
    ],
    [
      refs.pcs.devan,
      ' later killed ',
      refs.npcs.sergeant_collins,
      ', his former commander. ',
      refs.pcs.cassian_veyl,
      ' went down in the fighting, and ',
      refs.pcs.auren,
      ' brought him round with a healing potion.',
    ],
  ],
  illustrations: [
    '/assets/scenes/durgan-and-collins-fall-on-the-bridge.webp',
    '/assets/scenes/durgan-and-collins-fall-on-the-bridge-2.webp',
    '/assets/scenes/durgan-and-collins-fall-on-the-bridge-3.webp',
  ],
})
