import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Jake “Boozy” Kinner',
  avatar: '/assets/npcs/jake-kinner-portrait.webp',
  location: refs.locations.rustmoor,
  species: 'Human',
  notes: [
    [
      'An old ex-navy gunner in ',
      refs.locations.rustmoor,
      ', half deaf from the cannons. He reads his logbook aloud to himself. Everyone calls him Boozy.',
    ],
  ],
  motivations: [['To see the open sea once more before he dies.']],
  background: [
    [
      'One of the three ex-navy men, with ',
      refs.npcs.hagel_boos,
      ' and ',
      refs.npcs.flyn_etchersen,
      '. He reads his log aloud to remember his brother’s face. His brother died at sea, and he was never told how. Sharp-tongued, and suspicious of the party at first.',
    ],
    [
      'Years ago, before his brother was lost, a medium told the family the brother would come home safe. That medium was ',
      refs.pcs.cassian_veyl,
      ', under an old alias. ',
      refs.npcs.jake_kinner,
      ' half-recognises him and cannot place him. It was long ago, Cassian is not the man he was, and Arcane Dust has taken some of what Boozy remembers. When or whether it clicks for him is not decided.',
    ],
  ],
  stats: refs.creatures.commoner,
})
