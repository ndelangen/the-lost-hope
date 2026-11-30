import { create as createOrganization } from '#/definitions/organization.ts'

export default createOrganization({
  name: "Marshals' Court",
  icon: 'gi/GiJusticeStar',
  notes: [
    ['A world government formed by thirteen Marshals.'],
    ['Most people never have direct contact with the Court or its Marshals.'],
  ],
  background: [
    ['A marshal’s number is its seniority on the Court: the 1st joined first, the 13th last.'],
    [
      'The marshals themselves meet rarely, if at all, these days. The party is unlikely ever to attend; they would only hear the Court referred to.',
    ],
  ],
})
