import { refs } from '#/data/generated/refs.ts'
import { create as createOrganization } from '#/definitions/organization.ts'

export default createOrganization({
  name: 'Hell’s Brokers',
  icon: 'gi/GiDevilMask',
  notes: [['Devils who do business in ', refs.locations.aetherion, '.']],
  background: [
    [
      'The devils do not like the situation. People lost to the Dust and the shadow never reach Hell. And if ',
      refs.npcs.light_13th_marshal,
      ' stops writing, a great many souls are lost at once, and none of them can be taken.',
    ],
    [
      'So they get people to sell their souls for Arcane Dust, and they work to keep Light from putting down his pen. They try to bring out competing drugs with a similar effect that do not make people lost. And they finance the war by buying souls.',
    ],
  ],
})
