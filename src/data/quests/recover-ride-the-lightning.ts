import { refs } from '#/data/generated/refs.ts'
import { create as createQuest } from '#/definitions/quest.ts'

export default createQuest({
  name: 'Recover Ride the Lightning',
  icon: 'gi/GiGalleon',
  type: 'mission',
  status: 'resolved',
  notes: [
    ['Recover ', refs.vehicles.ride_the_lightning, ' intact for ', refs.npcs.onana_tempest, '.'],
  ],
  clues: [
    [refs.events.n2_e220, ' describes an experimental vessel faster than any other ship.'],
    [refs.events.n2_e220, ' records the commission.'],
    [
      refs.events.n2_e221,
      ' and ',
      refs.events.n2_e222,
      ' record boarding and clearing the initial compartments.',
    ],
    [refs.events.n2_e223, ' brought the party to the unopened bridge.'],
    [refs.events.n2_e224, ' describes the unusual propulsion crystal.'],
  ],
  conclusion: [
    [
      refs.events.n2_e230,
      ' records the return of the cruiser intact. ',
      refs.events.n2_e232,
      ' records the return of ',
      refs.vehicles.little_purple,
      '.',
    ],
  ],
})
