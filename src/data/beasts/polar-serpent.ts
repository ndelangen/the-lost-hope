import { refs } from '#/data/generated/refs.ts'
import { create as createBeast } from '#/definitions/beast.ts'

export default createBeast({
  name: 'Polar Serpent',
  avatar: '/assets/library/creatures/polar-serpent.webp',
  species: 'Polar serpent',
  notes: [
    [
      'A large white snake of mist and cold. It hunts warm creatures through the fog and coils around them to drain their heat.',
    ],
  ],
  stats: {
    size: 'large',
    type: 'elemental',
    cr: '3',
    ac: 14,
    hitDice: '9d10',
    speed: { walk: 40, fly: 40 },
    scores: { str: 18, dex: 19, con: 12, int: 4, wis: 12, cha: 6 },
    skills: { perception: 'proficient', stealth: 'proficient' },
    senses: { darkvision: 60 },
    damageImmunities: [refs.rules.cold],
    damageVulnerabilities: [refs.rules.fire],
    abilities: [
      {
        key: 'misty-slithering',
        name: 'Misty Slithering',
        timing: 'trait',
        icon: 'gi/GiPaw',
        text: ['It can move through a space as narrow as 1 inch without spending extra movement.'],
      },
      {
        key: 'multiattack',
        name: 'Multiattack',
        timing: 'action',
        icon: 'gi/GiPaw',
        text: [
          'Makes one ',
          { ability: 'bite' },
          ' attack and uses ',
          { ability: 'constrict' },
          '.',
        ],
      },
      {
        key: 'bite',
        name: 'Bite',
        timing: 'action',
        icon: 'gi/GiFangs',
        intent: 'damage',
        attack: {
          kind: 'melee',
          ability: 'str',
          damage: [
            { dice: '1d8', type: refs.rules.piercing, addModifier: true },
            { dice: '1d6', type: refs.rules.cold },
          ],
        },
        effects: [],
      },
      {
        key: 'constrict',
        name: 'Constrict',
        timing: 'action',
        icon: 'gi/GiTentacleStrike',
        intent: 'damage',
        save: {
          ability: 'str',
          dc: 'str',
          target: {
            creatures: 1,
            range: 10,
            which: 'that is Medium or smaller and that it can see',
          },
          onFail: {
            damage: [
              { dice: '1d6', type: refs.rules.bludgeoning },
              { dice: '2d6', type: refs.rules.cold },
            ],
            also: [{ effect: 'coiled' }],
          },
        },
        effects: [
          {
            key: 'coiled',
            name: 'Coiled',
            lands: { on: 'failed-save' },
            conditions: [refs.rules.grappled, refs.rules.restrained],
            lasts: { kind: 'until-removed' },
            ends: { escape: { dc: 'str' } },
          },
        ],
      },
    ],
    source: {
      adaptedFrom: [],
      changes: 'The library’s polar serpent, with its numbers unchanged.',
    },
  },
})
