import { refs } from '#/data/generated/refs.ts'
import { create as createVehicle } from '#/definitions/vehicle.ts'

export default createVehicle({
  name: 'Caves of Steel Subship',
  avatar: '/assets/vehicles/caves-of-steel-subship.webp',
  icon: 'gi/GiSubmarine',
  class: 'subship',
  travels: ['sea', 'underwater'],
  owner: refs.npcs.the_11th_marshal,
  notes: [
    [
      'A riveted iron ship of ',
      refs.locations.the_caves_of_steel,
      ' that sails on the surface and under it: a large, mixed-use vessel built for fishing, utility, repair and war alike. It has an open deck where the fishing happens, and a cargo hold.',
    ],
    [
      'They carry no ordinary cannons. Their harpoons and strange machines sit inside the hull, firing out through dome-shaped blisters on its outside.',
    ],
  ],
  artReference: {
    model: '/assets/models/caves-of-steel-subship.glb',
    estimatedHull: { length: 132, beam: 22 },
    guide: [
      [
        'Use the same hull for every subship. The dimensions and interior are drawing estimates. Import the model at full size in metres with Draco support. In Blender the bow faces +X and the surface of the sea is at Z = 0.',
      ],
      [
        'Keep the long, low cigar shape and riveted green-gold bronze and iron plates. Aft, the open work deck has rails, lamps, a rope winch and an arched crane with a net above the cargo hatch. Steps lead forward to the higher walkway, glass dome and lantern tower.',
      ],
      [
        'Keep the round portholes, domed blisters and water pouring from the stern drains when surfaced. Put three eyes in a vertical row on the bow, blisters and crane pennant. Keep the weapons inside the hull.',
      ],
    ],
    metres: {
      'Work deck above water': 3.2,
      'Bridge platform above water': 6.52,
      'Work deck rail height': 1.125,
      'Cargo hatch length': 9.2,
      'Cargo hatch width': 6.4,
      'Width across side blisters': 24.458,
      'Span of diving planes': 30.017,
      'Interior deck spacing': 2.9,
    },
    views: [
      {
        url: '/assets/scenes/a-fleet-on-an-empty-sea-subship.webp',
        description: 'Arrival painting for the fishing gear, weathered metal and three eyes',
      },
    ],
  },
  background: [
    ['The subships burn Arcane Dust for fuel.'],
    [
      'The machine turns a person’s consciousness into a projectile. A skipper puts his head into it and projects his pain and suffering at the enemy, and then he dies. A hatch underneath drops the body into the hold, which can be emptied into the sea.',
    ],
    [
      'When it fires: a line 120 feet long and 5 feet wide. Each creature in the line makes a DC 16 Intelligence saving throw, taking 55 (10d10) psychic damage on a failed save, or half as much on a successful one.',
    ],
    [
      'Each needs a crew of about 30, but carries about 230 people: the rest are ammunition. The cargo hold takes fish, or bodies.',
    ],
    [
      refs.pcs.auren,
      ' will find the machine fascinating, but he cannot work out how it functions. Let his player look at it first.',
    ],
    [
      'The crews find the very idea of demonstrating the machine preposterous. They are glad to show anyone how the harpoons work.',
    ],
    [
      'Every subship is identical, and there is no competition between them. The crews are proud of each other and of the bonds between them, not of their ship.',
    ],
    [
      'Nobody is proud of the machine. The people are happy to be alive, and would rip the machines out the second they could.',
    ],
  ],
})
