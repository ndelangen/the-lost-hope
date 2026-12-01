import type { MatchRanges } from '#/lib/search/engine'

/** Text with the words a search matched in bold. */
export function Highlighted({ text, ranges }: { text: string; ranges: MatchRanges }) {
  if (!ranges.length) return text
  const parts: React.ReactNode[] = []
  let at = 0
  for (const [start, end] of ranges) {
    if (start < at) continue
    if (start > at) parts.push(text.slice(at, start))
    parts.push(
      <mark key={start} className="text-foreground bg-transparent font-bold">
        {text.slice(start, end)}
      </mark>,
    )
    at = end
  }
  if (at < text.length) parts.push(text.slice(at))
  return parts
}
