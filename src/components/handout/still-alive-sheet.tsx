import { HAND_FONT, HandoutFonts } from '#/components/handout/handout-fonts'
import { OldPaper } from '#/components/handout/old-paper'
import bardsNewSong from '#/data/scenes/the-bard-s-new-song'
import { songSheetVerses } from '#/lib/song-sheet'
import { cn } from '#/lib/utils'

const VERSES = songSheetVerses(bardsNewSong, 'Still Alive', 'tobin_reedwhistle')

/**
 * Rhymes the bard tried in the margin and crossed out, keyed by the odd word they sit beside. They
 * show the players he was hunting for a rhyme, without giving them the one that fits.
 */
const TRIES: Readonly<Record<string, readonly string[]>> = {
  STEVE: ['paged', 'waged'],
  CHEESE: ['dry', 'shy'],
  PARROT: ['kite', 'bite'],
  SLEEP: ['sighs', 'skies'],
}

/** How he wrote each odd word in plain hand, so nothing on the sheet singles it out. */
const AS_WRITTEN: Readonly<Record<string, string>> = { STEVE: 'Steve' }

/** Tobin's own copy of “Still Alive”, in his hand, with nothing marking the four words he could not fix. */
export function StillAliveSheet({ className }: { className?: string }) {
  return (
    <OldPaper className={cn('px-8 py-12 sm:px-14 sm:py-14', className)}>
      <HandoutFonts />
      <div style={HAND_FONT} className="flex flex-col gap-8 leading-tight">
        <header className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-5xl font-bold sm:text-6xl">Still Alive</h1>
          <p className="text-xl opacity-70 sm:text-2xl">
            came to me in the night ~ the ends don’t feel quite right!
          </p>
        </header>
        <ol className="grid gap-x-10 gap-y-8 md:grid-cols-2">
          {VERSES.map((verse, index) => (
            <li
              key={verse.oddWord}
              className="flex flex-col text-[1.6rem] md:text-[1.5rem] md:whitespace-nowrap lg:text-[1.65rem]"
            >
              <span aria-hidden className="text-lg opacity-60">
                {['I', 'II', 'III', 'IV'][index] ?? index + 1}
              </span>
              {verse.lines.map((line, at) => (
                <span key={at} className={cn(at === 2 || at === 3 ? 'pl-6' : undefined)}>
                  {line}
                </span>
              ))}
              <span>
                {verse.lastLine}
                {AS_WRITTEN[verse.oddWord] ?? verse.oddWord.toLowerCase()}
                {verse.after}
              </span>
              <span className="mt-1 -rotate-2 self-end text-xl opacity-60">
                {(TRIES[verse.oddWord] ?? []).map((tried) => (
                  <s key={tried} className="ml-3">
                    {tried}
                  </s>
                ))}
              </span>
            </li>
          ))}
        </ol>
        <p className="self-end text-xl opacity-70">~ T. Reedwhistle</p>
      </div>
    </OldPaper>
  )
}
