import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Crashed Battleship',
  illustration: '/assets/locations/the-crashed-battleship-illustration.webp',
  icon: 'gi/GiShipWreck',
  type: 'dungeon',
  parent: refs.locations.the_old_battlefield,
  at: [2300, 1130],
  map: { url: '/assets/maps/the-crashed-battleship.jpg', width: 1536, height: 1024 },
  notes: [
    [
      'A dwarf-built flying battleship of the marshals, about 150 feet long, that came down on ',
      refs.locations.the_old_battlefield,
      ' and stayed there, sitting upright on its keel, half sunk into the ground. Heavy timber, riveted iron plating and brass fittings, all of it weathered and stripped by scavengers from ',
      refs.locations.rustmoor,
      '.',
    ],
    [
      'Most of its top deck lies buried under rubble. The planks of the strip that can still be walked on are rotten through and give way underfoot, dropping whoever stands on them into the dark hold below. The hatch is choked with rubble.',
    ],
    [
      'The hold lies wholly underground and pitch dark. It runs the length of the ship, tall and open where the gun deck above it caved in. At its aft end is the captain’s cabin, its tall stern windows black with the earth pressed against them.',
    ],
  ],
})
