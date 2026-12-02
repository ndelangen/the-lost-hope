import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Sundered March',
  illustration: '/assets/locations/the-sundered-march-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiTatteredBanner',
  type: 'region',
  parent: refs.locations.ethium,
  at: [1264, 460],
  map: { url: '/assets/maps/the-sundered-march.jpg', width: 3072, height: 2048 },
  notes: [['Neutral land between the marshals’ realms. No marshal holds it.']],
  background: [
    [
      'Once the heart of the realm of ',
      refs.npcs.light_13th_marshal,
      '. After the invasion the twelve carved his land up, but they could not agree on this coastal strip, so it was left neutral. ',
      refs.locations.fajanet,
      ' hides inside it: the one sliver he kept.',
    ],
    ['Naming: English sounds.'],
  ],
})
