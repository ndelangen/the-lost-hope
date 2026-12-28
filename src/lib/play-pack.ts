import type { Spell } from '#/definitions/library'
import type { PrintedStatBlock } from '#/definitions/stat-block'
import type { Suggestion } from '#/definitions/suggestion'

import type { BagOwner } from './bag-owners'
import type { OwnedCreature } from './owned-creature'
import type { EffectAbout } from './player-sheet'
import type { Sheet } from './player-sheet-build'
import type { CatalogueEntry } from './player-sheet-catalogue'
import { EARLY_PACK, type EarlyPack } from './player-sheet-first-paint'
import { rules } from './rules'

/**
 * Everything the player sheet needs about one character, worked out when the site is built: their
 * sheet, the spells someone else may put on them, the campaign's effects, and their companion's
 * stat block. The site serves it as one small file, so a phone never downloads the library's spell
 * or monster books. `play-pack-build.ts` makes it.
 */
export type PlayPack = {
  sheet: Sheet
  /** Every spell in the party's builds and every spell that changes AC: what may be on this character. */
  spells: Readonly<Record<string, Pick<Spell, 'name' | 'duration' | 'text'>>>
  /** The campaign's effect records, by key: what the DM may put on the character. */
  effects: Readonly<Record<string, { name: string; text: string }>>
  companion?: { printed: PrintedStatBlock; owned: OwnedCreature }
  /** The party's ships, each with a hold to keep things in, by the id of its bag. */
  ships: readonly Pick<BagOwner, 'key' | 'name'>[]
  /** What we would like the player to look at in their character. */
  suggestions: readonly Suggestion[]
  /** The build that made it. The page's code only reads a pack of its own build. */
  build: string
}

/** Where the site serves a character's pack. */
export const playPackPath = (key: string) => `/play-pack/${key}.json`

/** Every item a bag can hold, without what each one is: that is a file of its own. */
export type PlayCatalogue = readonly Omit<CatalogueEntry, 'about'>[]

/** What each item in the catalogue is, by its id. */
export type PlayCatalogueAbouts = Readonly<Record<string, string>>

/** Where the site serves the catalogue and what its items are. */
export const PLAY_CATALOGUE_PATH = '/play-pack/catalogue.json'
export const PLAY_CATALOGUE_ABOUTS_PATH = '/play-pack/catalogue-abouts.json'
/** What the DM's bags page needs of each item: its category, picture, price and weight. */
export const PLAY_CATALOGUE_LOOKS_PATH = '/play-pack/catalogue-looks.json'

/** The site's play-pack files, each read once per page; a failed read is tried again when asked. */
const fetched = new Map<string, Promise<unknown>>()

/**
 * The answer to a file the page's head already asked for, before this code had loaded, taken once.
 * Asked for again (after a failed read, or by a reload) the file is fetched anew.
 */
function askedEarly(path: string): Promise<Response> | undefined {
  if (typeof window === 'undefined') return undefined
  const page = window as unknown as Record<string, EarlyPack | undefined>
  const early = page[EARLY_PACK]
  if (early?.path !== path) return undefined
  delete page[EARLY_PACK]
  return early.response
}

/** Read one of the play-pack files. A missing character's pack reads as null. */
export function fetchPlayFile<T>(path: string): Promise<T> {
  let request = fetched.get(path)
  if (!request) {
    request = (askedEarly(path) ?? fetch(path)).then((response) => {
      if (response.status === 404) return null
      if (!response.ok) throw new Error(`${path}: ${response.status}`)
      return response.json()
    })
    request.catch(() => fetched.delete(path))
    fetched.set(path, request)
  }
  return request as Promise<T>
}

const RELOADED_KEY = 'lost-hope:play-build'

/**
 * Read a character's pack, null when the site has none. A page left open across a release would
 * read a pack its code doesn't know: it reloads itself once, onto the code that goes with the
 * pack. When that doesn't help, the pack counts as failed.
 */
export async function fetchPlayPack(
  key: string,
  reload: () => void = () => location.reload(),
): Promise<PlayPack | null> {
  const pack = await fetchPlayFile<PlayPack | null>(playPackPath(key))
  if (!pack || pack.build === PLAY_BUILD) return pack
  let reloadedFor: string | null = pack.build
  try {
    reloadedFor = sessionStorage.getItem(RELOADED_KEY)
    sessionStorage.setItem(RELOADED_KEY, pack.build)
  } catch {
    // Without storage it can't tell whether it reloaded before, so it doesn't.
  }
  fetched.delete(playPackPath(key))
  if (reloadedFor === pack.build) throw new Error(`Pack ${key} is of another build`)
  reload()
  return new Promise(() => undefined)
}

/** How long a condition the player marks lasts: until they take it off. */
const UNTIL_REMOVED = 'until you remove it'

/**
 * Reads what an effect on a character's sheet is from the record its reference names: a condition
 * from the rules, a spell, an ability from the build, a campaign effect. The live store keeps only
 * the reference.
 */
export function effectFacts({
  sheet,
  spells,
  effects,
}: Pick<PlayPack, 'sheet' | 'spells' | 'effects'>) {
  return (about: EffectAbout): { name: string; duration: string; text?: string } => {
    switch (about.kind) {
      case 'condition':
        return {
          name: (rules as Readonly<Record<string, { name: string }>>)[about.key]?.name ?? about.key,
          duration: UNTIL_REMOVED,
        }
      case 'spell': {
        const spell = Object.hasOwn(spells, about.key) ? spells[about.key] : undefined
        return { name: spell?.name ?? about.key, duration: spell?.duration ?? UNTIL_REMOVED }
      }
      case 'ability': {
        const ability = sheet.usable.find((entry) => entry.key === about.key)
        return {
          name: ability?.name ?? sheet.limited[about.key]?.name ?? about.key,
          duration: ability?.lingers ?? UNTIL_REMOVED,
        }
      }
      case 'effect': {
        const effect = Object.hasOwn(effects, about.key) ? effects[about.key] : undefined
        return {
          name: effect?.name ?? about.key,
          duration: 'until the DM ends it',
          ...(effect ? { text: effect.text } : {}),
        }
      }
    }
  }
}
