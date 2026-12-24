import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'The party hands Ride the Lightning over to Garran',
  day: 24,
  location: refs.locations.ride_the_lightning_main_deck,
  mark: { type: 'avatar', of: refs.pcs.devan },
  notes: [
    [
      refs.pcs.auren,
      ' raised the power to half and, with the two sailors on the bridge, signalled ',
      refs.vehicles.master_of_puppets,
      '. She drew alongside. ',
      refs.npcs.captain_garran,
      ' congratulated the party, sent his soldiers aboard to take charge, and summoned them to meet ',
      refs.npcs.onana_tempest,
      '. ',
      refs.pcs.devan,
      ' carried ',
      refs.npcs.durgan_ashfang,
      '’s frozen body across with him.',
    ],
  ],
  illustrations: ['/assets/scenes/garran-comes-for-the-cruiser.webp'],
})
