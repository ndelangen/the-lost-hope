import type { Scene } from '#/definitions/scene'

/** One verse of a song as a bard wrote it down: its lines, and the word he could not rhyme. */
export type SongSheetVerse = {
  /** Every line but the last, as sung. */
  lines: string[]
  /** The last line up to its odd final word. */
  lastLine: string
  /** The odd final word that does not rhyme, as he wrote it. */
  oddWord: string
  /** Punctuation after the odd word. */
  after: string
}

const ODD_WORD = /^(.*\s)([A-Z][A-Z’']+)([.!?,:;]*)$/

/**
 * The verses a bard sings in one beat of a scene, read from the script so the song keeps one
 * owner: each `say` of the given speaker is a verse, and its last word in capitals is the odd one.
 */
export function songSheetVerses(
  scene: Scene,
  beatTitle: string,
  speaker: string,
): SongSheetVerse[] {
  const beat = scene.beats.find((candidate) => candidate.title === beatTitle)
  if (!beat) throw new Error(`${scene.name} has no beat “${beatTitle}”`)
  const verses = beat.lines.flatMap((line) =>
    'say' in line && line.speaker?.key === speaker ? [line.say] : [],
  )
  if (verses.length === 0) throw new Error(`“${beatTitle}” has no verses sung by ${speaker}`)
  return verses.map((verse) => {
    const lines = verse.map((paragraph) =>
      paragraph
        .map((atom) => {
          if (typeof atom !== 'string') throw new Error('A verse line must be plain text')
          return atom
        })
        .join(''),
    )
    const last = lines.at(-1) ?? ''
    const match = ODD_WORD.exec(last)
    if (!match) throw new Error(`The verse ending “${last}” has no odd word in capitals`)
    const [, lastLine = '', oddWord = '', after = ''] = match
    return { lines: lines.slice(0, -1), lastLine, oddWord, after }
  })
}
