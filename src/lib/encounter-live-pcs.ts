import type { DmPcView } from './dm-party'
import type { LiveStats } from './encounter'

/**
 * A PC in the fight as their live sheet has it. The player owns their hit points, death saves and
 * concentration; the tracker only shows them. Conditions the DM adds go onto the sheet.
 */
export type SheetInFight = {
  live: LiveStats
  dying?: { successes: number; failures: number }
  stable?: boolean
  dead?: boolean
  concentration?: { on: string }
  /** Every effect on the sheet, hidden ones included, which the DM can end. */
  effects: DmPcView['effects']
  /** The spell slots they have left, by level. */
  slots: DmPcView['slots']
}

/** What the tracker shows of a PC: their sheet's numbers, with the AC the fight already knows. */
export function sheetInFight(view: DmPcView, ac: number | undefined): SheetInFight {
  return {
    live: {
      hp: view.hp,
      maxHp: view.maxHp,
      ...(view.temp > 0 ? { temp: view.temp } : {}),
      ...(ac === undefined ? {} : { ac }),
    },
    ...(view.down === 'dying' ? { dying: view.deathSaves } : {}),
    ...(view.down === 'stable' ? { stable: true } : {}),
    ...(view.down === 'dead' ? { dead: true } : {}),
    ...(view.concentration ? { concentration: { on: view.concentration } } : {}),
    effects: view.effects,
    slots: view.slots,
  }
}

/** The PC key behind a roster id (`pc:<key>`), if it is a PC's. */
export function pcKeyOf(rosterId: string): string | undefined {
  return rosterId.startsWith('pc:') ? rosterId.slice(3) : undefined
}

/**
 * Splits the targets of an applied effect: PCs with a live sheet get its conditions there, the
 * rest keep it in the fight. An effect without conditions has nothing a sheet holds, so it stays
 * in the fight for everyone.
 */
export function splitTargets(
  targets: readonly string[],
  hasSheet: (pc: string) => boolean,
  conditions: readonly unknown[],
): { sheets: string[]; fight: string[] } {
  if (conditions.length === 0) return { sheets: [], fight: [...targets] }
  const sheets: string[] = []
  const fight: string[] = []
  for (const target of targets) {
    const pc = pcKeyOf(target)
    if (pc && hasSheet(pc)) sheets.push(pc)
    else fight.push(target)
  }
  return { sheets, fight }
}
