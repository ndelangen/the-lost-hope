import type { BagEntry, Change, Coin, PlayState } from '#/lib/player-sheet'
import type { Sheet } from '#/lib/player-sheet-build'
import type { PlayTrigger, TriggerContext } from '#/lib/player-sheet-reminders'

/** What every tab of the sheet works with: the character, their state, and how to change it. */
export type TabProps = {
  sheet: Sheet
  state: PlayState
  /** The one panel open right now, as `<place>:<what>`. */
  open: string | undefined
  /** Open a panel, or close it when it is the open one. */
  onOpen: (id: string) => void
  /**
   * A change worth saying out loud, with an undo. It closes the open panel unless told to keep
   * it, and can name the moment it is, so whatever wants reminding of that moment speaks up.
   */
  act: (
    change: (state: PlayState) => Change,
    options?: {
      keepOpen?: boolean
      fires?: PlayTrigger
      context?: TriggerContext
      /** Something to remember, said under what changed for as long as that shows. */
      note?: string
      /** What to say of it instead while the player hides how their death saves went. */
      veiled?: string
    },
  ) => void
  /** A change too small to announce, such as fixing a count. */
  quiet: (change: (state: PlayState) => PlayState) => void
}

/** One column of a tab. Columns stack on a phone and sit side by side from tablet width. */
export const COLUMN = 'contents md:grid md:min-w-0 md:content-start md:gap-[18px]'

/** Bring the concentration section into view, from wherever something points at it. */
export const CONCENTRATION_ID = 'concentration'
export const showConcentration = () =>
  document.getElementById(CONCENTRATION_ID)?.scrollIntoView({ block: 'center' })

/** Another character at the table, or a ship of the party, who can be handed things. */
export type Friend = { key: string; name: string }

/** Hand `count` of an entry to another character; `unique` when the item is one of a kind. */
export type GiveTo = (
  to: Friend,
  entry: BagEntry,
  name: string,
  count: number,
  unique: boolean,
) => void

/** Hand an amount of one kind of coin to another character. */
export type GiveCoinsTo = (to: Friend, coin: Coin, amount: number) => void
