import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Aboard the Patient Heron',
  aboard: refs.vehicles.the_patient_heron,
  illustration: '/assets/locations/the-patient-heron-illustration.webp',
  type: 'route',
  parent: refs.locations.world,
})
