import { normalizeSearchText, type MatchRanges } from '#/lib/search/engine'

/**
 * The words of `text` a typed query names, as character ranges for highlighting: whole words, and
 * words the last typed word begins, as search matches while someone types. For lists that know
 * the query but not which indexed words each entry matched; typo matches stay plain.
 */
export function queryRanges(text: string, query: string): MatchRanges {
  const typed = normalizeSearchText(query).match(/[\p{L}\p{N}]+/gu)
  if (!typed) return []
  const whole = new Set(typed)
  const last = typed.at(-1)!
  const ranges: [number, number][] = []
  for (const word of text.matchAll(/[\p{L}\p{N}]+/gu)) {
    const found = normalizeSearchText(word[0])
    if (whole.has(found) || (last.length > 1 && found.startsWith(last)))
      ranges.push([word.index, word.index + word[0].length])
  }
  return ranges
}
