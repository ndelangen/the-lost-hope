import { ownedCreature, withOwnerNumbers } from '#/lib/owned-creature'

/**
 * Avatar of Death, summoned by the Deck of Many Things' Skull: half its summoner's hit point
 * maximum, the summoner's proficiency bonus, and a scythe swing for every 2 points of it.
 */
export default ownedCreature({
  follows: { by: 'class', of: 'Summoner' },
  levels: { min: 1, max: 20 },
  stats: (printed, owner) =>
    withOwnerNumbers(
      {
        ...printed,
        printed: {
          ...printed.printed,
          proficiencyBonus: owner.proficiencyBonus,
          hitPoints: Math.floor(owner.hitPointMaximum / 2),
        },
      },
      { attacks: Math.ceil(owner.proficiencyBonus / 2) },
    ),
})
