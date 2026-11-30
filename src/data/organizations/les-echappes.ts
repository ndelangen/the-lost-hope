import { refs } from '#/data/generated/refs.ts'
import { create as createOrganization } from '#/definitions/organization.ts'

export default createOrganization({
  name: 'Les Échappés',
  icon: 'gi/GiRunningNinja',
  notes: [['Smugglers who work out of ', refs.locations.cendree, '.']],
  background: [
    [
      'Runaways from ',
      refs.locations.tombe,
      ' who fled the tribute lottery of ',
      refs.organizations.the_crown_of_tombe,
      '. They smuggle goods through ',
      refs.items.the_twin_caskets,
      ', and none of them will set foot on Tombe again.',
    ],
    [
      'A handful of people on Tombe secretly know about them: families of runaways, a dock foreman. They leave crates of Tombe’s goods on a quiet shore, and the runaways row over to collect them without ever landing, leaving outside goods in return. Tombe’s inventions sell well in ',
      refs.locations.sylvaranth,
      '.',
    ],
  ],
})
