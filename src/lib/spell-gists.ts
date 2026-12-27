/**
 * What a spell does, in a line a player can read mid-fight, by library key. A number that a bigger
 * slot changes stays out: the line for the picked level says that one. The full rules text stands
 * further down, so a line may leave out exceptions but never say something untrue.
 */
export const SPELL_GISTS: Readonly<Record<string, string>> = {
  aid: 'Raises the hit points, and the maximum, of up to three creatures.',
  alarm: 'Guards a door, window or area, and warns you when something enters it.',
  armor_of_agathys: 'Frost gives you temporary HP, and hurts whoever hits you in melee.',
  arms_of_hadar:
    'Hurts everyone within 10 feet of you. Those who fail a Strength save also lose their reactions.',
  bane: 'Enemies who fail a Charisma save take 1d4 off their attack rolls and saves.',
  bless: 'Creatures you choose add 1d4 to their attack rolls and saves.',
  burning_hands: 'Burns everyone in a 15-foot cone. A Dexterity save halves it.',
  catapult_xanathar:
    'Flings a loose object up to 90 feet. A creature in its way makes a Dexterity save or is hit.',
  charm_person: 'A Humanoid that fails a Wisdom save becomes friendly to you.',
  chromatic_orb: 'Hurls an orb of a damage type you pick. It can leap on to a second target.',
  clairvoyance: 'Lets you see or hear a place you know from far away.',
  cloud_of_daggers: 'Fills a 5-foot cube with blades that hurt whoever is in it, with no save.',
  color_spray: 'Blinds those in a 15-foot cone who fail a Constitution save.',
  command:
    'A creature that fails a Wisdom save obeys one word: approach, drop, flee, grovel or halt.',
  compelled_duel:
    'A creature that fails a Wisdom save is worse at attacking anyone but you, and can’t go far from you.',
  comprehend_languages: 'You understand any language you hear, or read while you touch the text.',
  counterspell: 'Stops a spell as it is cast, if the caster fails a Constitution save.',
  crown_of_madness:
    'A Humanoid that fails a Wisdom save attacks other creatures you choose on its turns.',
  cure_wounds: 'Heals a creature you touch.',
  darkness: 'Fills a 15-foot radius with magical darkness that Darkvision can’t see through.',
  detect_evil_and_good:
    'You sense where Aberrations, Celestials, Elementals, Fey, Fiends and Undead are within 30 feet.',
  detect_magic: 'You sense magic within 30 feet, and can look for what bears it.',
  detect_poison_and_disease:
    'You sense where poison, poisonous creatures and disease are within 30 feet, and which kind.',
  detect_thoughts: 'You sense thinking creatures within 30 feet, or read the mind of one.',
  disguise_self: 'Makes you look like someone else. A touch gives it away.',
  dispel_magic:
    'Ends spells on one creature, object or magical effect. Strong ones take an ability check.',
  dissonant_whispers:
    'Hurts one creature’s mind. If it fails a Wisdom save, it also uses its reaction to run from you.',
  divine_favor: 'Your weapon hits deal an extra 1d4 radiant damage.',
  divine_smite: 'Your hit deals extra radiant damage, and more against Fiends and Undead.',
  eldritch_blast: 'A beam of force. Roll to hit for each beam.',
  enhance_ability: 'Gives a creature you touch Advantage on checks with one ability you pick.',
  enthrall: 'Distracts creatures who fail a Wisdom save, so they notice far less.',
  expeditious_retreat: 'Dash now, and again as a bonus action while it lasts.',
  faerie_fire:
    'Outlines creatures in a 20-foot cube who fail a Dexterity save: attacks on them have Advantage.',
  false_life: 'Gives you temporary HP.',
  fear: 'Creatures in a 30-foot cone who fail a Wisdom save drop what they hold and run from you.',
  feather_fall: 'Up to five falling creatures drift down and land unhurt.',
  find_familiar: 'Summons a spirit in animal form that obeys you.',
  find_steed: 'Summons a loyal steed to ride, which fights at your side.',
  fire_bolt: 'Hurls fire at a creature or an object. Roll to hit.',
  floating_disk: 'Makes a floating disk that follows you and carries up to 500 pounds.',
  fly: 'Gives a willing creature you touch a Fly Speed of 60 feet.',
  fog_cloud: 'Makes a thick cloud of fog that nobody can see through.',
  gaseous_form: 'Turns a willing creature you touch into a drifting cloud of mist.',
  gentle_repose: 'Keeps a dead body from decaying or rising as Undead.',
  grease:
    'Covers a 10-foot square in grease. Creatures in it who fail a Dexterity save fall Prone.',
  guidance: 'A willing creature you touch adds 1d4 to checks with one skill you pick.',
  guiding_bolt: 'A bolt of light. If it hits, the next attack on the target has Advantage.',
  hellish_rebuke: 'Burns the creature that just damaged you. A Dexterity save halves it.',
  heroism: 'A willing creature can’t be Frightened, and gains temporary HP on each of its turns.',
  hex: 'Your attacks on one creature deal an extra 1d6, and it is worse at checks with one ability.',
  hideous_laughter: 'A creature that fails a Wisdom save falls down laughing and can’t act.',
  hold_person: 'A Humanoid that fails a Wisdom save is Paralyzed. It saves again each turn.',
  hunger_of_hadar:
    'Opens a 20-foot radius of cold darkness that blinds and hurts whoever is inside.',
  hypnotic_pattern:
    'Creatures in a 30-foot cube who fail a Wisdom save stop and stare until hurt or shaken awake.',
  ice_knife:
    'Throws a shard of ice that bursts, hit or miss. Those close by make a Dexterity save or are hurt.',
  identify: 'Tells you what a magic item does and how to use it.',
  illusory_script: 'Hides a message in writing that only the readers you choose can read.',
  invisibility: 'Turns a creature you touch invisible until it attacks, deals damage or casts.',
  jump: 'A willing creature can jump up to 30 feet once on each of its turns.',
  lesser_restoration: 'Ends Blinded, Deafened, Paralyzed or Poisoned on a creature you touch.',
  locate_object: 'You sense which way an object is, within 1,000 feet.',
  longstrider: 'Makes a creature you touch 10 feet faster.',
  mage_armor: 'Sets the AC of a willing creature without armor to 13 + its Dexterity modifier.',
  mage_hand: 'Makes a floating hand that can move, open and fetch light things.',
  magic_circle: 'Draws a circle that keeps out the kinds of creatures you pick, such as Undead.',
  magic_missile: 'Darts that always hit. Send them at one creature or spread them out.',
  magic_weapon: 'Makes a nonmagical weapon magic, with a bonus to hit and damage.',
  major_image: 'Makes an illusion up to 20 feet big, with sound, smell and warmth.',
  mind_spike: 'Hurts one creature’s mind. If it fails a Wisdom save, you also know where it is.',
  minor_illusion: 'Makes a sound, or the image of an object.',
  mirror_image: 'Makes three copies of you that can take hits in your place.',
  misty_step: 'Teleports you up to 30 feet to a free space you can see.',
  phantasmal_force:
    'A creature that fails an Intelligence save believes in something only it can see.',
  prayer_of_healing: 'Up to five creatures heal and get the benefits of a short rest.',
  prestidigitation: 'A small magic trick: sparks, a clean shirt, a lit candle, a warm drink.',
  protection_from_evil_and_good:
    'Aberrations, Celestials, Elementals, Fey, Fiends and Undead are worse at attacking a creature you touch.',
  protection_from_poison: 'Ends Poisoned on a creature you touch and protects it against poison.',
  purify_food_and_drink: 'Takes poison and rot out of food and drink.',
  ray_of_enfeeblement:
    'A creature that fails a Constitution save is weaker and deals 1d8 less damage.',
  ray_of_sickness: 'A sickly ray. If it hits, the target is also Poisoned.',
  remove_curse:
    'Ends every curse on a creature or object you touch. A cursed magic item keeps its curse but frees its owner.',
  sanctuary:
    'Anyone who attacks the warded creature, or aims a damaging spell at it, makes a Wisdom save first, or can’t.',
  searing_smite: 'Your hit sets the target on fire. It burns each turn until it makes its save.',
  shield: 'Gives you +5 AC until your next turn, also against the attack that triggers it.',
  shield_of_faith: 'Gives a creature you choose +2 AC.',
  shining_smite: 'Your hit deals extra damage, and attacks on the target have Advantage.',
  shocking_grasp: 'A shock by touch. If it hits, the target can’t make Opportunity Attacks.',
  silent_image: 'Makes a silent illusion up to 15 feet big, to look at only.',
  sleep: 'Creatures in a 5-foot radius who fail two Wisdom saves in a row fall asleep.',
  speak_with_animals: 'You can understand animals and talk with them.',
  spider_climb: 'A willing creature can walk on walls and ceilings.',
  suggestion: 'A creature that fails a Wisdom save does what you suggest, within reason.',
  summon_fey: 'Summons a Fey spirit that fights for you, right after your turn.',
  summon_undead: 'Summons an Undead spirit that fights for you, right after your turn.',
  thunderous_smite:
    'Your hit deals extra damage. The target makes a Strength save or is pushed 10 feet and falls Prone.',
  thunderwave:
    'Hurts creatures in a 15-foot cube, and pushes those who fail a Constitution save 10 feet away.',
  tongues: 'A creature you touch understands every spoken or signed language, and is understood.',
  unseen_servant: 'Makes an invisible servant that does simple chores for you.',
  vampiric_touch: 'Drains a creature by touch, and heals you for half the damage.',
  warding_bond:
    'Your friend gets +1 AC and saves, and takes half damage. You take the same damage as they do.',
  witch_bolt: 'Links you to one creature with lightning, and hurts it again on later turns.',
  wrathful_smite:
    'Your hit deals extra damage. If the target fails a Wisdom save, it is also Frightened.',
  zone_of_truth: 'Nobody who fails a Charisma save can lie in a 15-foot radius.',
}
