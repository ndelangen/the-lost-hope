/**
 * The running fight's turn order as the players may see it: who acts in which order and whose turn
 * it is. Every enemy has a letter, so the table can say "B is down"; enemies the party has not met
 * show only their letter, never a name. Nobody's HP is shown beyond an enemy being bloodied.
 * Enemies out of the fight leave the list.
 */

export type TurnOrderInput = {
  id: string
  side: 'party' | 'enemy'
  name: string
  /** The letter the creature was given when it joined the fight. */
  letter?: string
  avatar?: string
  /** Whether the party has met this record, so naming it gives nothing away. */
  met: boolean
  hp?: number
  maxHp?: number
  out: boolean
}

export type TurnOrderRow = {
  id: string
  side: 'party' | 'enemy'
  label: string
  /** A named enemy's letter, shown beside its name. An unnamed enemy's label is its letter. */
  letter?: string
  avatar?: string
  current: boolean
  bloodied: boolean
}

/**
 * The letter of each enemy, by combatant id, named or not. Each keeps the letter it joined with,
 * whatever happens to the turn order, so the table keeps track of which is which.
 */
export function enemyLetters(combatants: readonly TurnOrderInput[]): ReadonlyMap<string, string> {
  return new Map(
    combatants.flatMap(({ id, side, letter }) =>
      side === 'enemy' && letter ? [[id, letter]] : [],
    ),
  )
}

export function playerTurnOrder(
  combatants: readonly TurnOrderInput[],
  active: string | undefined,
): TurnOrderRow[] {
  const letters = enemyLetters(combatants)
  return combatants.flatMap((combatant) => {
    const letter = letters.get(combatant.id)
    const hidden = combatant.side === 'enemy' && !combatant.met
    if (combatant.out && combatant.side === 'enemy') return []
    return [
      {
        id: combatant.id,
        side: combatant.side,
        label: hidden && letter ? letter : combatant.name,
        ...(letter && !hidden ? { letter } : {}),
        avatar: hidden ? undefined : combatant.avatar,
        current: combatant.id === active,
        bloodied:
          combatant.side === 'enemy' &&
          combatant.hp !== undefined &&
          combatant.maxHp !== undefined &&
          combatant.hp <= combatant.maxHp / 2,
      },
    ]
  })
}
