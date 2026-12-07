import type { AreaShape, AreaSize } from './area-grid'

export type SpellArea = AreaSize & { shape: AreaShape }

const SHAPES: Readonly<Record<string, AreaShape>> = {
  Cone: 'cone',
  Cube: 'cube',
  Line: 'line',
  Sphere: 'sphere',
  Emanation: 'emanation',
}

/** "20-foot-radius Sphere", "15-foot Cube", "30-foot Emanation". */
const SIZED = /\b(\d+)-foot(?:-radius)? (Sphere|Cube|Cone|Emanation)\b/
/** "100-foot-long, 5-foot-wide Line" or "5-foot-wide, 60-foot-long Line". */
const LINE = /\b(\d+)-foot-(long|wide),? (?:(\d+)-foot-(?:long|wide) )?Line\b/

/**
 * The first area of effect a spell's text names, read from the 2024 wording, for drawing it on
 * the grid. None when the text names no sized area, or only a cylinder, which a grid can't draw
 * as one of its shapes.
 */
export function spellArea(paragraphs: readonly unknown[]): SpellArea | undefined {
  for (const paragraph of paragraphs.map(wordsOf)) {
    const sized = SIZED.exec(paragraph)
    const line = LINE.exec(paragraph)
    if (line && (!sized || line.index < sized.index)) {
      const first = Number(line[1])
      const second = line[3] ? Number(line[3]) : 5
      const [size, width] = line[2] === 'long' ? [first, second] : [second, first]
      return { shape: 'line', size, width }
    }
    if (sized) return { shape: SHAPES[sized[2]!]!, size: Number(sized[1]) }
  }
  return undefined
}

/** A paragraph's own words: a string, or the strings among its tokens. */
function wordsOf(paragraph: unknown): string {
  if (typeof paragraph === 'string') return paragraph
  return Array.isArray(paragraph) ? paragraph.map(wordsOf).join('') : ''
}
