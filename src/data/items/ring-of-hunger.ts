import { refs } from '#/data/generated/refs.ts'
import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Ring of Hunger',
  avatar: '/assets/items/ring-of-hunger.webp',
  icon: 'fa/FaRing',
  category: 'Ring',
  currentOwner: null,
  carriedBy: null,
  craftedBy: null,
  notes: [
    [
      'A ring from ',
      refs.npcs.bob_the_merchant,
      ' that lets its wearer locate ',
      refs.beasts.wolfie,
      ' at any time. Attuning to it brings on ',
      refs.effects.werewolf_transformation,
      '. The ring requires attunement.',
    ],
  ],
  background: [
    [
      'The previous DM’s item rules describe the ring as rare and cursed. Once attuned, it sinks into the wearer’s flesh and cannot be removed normally. Remove Curse suppresses the ring’s effects for 24 hours without destroying the ring.',
    ],
    [
      'The wearer always feels hungry. Food brings brief relief. This hunger alone imposes no exhaustion or other penalties.',
    ],
    [
      'With Feeding the Wolf, the ring can absorb some of a creature’s vitality when the wearer reduces it to 0 ',
      refs.rules.hit_points,
      '. This gives the wearer 1 Hunger. They can do this once per turn and hold up to 3 Hunger. Each point of Hunger adds 1 damage to the first melee weapon attack that hits each turn.',
    ],
    [
      'The wearer loses 1 Hunger at the end of each ',
      refs.rules.long_rest,
      '. The wolf grows restless at 0 Hunger. After 3 consecutive days at 0 Hunger, the wearer must make a DC 13 Wisdom ',
      refs.rules.saving_throw,
      '. On a failure, they gain 1 level of exhaustion and the ring whispers “Feed me.”',
    ],
    [
      'Blood Frenzy begins when the wearer spends a bonus action while at 3 Hunger. For 1 minute, their speed increases by 10 feet, they have ',
      refs.rules.advantage,
      ' on the first melee attack they make each turn, and their melee attacks deal an extra 1d4 damage.',
    ],
    [
      'When Blood Frenzy ends, the wearer loses all Hunger and must make a DC 13 Wisdom ',
      refs.rules.saving_throw,
      '. On a failure, they cannot willingly move away from the nearest wounded creature until the end of their next turn. They must regain 3 Hunger before using Blood Frenzy again.',
    ],
  ],
})
