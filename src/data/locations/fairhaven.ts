import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Fairhaven',
  icon: 'gi/GiMedievalGate',
  illustration: '/assets/locations/fairhaven-illustration.webp',
  type: 'settlement',
  size: 'town',
  parent: refs.locations.the_sundered_march,
  at: [1036, 1104],
  notes: [
    [
      'A harbor city gated against outsiders. Entry requires standard traveler paperwork, although membership tattoos from the regionally recognized ',
      refs.organizations.adventurers_guild,
      ' are accepted as credentials. The city is home to one of the guild’s halls.',
    ],
    ['Before the invasion, the city had approximately 4,500 residents.'],
  ],
  background: [
    [
      'Fairhaven and ',
      refs.locations.verdant_haven,
      ' were once the land of ',
      refs.npcs.light_13th_marshal,
      '. When he tried to stop making Arcane Dust and the twelve marshals invaded, they took this coast from him and left it a buffer: it belongs to no marshal, and it may keep no army.',
    ],
    [
      'Old habits outlived the handover. That is why guild tattoos still pass as papers at the gate, why the ',
      refs.organizations.marshals_court,
      ' holds its hearings here, and why nobody stepped in while ',
      refs.organizations.the_eyeless_hand,
      ' slowly took the city over.',
    ],
    [
      'Razing a buffer is a blow at the deal that keeps ',
      refs.npcs.light_13th_marshal,
      ' boxed in, and the whole world can see it. That is part of why ',
      refs.npcs.the_father,
      ' hates the attack.',
    ],
  ],
  map: { url: '/assets/locations/fairhaven.png', width: 1200, height: 800 },
})
