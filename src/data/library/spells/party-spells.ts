import { refs } from '#/data/generated/library-refs.ts'
import { refs as campaignRefs } from '#/data/generated/refs.ts'
import { createSpells } from '#/definitions/library.ts'

const { rules } = campaignRefs

/**
 * Spells the party casts that no open book prints: their facts, with what they do in our own words.
 */
export default createSpells({
  armor_of_agathys: {
    name: 'Armor of Agathys',
    level: 1,
    school: 'abjuration',
    classes: ['Warlock'],
    castingTime: 'Bonus Action',
    range: 'Self',
    components: 'V, S, M',
    duration: '1 hour',
    text: [
      [
        'Frost covers you: you gain 5 temporary ',
        rules.hit_points,
        '. While you have them, a creature that hits you with a melee attack takes 5 ',
        rules.cold,
        ' damage. The spell ends early once they are gone.',
      ],
      [
        'Using a Higher-Level Spell Slot. The temporary hit points and the damage each increase by 5 for each spell slot level above 1.',
      ],
    ],
    publication: refs.publications.player_s_handbook_2024,
  },
  catapult_xanathar: {
    name: 'Catapult',
    level: 1,
    school: 'transmutation',
    classes: ['Artificer', 'Sorcerer', 'Wizard'],
    castingTime: 'Action',
    range: '60 feet',
    components: 'S',
    duration: 'Instantaneous',
    text: [
      [
        'You fling a loose object of 1 to 5 pounds that nobody wears or carries. It flies up to 90 feet in a straight line and stops early when it strikes something solid. A creature in its way makes a Dexterity saving throw; on a failure the object strikes it and stops. Whatever is struck and the object itself each take 3d8 ',
        rules.bludgeoning,
        ' damage.',
      ],
      [
        'Using a Higher-Level Spell Slot. The damage increases by 1d8 for each spell slot level above 1, and the object can weigh 5 pounds more for each.',
      ],
    ],
    publication: refs.publications.xanathar_s_guide_to_everything,
  },
  hunger_of_hadar: {
    name: 'Hunger of Hadar',
    level: 3,
    school: 'conjuration',
    classes: ['Warlock'],
    castingTime: 'Action',
    range: '150 feet',
    components: 'V, S, M',
    duration: 'Concentration, up to 1 minute',
    text: [
      [
        'You open a 20-foot-radius sphere of cold, whispering darkness at a point within range. No light reaches into it, creatures fully inside are ',
        rules.blinded,
        ', and it is difficult terrain. A creature that starts its turn there takes 2d6 ',
        rules.cold,
        ' damage. One that ends its turn there makes a Dexterity saving throw or takes 2d6 ',
        rules.acid,
        ' damage.',
      ],
      [
        'Using a Higher-Level Spell Slot. The cold or the acid damage, your choice, increases by 1d6 for each spell slot level above 3.',
      ],
    ],
    publication: refs.publications.player_s_handbook_2024,
  },
})
