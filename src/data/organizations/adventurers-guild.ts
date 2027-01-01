import { refs } from '#/data/generated/refs.ts'
import { create as createOrganization } from '#/definitions/organization.ts'

export default createOrganization({
  name: "Adventurers' Guild",
  icon: 'gi/GiCrossedSwords',
  notes: [
    ['A guild that recruits wandering heroes and sends them on adventures.'],
    ['A recognized regional authority whose membership tattoos can serve as credentials.'],
    ['The guild in ', refs.locations.fajanet, ' is led by ', refs.npcs.light_13th_marshal, '.'],
    [
      'Each recruit is inducted with a guild-mark tattoo and granted a single favor from the guildmaster.',
    ],
    ['The guild tattoo depicts a grim reaper strangling a shadow.'],
  ],
  background: [
    [
      'The guild is real, runs real adventures, and spreads the influence of ',
      refs.npcs.light_13th_marshal,
      ' a little. That is the public front. The front is a test and a filter. The real organization lies underneath it.',
    ],
    [
      'Through the guild Light looks for people who can align with him: people willing to do a temporary evil, working against peace, so that he can then do a very great evil and end Arcane Dust for good. He needs them in the right places, to help keep the world balanced at the moment he stops writing and to make sure no united front forms against him.',
    ],
    [
      'The guild has two layers. The public one is what people join: its members get jobs across the world. It is a facade, a public organization for the one below to hide behind. It is also the training ground that filters who may enter the organization below: who can be trusted. Light is careful because he once trusted someone too soon, the adventurer who became ',
      refs.npcs.the_father,
      '.',
    ],
    [
      'Light keeps track of every member. The guild posts ordinary jobs everywhere, and they earn him favours. It also makes it normal for guild members to travel far and wide.',
    ],
    [
      'Its real goal is to set up footholds across the whole world, ready for the world that comes when Light puts down his pen. Until then it has to delay the marshals from acting and uniting against him again, by keeping them busy with each other while the guild grows in power. How it keeps them busy is still open.',
    ],
    [
      'The test is whether a recruited party starts asking questions, and asks good ones. Light explains nothing on his own. He waits for each party to find enough clues to doubt the front and to come to him. That meeting is the real recruitment into the guild: there are no secrets, and he fully answers every question that increases their understanding. Everything else gets a shrug. There is no second part: a party gets a set amount of his time each day, about ten questions. If they joke around or ask bad questions, he sends them away to try again the next day.',
    ],
    [
      'The guild tattoo helps ',
      refs.npcs.light_13th_marshal,
      ' record every guild member very carefully. It is a record of the member written on the body, so it resists getting lost. Because he keeps members so well, the influence ',
      refs.npcs.the_father,
      ' can have on a tattooed member who uses Arcane Dust is minimal, though not impossible.',
    ],
    [
      'The protection lasts only as long as the tattoo does. Once the tattooed flesh is cut away, a member who uses Dust can be written in like anyone else. That is the one way past it, and it gives ',
      refs.organizations.the_eyeless_hand,
      ' a reason to take members alive.',
    ],
    [
      'A booth in any guildhall can carry one person to the office of ',
      refs.npcs.light_13th_marshal,
      ' in the ',
      refs.locations.fajanet_guildhall,
      '. He may not leave ',
      refs.locations.fajanet,
      ', so this is how he meets a recruit elsewhere in person, as he did in ',
      refs.events.n2_e071,
      '.',
    ],
  ],
})
