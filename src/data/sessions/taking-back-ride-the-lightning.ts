import { refs } from '#/data/generated/refs.ts'
import { create as createSession } from '#/definitions/session.ts'

export default createSession({
  name: 'Taking back Ride the Lightning',
  number: 20,
  date: new Date('2026-12-22'),
  icon: 'gi/GiGalleon',
  events: [
    refs.events.n2_e224,
    refs.events.n2_e225,
    refs.events.n2_e226,
    refs.events.n2_e227,
    refs.events.n2_e228,
    refs.events.n2_e229,
    refs.events.n2_e230,
    refs.events.n2_e231,
    refs.events.n2_e232,
    refs.events.n2_e233,
  ],
})
