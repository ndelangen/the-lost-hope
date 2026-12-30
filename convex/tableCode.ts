/** What the store answers, as a ConvexError's data, to a call without a code of the table. */
export const WRONG_TABLE_CODE = 'wrong-table-code'

/** A code as it is compared: only its letters and digits count, so spaces, dashes and case don't. */
const plain = (code: string) => code.toLowerCase().replaceAll(/[^a-z0-9]/gu, '')

/** Whose code this is, from each person's code by their name. An empty code is nobody's. */
export function personWithCode(
  typed: string,
  codes: Readonly<Record<string, string>>,
): string | undefined {
  const sent = plain(typed)
  if (!sent) return undefined
  return Object.keys(codes).find((person) => plain(codes[person]!) === sent)
}
