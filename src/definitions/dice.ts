/**
 * Dice a rule rolls: the polyhedral set, and the d2 and d3 that small damage uses (a teacup's
 * 1d3 slam). Hit dice stay the polyhedral set.
 */
const DIE = '(?:2|3|4|6|8|10|12|20)'

/** Dice like `2d6` or `1d3`. */
export const DICE = new RegExp(`^\\d+d${DIE}$`)

/** Dice like `2d6`, or a fixed amount like `1` for damage that is never rolled. */
export const DICE_OR_AMOUNT = new RegExp(`^(\\d+d${DIE}|[1-9]\\d*)$`)
