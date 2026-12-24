type Counted = { key: string; name: string; timing: string; uses?: number; sharesUses?: string }

/** Where an ability's uses are counted in a fight, and how many there are: its own or shared. */
export function countedUses(ability: Counted, abilities: readonly Counted[]) {
  const owner = abilities.find(({ key }) => key === ability.sharesUses) ?? ability
  return { key: abilityKey(owner.timing, owner.name), uses: owner.uses }
}

/** A creature ability's key in a fight's use counts: its timing and its name. */
export function abilityKey(timing: string, name: string) {
  return `${timing}:${name}`
}
