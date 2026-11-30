import { ownedCreature, withOwnerNumbers } from '#/lib/owned-creature'

/**
 * Shambling Mound Companion, worked out from its caregiver's level: Flee, Mortals! prints its numbers as "plus PB",
 * the caregiver's proficiency bonus, and its hit points as 7 plus 7 per caregiver level.
 */
export default ownedCreature({
  follows: { by: 'class', of: 'Character' },
  levels: { min: 1, max: 20 },
  stats: (printed, owner) =>
    withOwnerNumbers(
      {
        ...printed,
        ac: 13 + owner.proficiencyBonus,
        hitDice: `${owner.level}d8`,
        printed: {
          ...printed.printed,
          proficiencyBonus: owner.proficiencyBonus,
          hitPoints: 7 + 7 * owner.level,
        },
      },
      { damage: owner.proficiencyBonus, saveDc: 10 + owner.proficiencyBonus },
    ),
})
