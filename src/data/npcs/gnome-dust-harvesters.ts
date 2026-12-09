import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Gnome Dust-Harvesters',
  location: refs.locations.fajanet,
  species: 'Gnome',
  notes: [['Gnomes in ', refs.locations.fajanet, '.']],
  background: [
    [
      'They are the Dust collectors of ',
      refs.locations.fajanet,
      '. In the morning the shadow condenses on the grass, and they gather the Dust it leaves.',
    ],
    [
      'What they harvest is condensed voidstone: entropy gone solid. They named it Arcane Dust to hide where it comes from.',
    ],
    [
      'They go inside at night. In the early morning they wait for the shadow to condense into Dust: once it has, it no longer takes anyone. Writing protects only against Arcane Dust, and ',
      refs.npcs.light_13th_marshal,
      ' writes them first. Every night their names, thoughts and dreams are the first lines in his books. That is the deal: they harvest the Dust, and he remembers them. Because what he remembers he holds, they partly belong to him.',
    ],
  ],
  stats: refs.creatures.commoner,
})
