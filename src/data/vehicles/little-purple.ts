import { refs } from '#/data/generated/refs.ts'
import { create as createVehicle } from '#/definitions/vehicle.ts'

export default createVehicle({
  name: 'Little Purple',
  avatar: '/assets/vehicles/little-purple.webp',
  icon: 'gi/GiShipBow',
  class: 'airship',
  travels: ['air', 'sea'],
  size: { length: 34, beam: 9, decks: 2 },
  armament: [
    {
      count: 4,
      weapon: 'cannon',
      ammunition: refs.items.cannonball,
      mount: 'two on each side of the open deck amidships',
    },
    { count: 1, weapon: 'boarding cannon', mount: 'below deck, firing straight through the bow' },
  ],
  owner: refs.organizations.beasts_and_dwarf,
  artReference: {
    from: refs.events.n2_e232,
    model: '/assets/models/little-purple.glb',
    guide: [
      [
        'Use the model for proportions and the paintings for surface detail. The room uses and measurements below are drawing choices. Leave cabin assignments open.',
      ],
      [
        'At the shipyard the guns have yet to be installed. For other scenes before the refit, check the event before drawing any deck guns. Leave out the boarding cannon.',
      ],
      [
        'Violet timber planks, fine gold bands, brass rails and warm lanterns. A blunt bow with no bowsprit or figurehead. No armour, balloon or wings. The arched stern windows glow blue.',
      ],
      [
        'From bow to stern, two separate canvas rolls flank a flush loading hatch. The single mast lies flat in a central cradle with the ',
        refs.items.obsidian_green_rod,
        ' at the tip. Behind it come the guarded stairwell, an eight-bar capstan and steps up to the exposed wheel.',
      ],
      [
        'The man-cannon has one flush brass rim on the centreline. Its loading carriage runs under the forward hatch, between the galley and stores. Eight hinged petals close around one curled passenger. Use the blue steel, gold stars and padding from the loading picture in ',
        refs.events.n2_e221,
        '. The surrounding room belongs to a different ship.',
      ],
      [
        'Keep both ways around the stairs clear. The model divides the rooms into five sleeping cabins, a chart room, a washroom and a workshop. Both aft berths fit ',
        refs.pcs.devan,
        ' at full length. The crystal sits below the helm, behind the stern windows.',
      ],
      [
        'Paint only named characters on board, checked against their portraits. In the ship portrait ',
        refs.pcs.devan,
        ' is at the bow, ',
        refs.pcs.auren,
        ' at the front starboard gun, ',
        refs.pcs.cassian_veyl,
        ' amidships and ',
        refs.pcs.swift_starblade,
        ' at the wheel. For any other scene take the cast from its record. Never add unnamed crew.',
      ],
      [
        'Standing heights for scale are 2.10 m for ',
        refs.pcs.devan,
        ', 1.95 m for ',
        refs.pcs.auren,
        ', 1.80 m for ',
        refs.pcs.swift_starblade,
        ' (1.86 m with the hat) and 1.78 m for ',
        refs.pcs.cassian_veyl,
        '. Only the first is recorded. The others are drawing estimates.',
      ],
      [
        'Render the model from the camera of the scene before painting, and measure each figure in the result against the rail and steps. The helm deck spans the full width with a flat front. Add no furniture that the model lacks.',
      ],
    ],
    metres: {
      'Deck to deck': 2.65,
      'Clear height under beams': 2.35,
      'Clear door height': 2.25,
      'Clear door width': 1.014,
      'Forward berth length': 2.21,
      'Forward berth width': 0.954,
      'Midships berth length': 2.215,
      'Midships berth width': 0.957,
      'Aft berth length': 2.4,
      'Aft berth width': 1.114,
      'Helm above main deck': 1.14,
      'Rail above deck': 1.02,
      'Helm step rise': 0.19,
      'Bore axis below main deck': 1.42,
      'Closed ball diameter': 1.5,
      'Clear bore diameter': 1.56,
      'Barrel outside diameter': 1.8,
      'Brass rim outside diameter': 2.128,
      'Barrel length including rims': 6.073,
    },
    views: [
      { url: '/assets/vehicles/little-purple/bow.webp', description: 'Bow and deck fittings' },
      {
        url: '/assets/vehicles/little-purple/stern.webp',
        description: 'Stern windows and raised helm',
      },
      { url: '/assets/vehicles/little-purple/profile.webp', description: 'Hull in profile' },
      {
        url: '/assets/vehicles/little-purple/upper.webp',
        description: 'Upper deck plan, bow left',
      },
      {
        url: '/assets/vehicles/little-purple/lower.webp',
        description: 'Lower deck plan at the same scale, bow left',
      },
      {
        url: '/assets/vehicles/little-purple/section.webp',
        description: 'Centreline section through both decks',
      },
      {
        url: '/assets/vehicles/little-purple/helm.webp',
        description: 'View forward from the wheel',
      },
      {
        url: '/assets/vehicles/little-purple/carriage.webp',
        description: 'One passenger curled inside the open ball on the loading carriage',
      },
      {
        url: '/assets/vehicles/little-purple/closed.webp',
        description: 'Closed ball aligned with the breech',
      },
      {
        url: '/assets/vehicles/little-purple/bay.webp',
        description: 'Looking forward into the loading bay',
      },
      {
        url: '/assets/vehicles/little-purple/passage.webp',
        description: 'Stair and passage between cabins',
      },
      {
        url: '/assets/vehicles/little-purple/berth.webp',
        description: 'Tall occupant in an aft berth',
      },
      {
        url: '/assets/vehicles/little-purple/crystal.webp',
        description: 'Crystal chamber under the helm',
      },
      {
        url: '/assets/scenes/boarding-ball-loading.webp',
        description: 'Original painting for the ball and passenger pose only',
      },
    ],
  },
  notes: [
    [
      'A commissioned airship intended for a small crew, with eight rooms, a kitchen and cargo space. Its agreed design uses a rechargeable magical crystal and a retractable four-metre mast.',
    ],
    [
      'Her stores include a ',
      refs.items.mop,
      ', a ',
      refs.items.pot_of_pitch,
      ', a ',
      refs.items.water_cask,
      ' and a set of ',
      refs.items.signal_flags,
      '. For the guns there is a ',
      refs.items.rammer_and_sponge,
      ', and a ',
      refs.items.powder_charge,
      ' goes in with every shot.',
    ],
  ],
})
