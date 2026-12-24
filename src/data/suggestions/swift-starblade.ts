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
          'Rogues aren’t trained with longbows, so you hit at only +3. With a shortbow you hit at +6. You can also choose shortbow for weapon mastery after a ',
          refs.rules.long_rest,
          ': when you hit someone, you have ',
          refs.rules.advantage,
          ' on your next attack against them, and that sets up Sneak Attack.',
        ],
      ],
      options: [
        {
          label: 'Swap to a shortbow',
          about: [['Its normal range is 80 feet instead of 150.']],
          recommended: true,
        },
        { label: 'Keep the longbow' },
      ],
    },
    {
      key: 'swap-catapult',
      kind: 'idea',
      title: 'Swap Catapult for a spell that always works',
      text: [
        [
          'Your spells use Intelligence, and Swift’s is 10. Enemies only need an 11 to dodge Catapult. Your other spells (Shield, Magic Missile and Find Familiar) work whatever your Intelligence is. At level 6 you may swap one spell, so choose now and we’ll change it then.',
        ],
      ],
      options: [
        {
          label: 'Fog Cloud',
          about: [
            ['Fills an area with thick fog that nobody can see through. Good for getting away.'],
          ],
          recommended: true,
        },
        {
          label: 'Disguise Self',
          about: [['You look like someone else for an hour. Fits a pirate with good Deception.']],
        },
        {
          label: 'Feather Fall',
          about: [['Up to five falling creatures land safely. Handy on airships.']],
        },
        { label: 'Keep Catapult' },
      ],
    },
    {
      key: 'swap-fire-bolt',
      kind: 'idea',
      title: 'Swap Fire Bolt for something your weapons can’t do',
      text: [
        [
          'Fire Bolt hits at +3 and can’t use Sneak Attack, so a bow is always better for you. At level 6 you may also swap one cantrip, so choose now and we’ll change it then.',
        ],
      ],
      options: [
        {
          label: 'Message',
          about: [
            ['Whisper to someone up to 120 feet away. Only they hear it, and they can answer.'],
          ],
          recommended: true,
        },
        {
          label: 'Prestidigitation',
          about: [['Small magic tricks: light a candle, clean a coat, make a coin smell of fish.']],
        },
        { label: 'Keep Fire Bolt' },
      ],
    },
  ],
})
