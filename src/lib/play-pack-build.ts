import effectRecords from '#/data/effects/_index'
import suggestions from '#/data/suggestions/_index'
import vehicleRecords from '#/data/vehicles/_index'
import type { Effect as CampaignEffect } from '#/definitions/effect'
import { GENERATED_LIBRARY_RESPONSIVE_IMAGES } from '#/generated/library-responsive-images'

import { partyShips } from './bag-owners'
import { contentToText, items } from './campaign'
import { buildCatalogueLooks, type CatalogueLooks } from './dm-bag-looks'
import { formatItemPrice } from './item-view'
import { loadAllEquipment } from './library-equipment'
import { loadAllMagicItems } from './library-magic-items'
import { spells as librarySpells } from './library-spells'
import { loadMonsterPrinting } from './load-monster'
import { ownedCreatureOf } from './owned-creatures'
import type { PlayCatalogue, PlayCatalogueAbouts, PlayPack } from './play-pack'
import { campaignPickablePcs } from './play-pickable'
import { sheetFor, type Sheet } from './player-sheet-build'
import { buildCatalogue } from './player-sheet-catalogue'
import { AC_SPELLS } from './player-sheet-rolls'
import { responsiveImageFor } from './public-media'
import { libraryRecords, loadLibraryIndex } from './published-library-data'
import { candidateSrc, decodeResponsiveImage } from './responsive-images'

/** The characters a pack is made for: everyone a player can pick. */
export const playPackKeys = () => campaignPickablePcs().map((pc) => pc.key)

/** One character's pack, from the campaign data and the library as they are now. */
export async function buildPlayPack(key: string): Promise<Omit<PlayPack, 'build'> | undefined> {
  const sheet = sheetFor(key)
  if (!sheet) return undefined

  const spells: Record<string, PlayPack['spells'][string]> = {}
  for (const spellKey of AC_SPELLS) {
    const spell = librarySpells[spellKey]
    if (!spell) throw new Error(`Play pack: the library has no spell ${spellKey}`)
    spells[spellKey] = { name: spell.name, duration: spell.duration, text: spell.text }
  }
  for (const other of playPackKeys())
    for (const [spellKey, spell] of Object.entries(sheetFor(other)?.sheetSpells ?? {})) {
      const { name, duration, text } = spell.entry
      spells[spellKey] = { name, duration, text }
    }

  const effects = Object.fromEntries(
    Object.entries(effectRecords as Readonly<Record<string, CampaignEffect>>).map(
      ([effectKey, effect]) => [
        effectKey,
        { name: effect.name, text: effect.rules.map(contentToText).join(' ') },
      ],
    ),
  )

  const companion = await companionOf(sheet)
  return {
    sheet,
    spells,
    effects,
    ...(companion ? { companion } : {}),
    ships: partyShips(vehicleRecords).map(({ key: ship, name }) => ({ key: ship, name })),
    suggestions: suggestions.find(({ pc }) => pc.key === key)?.suggestions ?? [],
  }
}

/** The library creature a companion spell summons, with what the campaign owns of it. */
async function companionOf(sheet: Sheet): Promise<PlayPack['companion']> {
  const source = sheet.companionSource
  if (source?.kind !== 'library') return undefined
  const loaded = await loadMonsterPrinting(
    { ref: 'monster', key: source.monster },
    { ref: 'publication', key: source.publication },
  )
  const owned = loaded?.owned
    ? ownedCreatureOf(loaded.owned.publication, loaded.owned.monster)
    : undefined
  return loaded && owned ? { printed: loaded.printing.stats, owned } : undefined
}

/** A picture's resized copies as the looks file names them, from either list of pictures. */
function sized(source: string) {
  const image =
    responsiveImageFor(source) ?? decodeResponsiveImage(GENERATED_LIBRARY_RESPONSIVE_IMAGES, source)
  const first = image?.candidates[0]
  if (!image || !first) return undefined
  const base = first.src.slice(0, -candidateSrc('', first.width).length)
  return image.candidates.every((copy) => copy.src === candidateSrc(base, copy.width))
    ? { base, widths: image.candidates.map((copy) => copy.width) }
    : undefined
}

/**
 * Every item a bag can hold, in three files: the list a sheet needs to name and use what is held,
 * what each one is, which only the bag and an opened item show, and what the DM's bags page draws
 * and says of each.
 */
export async function buildPlayCatalogue(): Promise<{
  catalogue: PlayCatalogue
  abouts: PlayCatalogueAbouts
  looks: CatalogueLooks
}> {
  const [equipment, magicItems] = await Promise.all([
    loadAllEquipment(),
    loadAllMagicItems(),
    loadLibraryIndex(['items']),
  ])
  const entries = buildCatalogue(items, equipment, magicItems)
  return {
    catalogue: entries.map(({ about: _, category: __, ...entry }) => entry),
    abouts: Object.fromEntries(
      entries.filter((entry) => entry.about).map((entry) => [entry.id, entry.about]),
    ),
    looks: buildCatalogueLooks({
      entries,
      items,
      library: libraryRecords(['items']),
      worth: new Map(
        [...equipment].map(([key, item]) => [
          `equipment:${key}`,
          {
            ...(item.price ? { price: formatItemPrice(item.price) } : {}),
            ...(item.weight ? { weight: item.weight } : {}),
          },
        ]),
      ),
      sized,
    }),
  }
}
