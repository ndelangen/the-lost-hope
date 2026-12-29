import { refs } from '#/data/generated/refs.ts'
import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Dagger of the Zodiac Signs',
  avatar: '/assets/items/dagger-of-the-zodiac-signs.webp',
  icon: 'gi/GiBroadDagger',
  category: 'Weapon',
  currentOwner: null,
  carriedBy: null,
  craftedBy: null,
  notes: [
    [
      'A divine dagger bound to the person who accepts it. It was the heart and magical core of the ',
      refs.locations.temple_of_the_serpent_eclipse,
      ', a sentient plane that depended on the dagger to survive. It fuses into the accepting bearer’s arm and cannot simply be removed or handed to someone else. Its remaining powers are not yet recorded.',
    ],
  ],
  background: [
    [
      'It is ancient, from a bygone era, and it is not sentient. It belonged to a powerful wizard who no longer exists. It searches for that kind of power, because that is where it belongs.',
    ],
    [
      'It refuses anyone without it. ',
      refs.pcs.swift_starblade,
      ' has no such magic, and ',
      refs.pcs.cassian_veyl,
      ' borrows his from a patron. ',
      refs.pcs.auren,
      ' was a wizard’s apprentice before he was a machine, and that was just enough.',
    ],
    [
      'While its bearer is weak, it reaches past him for the strongest power nearby, and it can move the arm it is fused into. The Shadow, the ',
      refs.npcs.throne_figure_in_jim_s_vision,
      ', uses that pull to speak to the bearer: in flashes he stands where he is and in total darkness at the same time.',
    ],
    [
      'The more powerful a wizard ',
      refs.pcs.auren,
      ' is, the more it feels that it belongs with him, until it seeks him and not the Shadow. Only his wizard levels count, not his artificer levels.',
    ],
    [
      'Each wizard level: once on each of his turns, a spell of his that deals damage deals 1 extra damage per wizard level to one target. He also adds his wizard level to any roll to hold the arm back.',
    ],
    [
      'From wizard level 2 he has +1 to spell attack rolls and to the DC of his spells, from level 5 it is +2, and from level 9 it is +3.',
    ],
  ],
})
