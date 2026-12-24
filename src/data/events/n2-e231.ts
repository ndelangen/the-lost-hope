import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Onana accounts for the Tempest fleet',
  day: 24,
  location: refs.locations.master_of_puppets_commanders_office,
  mark: { type: 'avatar', of: refs.npcs.onana_tempest },
  notes: [
    [
      'The party reported the fight at the helm and said they had let ',
      refs.npcs.ilsa_corrow,
      ' get away because they chose to save ',
      refs.vehicles.ride_the_lightning,
      '. ',
      refs.npcs.onana_tempest,
      ' told them ten of his twenty warships had been seized before his fleet could fire on the flying fortress. The fortress escaped south while his crews fought their own ships. He said ',
      refs.vehicles.ride_the_lightning,
      ' was the only one of the ten recovered. The other nine were destroyed. He named it, ',
      refs.vehicles.master_of_puppets,
      ' and ',
      refs.vehicles.seek_and_destroy,
      ' as the only surviving warships. He blamed an inside job and announced a purge across the sky islands.',
    ],
  ],
  illustrations: ['/assets/scenes/onana-accounts-for-the-tempest-fleet.webp'],
})
