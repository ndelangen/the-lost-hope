import { refs } from '#/data/generated/refs.ts'
import { create } from '#/definitions/suggestion.ts'

export default create({
  pc: refs.pcs.swift_starblade,
  suggestions: [
    {
      key: 'shortbow',
      kind: 'idea',
      title: 'Swap your longbow for a shortbow',
      text: [
        [
          'Your longbow misses a lot, and there’s a reason: rogues aren’t trained with it, so you only get +3 to hit. You did choose longbow for weapon mastery, but that doesn’t train you in it.',
        ],
      ],
      options: [
        {
          label: 'Swap to a shortbow',
          about: [
            [
              'You hit at +6 instead of +3, so against ',
              refs.rules.armor_class,
              ' 15 you hit 6 times out of 10 instead of 4 or 5. It costs 25 gold.',
            ],
            [
              'Choose shortbow for weapon mastery too: when you hit someone, you have ',
              refs.rules.advantage,
              ' on your next attack against them, and that sets up Sneak Attack.',
            ],
            ['The catch: 1d6 damage instead of 1d8, and a normal range of 80 feet instead of 150.'],
          ],
          recommended: true,
        },
        {
          label: 'Keep the longbow',
          about: [['Only better when your target is more than 80 feet away.']],
        },
      ],
    },
    {
      key: 'swap-catapult',
      kind: 'idea',
      title: 'Swap Catapult for a spell that always works',
      text: [
        [
          'Your spells use Intelligence, and Swift’s is 10. Enemies only need an 11 to dodge Catapult, and then it does nothing. Your other spells (Shield, Magic Missile and Find Familiar) work whatever your Intelligence is. At level 6 you may swap one spell, so choose now and we’ll change it then.',
        ],
      ],
      options: [
        {
          label: 'Fog Cloud',
          about: [
            [
              'A cloud of thick fog, 40 feet across, up to 120 feet away. Nobody can see in or out, so you can hide in it, cover an escape or blind a row of archers. It needs ',
              refs.rules.concentration,
              '.',
            ],
          ],
          recommended: true,
        },
        {
          label: 'Disguise Self',
          about: [
            [
              'You look like someone else for an hour, clothes included. Fits a pirate with good Deception. Someone who takes the time to study you sees through it about half the time.',
            ],
          ],
        },
        {
          label: 'Feather Fall',
          about: [
            [
              'A reaction, so you can cast it the moment someone falls. Up to five of you float down unhurt. You won’t need it often, but you spend a lot of time on airships. ',
              refs.pcs.auren,
              ' knows this one too.',
            ],
          ],
        },
        {
          label: 'Keep Catapult',
          about: [['3d8 damage when they fail their save.']],
        },
      ],
    },
    {
      key: 'swap-fire-bolt',
      kind: 'idea',
      title: 'Swap Fire Bolt for something your weapons can’t do',
      text: [
        [
          'Fire Bolt hits at +3 for about 11 damage and can’t use Sneak Attack. A shortbow hits at +6, for about 17 with Sneak Attack. At level 6 you may also swap one cantrip, so choose now and we’ll change it then.',
        ],
      ],
      options: [
        {
          label: 'Message',
          about: [
            [
              'Whisper to someone up to 120 feet away. Only they hear it, and they can whisper back. It even works through a door if you know who is behind it. Good when you scout ahead.',
            ],
          ],
          recommended: true,
        },
        {
          label: 'Prestidigitation',
          about: [
            [
              'Small magic tricks: light a candle, clean a coat, make a coin smell of fish. Good for distractions and for fun.',
            ],
          ],
        },
        {
          label: 'Keep Fire Bolt',
          about: [['Its fire can still light things that burn, from 120 feet away.']],
        },
      ],
    },
  ],
})
