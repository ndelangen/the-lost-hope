import { refs } from '#/data/generated/refs.ts'
import { create as createOrganization } from '#/definitions/organization.ts'

export default createOrganization({
  name: 'Church of Gruumsh',
  icon: 'gi/GiCrossedAxes',
  notes: [
    [
      'A faith devoted to Gruumsh that treats strength, conquest, struggle, and survival as sacred. One of its congregations worships at the ',
      refs.locations.gruumsh_war_temple,
      '.',
    ],
    [
      'Its creed has three tenets. “Strength is proven in struggle, never claimed”: rank is earned by fighting, and size and birth count for nothing. “Your blood belongs to the war-band”: a warrior spills his blood for the band he stands with. He may leave for a new band with his chief’s blessing, but abandoning a band in the middle of a fight is the deepest shame, which makes “coward” the worst word a believer can say. “The war never ends; only the warrior does”: a believer fights until he dies and is never done.',
    ],
  ],
})
