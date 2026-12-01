import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Fajanet',
  icon: 'gi/GiCastle',
  aliases: ['Citadel of Reve'],
  type: 'settlement',
  size: 'city',
  parent: refs.locations.reve,
  at: [1190, 560],
  notes: [
    [
      'A small, secret settlement beside the mountains at the edge of the known world, governed by its guildmaster ',
      refs.npcs.light_13th_marshal,
      '.',
    ],
  ],
  illustration: '/assets/locations/fajanet-illustration.webp',
  map: { url: '/assets/maps/fajanet.jpg', width: 3072, height: 2048 },
})
