import { z } from 'zod'

import { Background, Content } from './content'
import { makeCreate } from './create'
import { Foretold } from './foretold'
import { EntityRefSchema, entityRefOf } from './kind'
import { EQUIPMENT_CATEGORIES, ITEM_CATEGORIES as MAGIC_ITEM_CATEGORIES } from './library'
import { MediaUrl } from './media'
import { Price, PriceRange } from './price'
import { deriveSlug } from './slug'

/** What kind of thing a campaign item is: the library's equipment and magic-item categories, once each. */
export type CampaignItemCategory =
  | (typeof MAGIC_ITEM_CATEGORIES)[number]
  | (typeof EQUIPMENT_CATEGORIES)[number]

export const CAMPAIGN_ITEM_CATEGORIES = [
  ...new Set<CampaignItemCategory>([...MAGIC_ITEM_CATEGORIES, ...EQUIPMENT_CATEGORIES]),
] as [CampaignItemCategory, ...CampaignItemCategory[]]

/**
 * Who holds an item in the data: an NPC, a group, a vehicle. What a PC holds lives in the live
 * store, on their sheet, so a PC is never a holder here.
 */
const Holder = EntityRefSchema.refine((ref) => ref.ref !== 'pc', {
  message: 'A PC holds items on their live sheet, not in the data: give it to them there',
})

const Item = deriveSlug(
  z
    .strictObject({
      name: z.string().describe('The canonical name of the item'),
      avatar: MediaUrl.optional().describe('The square artwork for this item'),
      cardBack: MediaUrl.optional().describe(
        'For a deck of cards: the artwork on the back every card shares, at 2:3 portrait',
      ),
      icon: z
        .string()
        .describe(
          "A unique icon-catalog id for this item's icon, e.g. `gi/GiBroadsword` — see src/lib/item-icons.tsx.",
        ),
      library: z
        .union([entityRefOf('magicItem'), entityRefOf('equipment')])
        .optional()
        .describe(
          'The library entry this item is one of, such as a Bag of Holding. Its category, price, rules and picture come from there',
        ),
      category: z
        .enum(CAMPAIGN_ITEM_CATEGORIES)
        .optional()
        .describe('What kind of thing it is, for an item with no library entry'),
      price: z
        .union([Price, PriceRange])
        .optional()
        .describe(
          'What it is worth, for an item with no library entry: one price, or a range when that varies',
        ),
      currentOwner: Holder.nullable().describe(
        'The NPC or group that owns the item, or null when a PC holds it or the owner is unknown',
      ),
      carriedBy: Holder.nullable().describe(
        'The NPC or group carrying the item, or null when a PC holds it or that is unknown',
      ),
      craftedBy: EntityRefSchema.nullable().describe(
        'The entity that crafted the item, or null when its maker is unknown',
      ),
      container: z
        .literal(true)
        .optional()
        .describe(
          'It holds other items, such as a chest. An item that is a library entry also holds things when that entry does',
        ),
      stack: z
        .literal(true)
        .optional()
        .describe(
          'Several of it are one stack with a count, such as trade goods; without it the item is one of a kind',
        ),
      notes: Content.optional().describe('Identity or flavor not represented by structured fields'),
      foretold: z
        .array(
          Foretold.refine(
            (entry) => entry.when?.type !== 'within' && entry.when?.type !== 'after',
            {
              message: 'An item has no day to count from; promise spans belong on the event',
            },
          ),
        )
        .min(1)
        .optional()
        .describe('What the item is bound to do later, such as open under a full moon'),
      background: Background,
    })
    .refine((item) => (item.library ? !item.category && !item.price : !!item.category), {
      message: 'An item names either its library entry or its own category (and price), never both',
    }),
)

export const create = makeCreate(Item)

export type Item = z.infer<typeof Item>
