/** What the store answers, as a ConvexError's data, to a call without the table's code. */
export const WRONG_TABLE_CODE = 'wrong-table-code'

/** A code as it is compared: only its letters and digits count, so spaces, dashes and case don't. */
const plain = (code: string) => code.toLowerCase().replaceAll(/[^a-z0-9]/gu, '')

/** Whether `typed` is the code `expected`. */
export const isTableCode = (typed: string, expected: string) =>
  plain(expected) !== '' && plain(typed) === plain(expected)
