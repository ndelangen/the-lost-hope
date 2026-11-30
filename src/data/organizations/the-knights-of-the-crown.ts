import { refs } from '#/data/generated/refs.ts'
import { create as createOrganization } from '#/definitions/organization.ts'

export default createOrganization({
  name: 'The Knights of the Crown',
  icon: 'gi/GiVisoredHelm',
  notes: [['The knights who keep order on ', refs.locations.tombe, '.']],
  background: [
    [
      'Hand-picked by the king of ',
      refs.organizations.the_crown_of_tombe,
      '. They are Tombe’s police and its only armed force; Tombe has no military. They settle minor trouble, investigate, deliver the lottery notices, and make sure the chosen report, collecting them when they have to.',
    ],
    ['They have great privileges, and a knight is never drawn in the lottery, for life.'],
  ],
})
