import { refs } from '#/data/generated/library-refs.ts'
import { refs as campaignRefs } from '#/data/generated/refs.ts'
import { createPublicationMonsters } from '#/definitions/library.ts'

const { rules } = campaignRefs

export default createPublicationMonsters({
  publication: refs.publications.divine_contention,
  monsters: {
    ebondeath: {
      name: 'Ebondeath',
      alignment: 'any alignment',
      languages: ['Any languages it knew in life'],
      stats: {
        size: 'medium',
        type: 'undead',
        cr: '4',
        ac: 15,
        hitDice: '10d8',
        printed: { hitPoints: 225 },
        speed: { walk: 0, fly: 40 },
        scores: { str: 7, dex: 13, con: 10, int: 10, wis: 12, cha: 17 },
        senses: { darkvision: 60 },
        damageResistances: [rules.acid, rules.fire, rules.lightning, rules.thunder],
        damageImmunities: [rules.cold, rules.necrotic, rules.poison],
        conditionImmunities: [
          rules.charmed,
          rules.exhaustion,
          rules.frightened,
          rules.grappled,
          rules.paralyzed,
          rules.petrified,
          rules.poisoned,
          rules.prone,
          rules.restrained,
        ],
        nonmagicalResistances: [rules.bludgeoning, rules.piercing, rules.slashing],
        abilities: [
          {
            key: 'ethereal-sight',
            name: 'Ethereal Sight',
            timing: 'trait',
            icon: 'lucide/Eye',
            text: [
              'Ebondeath can see 60 feet into the Ethereal Plane when it is on the Material Plane, and vice versa.',
            ],
          },
          {
            key: 'incorporeal-movement',
            name: 'Incorporeal Movement',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: [
              'Ebondeath can move through other creatures and objects as if they were 3. It takes ',
              { roll: '1d10' },
              ' force damage if it ends its turn inside an object.',
            ],
          },
          {
            key: 'legendary-resistance',
            name: 'Legendary Resistance',
            timing: 'trait',
            icon: 'gi/GiPaw',
            text: ['If the dragon fails a saving throw, it can choose to succeed instead.'],
            uses: 3,
            recharge: 'Long rest',
          },
          {
            key: 'withering-touch',
            name: 'Withering Touch',
            timing: 'action',
            icon: 'lucide/Target',
            intent: 'damage',
            attack: {
              kind: 'melee',
              ability: 'cha',
              reach: 5,
              damage: [{ dice: '4d6', type: rules.necrotic, addModifier: true }],
            },
          },
          {
            key: 'etherealness',
            name: 'Etherealness',
            timing: 'action',
            icon: 'gi/GiMagicSwirl',
            text: [
              "Ebondeath enters the Ethereal Plane from the Material Plane, or vice versa. It is visible on the Material Plane while it is in the Border Ethereal, and vice versa, yet it can't affect or be affected by anything on the other plane.",
            ],
          },
          {
            key: 'horrifying-visage',
            name: 'Horrifying Visage',
            timing: 'action',
            icon: 'gi/GiMagicSwirl',
            text: [
              'Each non-undead creature within 60 feet of Ebondeath that can see it must succeed on a ',
              { dc: 'cha', save: 'wis' },
              ' Wisdom saving throw or be ',
              rules.frightened,
              ' for 1 minute. If the save fails by 5 or more, the target also ages 1d4 × 10 years. A ',
              rules.frightened,
              ' target can repeat the saving throw at the end of each of its turns, ending the ',
              rules.frightened,
              " condition on itself on a success. If a target's saving throw is successful or the effect ends for it, the target is immune to this Ebondeath's Horrifying Visage for the next 24 hours. The aging effect can be reversed with a greater restoration spell, but only within 24 hours of it occurring.",
            ],
          },
          {
            key: 'possession',
            name: 'Possession',
            timing: 'action',
            icon: 'gi/GiMagicSwirl',
            text: [
              'One humanoid that Ebondeath can see within 5 feet of it must succeed on a ',
              { dc: 'cha', printed: 20 },
              ' Charisma saving throw or be possessed by Ebondeath; Ebondeath then disappears, and the target is ',
              rules.incapacitated,
              " and loses control of its body. Ebondeath now controls the body but doesn't deprive the target of awareness. Ebondeath can't be targeted by any attack, spell, or other effect, except ones that turn undead, and it retains its alignment, Intelligence, Wisdom, Charisma, and immunity to being ",
              rules.charmed,
              ' and ',
              rules.frightened,
              ". It otherwise uses the possessed target's statistics, including gaining access to the target's knowledge, class features, and proficiencies. The possession lasts until the body drops to 0 hit points, Ebondeath ends it as a bonus action, or Ebondeath is turned or forced out by an effect like the dispel evil and good spell. When the possession ends, Ebondeath reappears in an unoccupied space within 5 feet of the body. The target is immune to Ebondeath Possession for 24 hours after succeeding on the saving throw or after the possession ends.",
            ],
            uses: 1,
            recharge: 'Recharge 6',
          },
        ],
      },
    },
  },
})
