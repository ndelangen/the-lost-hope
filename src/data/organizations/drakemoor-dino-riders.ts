import { refs } from '#/data/generated/refs.ts'
import { create as createOrganization } from '#/definitions/organization.ts'

export default createOrganization({
  name: 'Drakemoor Dino Riders',
  icon: 'gi/GiVelociraptor',
  notes: [['Riders of dinosaurs.']],
  background: [
    [
      'Part of the army of ',
      refs.npcs.the_12th_marshal,
      ' of ',
      refs.locations.drakemoor,
      '. The riders the party met in ',
      refs.locations.badesh_forest,
      ' were theirs (',
      refs.events.n2_e038,
      ', ',
      refs.events.n2_e039,
      '). Why they were riding toward ',
      refs.locations.fairhaven,
      ' is not known yet.',
    ],
  ],
})
