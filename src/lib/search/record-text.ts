import { isEntityRef, type EntityRef } from '#/definitions/kind'

/** Fields that hold pictures, paths and coordinates rather than words anyone would search for. */
const NOT_WORDS = new Set([
  'slug',
  'avatar',
  'icon',
  'image',
  'images',
  'url',
  'file',
  'art',
  'map',
  'at',
  'previousPortraits',
  'illustrations',
  'visualizations',
  'portrait',
])

const looksLikePath = (text: string) =>
  text.startsWith('/') || text.startsWith('http') || /\.(?:png|jpe?g|webp|svg|gif)$/u.test(text)

/**
 * The words of a campaign record for search: its text, and the names of the records it points
 * at in place of their keys, so "the dwarf from Rustmoor" can find what mentions Rustmoor.
 */
export function recordText(
  value: unknown,
  nameOf: (ref: EntityRef) => string | undefined,
  skip: ReadonlySet<string> = new Set(),
): string {
  const words: string[] = []
  const walk = (node: unknown) => {
    if (typeof node === 'string') {
      if (!looksLikePath(node)) words.push(node)
      return
    }
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) {
      for (const item of node) walk(item)
      return
    }
    if (isEntityRef(node)) {
      const name = nameOf(node)
      if (name) words.push(name)
      return
    }
    // A rules term, scene or library pointer: its key reads as its name ("hit_points").
    if ('ref' in node && 'key' in node && typeof node.key === 'string') {
      words.push(node.key.replaceAll('_', ' '))
      return
    }
    for (const [key, child] of Object.entries(node)) {
      if (!NOT_WORDS.has(key) && !skip.has(key)) walk(child)
    }
  }
  walk(value)
  return words.join(' ')
}
