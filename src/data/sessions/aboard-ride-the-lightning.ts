import { refs } from '#/data/generated/refs.ts'
import { create as createSession } from '#/definitions/session.ts'

export default createSession({
  name: 'Aboard Ride the Lightning',
  number: 19,
  date: new Date('2026-12-03'),
  icon: 'gi/GiBoltShield',
  events: [refs.events.n2_e223],
})
