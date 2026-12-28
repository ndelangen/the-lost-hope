import { DmLibraryReference } from '#/components/dm/dm-library-reference'
import { ItemReference } from '#/components/item-reference'
import { refLink } from '#/lib/campaign'

/**
 * The link from a bag's item to its own page: a campaign item's page, or the library's page of a
 * piece of equipment or a magic item. An item without a page shows nothing.
 */
export function ItemPageLink({ item, label }: { item: string; label: string }) {
  const [ref, key = ''] = item.split(':')
  if (ref === 'item') {
    const link = refLink({ ref, key })
    return link ? <ItemReference slug={link.slug} label={label} /> : null
  }
  return ref === 'equipment' || ref === 'magicItem' ? (
    <DmLibraryReference reference={{ ref, key }} label={label} />
  ) : null
}
