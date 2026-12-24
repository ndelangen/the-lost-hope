import { refs } from '#/data/generated/library-refs.ts'
import { refs as campaignRefs } from '#/data/generated/refs.ts'
import { createSpells } from '#/definitions/library.ts'

const { rules } = campaignRefs

/**
 * Spells the party casts or may prepare that no open book prints: their facts, with what they do in
 * our own words.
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
  arms_of_hadar: {
    name: 'Arms of Hadar',
    level: 1,
    school: 'conjuration',
    classes: ['Warlock'],
    castingTime: 'Action',
    range: 'Self',
    components: 'V, S',
    duration: 'Instantaneous',
    text: [
      [
        'Dark tendrils lash out from you. Each creature within 10 feet of you makes a Strength saving throw. On a failure it takes 2d6 ',
        rules.necrotic,
        ' damage and can’t take reactions until the start of its next turn; on a success it takes half as much damage only.',
      ],
      [
        'Using a Higher-Level Spell Slot. The damage increases by 1d6 for each spell slot level above 1.',
      ],
    ],
    publication: refs.publications.player_s_handbook_2024,
  },
  witch_bolt: {
    name: 'Witch Bolt',
    level: 1,
    school: 'evocation',
    classes: ['Sorcerer', 'Warlock', 'Wizard'],
    castingTime: 'Action',
    range: '60 feet',
    components: 'V, S, M (a twig struck by lightning)',
    duration: 'Concentration, up to 1 minute',
    text: [
      [
        'A crackling beam links you to one creature. Make a ranged spell attack; a hit deals 2d12 ',
        rules.lightning,
        ' damage. On each of your later turns you can use a Bonus Action to deal 1d12 ',
        rules.lightning,
        ' damage to it without a roll, even if the first attack missed.',
      ],
      ['The spell ends if the target is ever out of range or has total cover from you.'],
      [
        'Using a Higher-Level Spell Slot. The first hit deals 1d12 more damage for each spell slot level above 1.',
      ],
    ],
    publication: refs.publications.player_s_handbook_2024,
  },
  cloud_of_daggers: {
    name: 'Cloud of Daggers',
    level: 2,
    school: 'conjuration',
    classes: ['Bard', 'Sorcerer', 'Warlock', 'Wizard'],
    castingTime: 'Action',
    range: '60 feet',
    components: 'V, S, M (a sliver of glass)',
    duration: 'Concentration, up to 1 minute',
    text: [
      [
        'Whirling blades fill a 5-foot cube at a point within range. Each creature in it takes 4d4 ',
        rules.slashing,
        ' damage, with no save. So does a creature that enters the cube, ends its turn there or has the cube moved into its space, at most once per turn.',
      ],
      ['On your later turns you can take the Magic action to move the cube up to 30 feet.'],
      [
        'Using a Higher-Level Spell Slot. The damage increases by 2d4 for each spell slot level above 2.',
      ],
    ],
    publication: refs.publications.player_s_handbook_2024,
  },
  crown_of_madness: {
    name: 'Crown of Madness',
    level: 2,
    school: 'enchantment',
    classes: ['Bard', 'Sorcerer', 'Warlock', 'Wizard'],
    castingTime: 'Action',
    range: '120 feet',
    components: 'V, S',
    duration: 'Concentration, up to 1 minute',
    text: [
      [
        'One creature you can see makes a Wisdom saving throw, which it passes by itself if it isn’t a Humanoid. On a failure it is ',
        rules.charmed,
        ' while the spell lasts. On each of its turns, before it moves, it must use its action for a melee attack against another creature of your choice within its reach. It acts normally if you choose none or none is in reach.',
      ],
      [
        'It repeats the save at the end of each of its turns and is free on a success. On each of your later turns you must take the Magic action to keep control, or the spell ends.',
      ],
    ],
    publication: refs.publications.player_s_handbook_2024,
  },
  summon_fey: {
    name: 'Summon Fey',
    level: 3,
    school: 'conjuration',
    classes: ['Druid', 'Ranger', 'Warlock', 'Wizard'],
    castingTime: 'Action',
    range: '90 feet',
    components: 'V, S, M (a gilded flower worth 300+ GP)',
    duration: 'Concentration, up to 1 hour',
    text: [
      [
        'A Fey spirit appears in a free space you can see. It is your ally, acts right after your turn and obeys what you say, at no cost to you; without an order it dodges and keeps out of danger. It vanishes at 0 ',
        rules.hit_points,
        '. Pick its mood: Fuming, Mirthful or Tricksy.',
      ],
      [
        'The spirit: Small Fey. AC 12 + the spell’s level. 30 ',
        rules.hit_points,
        ', and 10 more for each level above 3. Speed 30 feet, fly 30 feet. Str 13, Dex 16, Con 14, Int 14, Wis 11, Cha 16. It can’t be ',
        rules.charmed,
        ', and has Darkvision 60 feet.',
      ],
      [
        'It attacks a number of times equal to half the spell’s level, rounded down: your spell attack bonus to hit, reach 5 feet, 2d6 + 3 + the spell’s level ',
        rules.force,
        ' damage.',
      ],
      [
        'As a Bonus Action it teleports up to 30 feet, and then: Fuming has Advantage on its next attack this turn. Mirthful makes a creature within 10 feet save with Wisdom against your spell save DC or be ',
        rules.charmed,
        ' by you and the spirit for 1 minute or until it takes damage. Tricksy fills a 10-foot cube within 5 feet with magical darkness until the end of its next turn.',
      ],
    ],
    publication: refs.publications.player_s_handbook_2024,
  },
  summon_undead: {
    name: 'Summon Undead',
    level: 3,
    school: 'necromancy',
    classes: ['Warlock', 'Wizard'],
    castingTime: 'Action',
    range: '90 feet',
    components: 'V, S, M (a gilded skull worth 300+ GP)',
    duration: 'Concentration, up to 1 hour',
    text: [
      [
        'An Undead spirit appears in a free space you can see. It is your ally, acts right after your turn and obeys what you say, at no cost to you; without an order it dodges and keeps out of danger. It vanishes at 0 ',
        rules.hit_points,
        '. Pick its form: Ghostly, Putrid or Skeletal.',
      ],
      [
        'The spirit: Medium Undead. AC 11 + the spell’s level. 30 ',
        rules.hit_points,
        ' (Skeletal 20), and 10 more for each level above 3. Speed 30 feet; Ghostly also flies 40 feet and hovers. Str 12, Dex 16, Con 15, Int 4, Wis 10, Cha 9. It is immune to ',
        rules.necrotic,
        ' and ',
        rules.poison,
        ' damage, and can’t be exhausted, ',
        rules.frightened,
        ', ',
        rules.paralyzed,
        ' or ',
        rules.poisoned,
        '. Darkvision 60 feet.',
      ],
      [
        'It attacks a number of times equal to half the spell’s level, rounded down, with your spell attack bonus.',
      ],
      [
        'Ghostly: reach 5 feet, 1d8 + 3 + the spell’s level ',
        rules.necrotic,
        ' damage, and the target is ',
        rules.frightened,
        ' until the end of its next turn. It can move through creatures and objects as difficult terrain; ending its turn inside an object, it is pushed out and takes 1d10 ',
        rules.force,
        ' damage for every 5 feet.',
      ],
      [
        'Putrid: reach 5 feet, 1d6 + 3 + the spell’s level ',
        rules.slashing,
        ' damage, and a ',
        rules.poisoned,
        ' target is ',
        rules.paralyzed,
        ' until the end of its next turn. Anyone but you who starts their turn within 5 feet of it makes a Constitution save against your spell save DC or is ',
        rules.poisoned,
        ' until the start of their next turn.',
      ],
      ['Skeletal: range 150 feet, 2d4 + 3 + the spell’s level ', rules.necrotic, ' damage.'],
    ],
    publication: refs.publications.player_s_handbook_2024,
  },
  compelled_duel: {
    name: 'Compelled Duel',
    level: 1,
    school: 'enchantment',
    classes: ['Paladin'],
    castingTime: 'Bonus Action',
    range: '30 feet',
    components: 'V',
    duration: 'Concentration, up to 1 minute',
    text: [
      [
        'You challenge one creature you can see. It makes a Wisdom saving throw; on a failure it has Disadvantage on attacks against anyone but you, and can’t willingly move more than 30 feet away from you.',
      ],
      [
        'The spell ends if you attack someone else, cast a spell on another enemy or end your turn more than 30 feet from the target, or if an ally of yours damages it.',
      ],
    ],
    publication: refs.publications.player_s_handbook_2024,
  },
  thunderous_smite: {
    name: 'Thunderous Smite',
    level: 1,
    school: 'evocation',
    classes: ['Paladin'],
    castingTime:
      'Bonus Action, which you take immediately after hitting with a melee weapon or an Unarmed Strike',
    range: 'Self',
    components: 'V',
    duration: 'Instantaneous',
    text: [
      [
        'Your hit booms like thunder, heard up to 300 feet away, and deals an extra 2d6 ',
        rules.thunder,
        ' damage. A creature you hit makes a Strength saving throw or is pushed 10 feet away from you and knocked ',
        rules.prone,
        '.',
      ],
      [
        'Using a Higher-Level Spell Slot. The damage increases by 1d6 for each spell slot level above 1.',
      ],
    ],
    publication: refs.publications.player_s_handbook_2024,
  },
  wrathful_smite: {
    name: 'Wrathful Smite',
    level: 1,
    school: 'necromancy',
    classes: ['Paladin'],
    castingTime:
      'Bonus Action, which you take immediately after hitting with a melee weapon or an Unarmed Strike',
    range: 'Self',
    components: 'V',
    duration: '1 minute',
    text: [
      [
        'Your hit deals an extra 1d6 ',
        rules.necrotic,
        ' damage, and the target makes a Wisdom saving throw or is ',
        rules.frightened,
        ' while the spell lasts. It repeats the save at the end of each of its turns and is free on a success.',
      ],
      [
        'Using a Higher-Level Spell Slot. The damage increases by 1d6 for each spell slot level above 1.',
      ],
    ],
    publication: refs.publications.player_s_handbook_2024,
  },
})
