import { refs as libraryRefs } from '#/data/generated/library-refs.ts'
import { refs } from '#/data/generated/refs.ts'
import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Tobin’s armadillo pipe',
  avatar: '/assets/library/items/armadillo-pipe.webp',
  icon: 'gi/GiArmadilloTail',
  library: libraryRefs.equipment.armadillo_pipe,
  currentOwner: refs.npcs.tobin_reedwhistle,
  carriedBy: refs.npcs.tobin_reedwhistle,
  craftedBy: null,
})
