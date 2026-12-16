import { refs } from '#/data/generated/refs.ts'
import { create as createArc } from '#/definitions/arc.ts'

export default createArc({
  name: 'Cassian’s past',
  icon: 'gi/GiCrystalBall',
  direction: [
    [
      'What did ',
      refs.pcs.cassian_veyl,
      ' leave behind as a false medium, and what is the gift he does not know he has?',
    ],
  ],
  notes: [
    [
      'The Voice Behind the Veil is left unexplained on purpose. Working idea, not canon: it may be the shadow, the presence that comes out of the leak at night and kills and takes everyone outside into the Shadow Realm. His Great Old One powers work the same whatever it is, and nothing changes at the table unless it is revealed.',
    ],
  ],
  plots: [
    {
      name: 'Comforting words',
      hook: [
        [
          'Something ',
          refs.pcs.cassian_veyl,
          ' says to comfort a grieving man turns up later as that man’s own memory.',
        ],
      ],
      scene: refs.scenes.boozy_asks_cassian_about_the_dead,
    },
    {
      name: 'An old client',
      hook: [
        [
          'One of the people ',
          refs.pcs.cassian_veyl,
          ' lied to as a medium is travelling with the party, and half-recognises him.',
        ],
      ],
      npcs: [refs.npcs.jake_kinner],
    },
    {
      name: 'The stone map',
      hook: [
        [
          'The pale lines on the stone ',
          refs.pcs.cassian_veyl,
          ' got from his old mentor are a real coastline. Someone who has sailed it can say where.',
        ],
      ],
      notes: [
        [
          'There are five of these stones, all from Gamora Quill. Together they are the whole world map: laid out like the five on a die, the four corner stones are the north-west, north-east, south-west and south-east of the world, and the centre stone is the middle, around the Continent of the Dead. Each corner stone has a small engraved dot with a coloured gemstone set in it: red on the top left and bottom right, blue on the top right and bottom left. The centre stone has none. A line from red to red and a line from blue to blue cross at ',
          refs.locations.verdant_haven,
          ', the settlement warded from every map: the stones point to what no map shows. Only with all five does it point anywhere. The fronts carry pale coastline outlines only, with nothing to show which way is up. The letters are on the backs: together they are a passcode that opens Gamora’s hidden door in Verdant Haven, the one door there only she uses.',
        ],
        [
          'The cipher is “pairs cancel”: lay all five backs together, and every letter that appears on two stones cancels out. The five left over spell QUIET. The backs: centre G Q C V; top left G U A S; top right V I M S R; bottom left C E A N; bottom right T M N R. To open the door you speak the password into a hole, but the trick is to pretend to speak and stay silent.',
        ],
        [
          refs.pcs.cassian_veyl,
          ' has the first: the centre stone, which has no gem. The second, the top-left (north-west) stone with a red gem, is in the strongbox of the ghast captain on the crashed battleship (the ghoul hold job off the Rustmoor job board). No other clue comes with it: two stones and the world map are meant to leave him puzzling, and wanting more stones. The other three have no fixed place: the DM hands them to Cassian when and how the story suits.',
        ],
        [
          'Handouts, front and back: centre (Cassian’s), top left (ghost ship), top right, bottom left, bottom right. Each front is turned at a random angle.',
        ],
        [{ type: 'image', url: '/assets/handouts/gamora-stone-centre-front.webp' }],
        [{ type: 'image', url: '/assets/handouts/gamora-stone-centre-back.webp' }],
        [{ type: 'image', url: '/assets/handouts/gamora-stone-nw-front.webp' }],
        [{ type: 'image', url: '/assets/handouts/gamora-stone-nw-back.webp' }],
        [{ type: 'image', url: '/assets/handouts/gamora-stone-ne-front.webp' }],
        [{ type: 'image', url: '/assets/handouts/gamora-stone-ne-back.webp' }],
        [{ type: 'image', url: '/assets/handouts/gamora-stone-sw-front.webp' }],
        [{ type: 'image', url: '/assets/handouts/gamora-stone-sw-back.webp' }],
        [{ type: 'image', url: '/assets/handouts/gamora-stone-se-front.webp' }],
        [{ type: 'image', url: '/assets/handouts/gamora-stone-se-back.webp' }],
        [
          'DM key: all five laid out over the coastlines, with the red and blue lines crossing at Verdant Haven.',
        ],
        [{ type: 'image', url: '/assets/handouts/gamora-stones-dm-key.webp' }],
      ],
      npcs: [refs.npcs.hagel_boos],
    },
    {
      name: 'The stones’ payoff',
      hook: [
        [
          'What is the payoff of the map stones mystery? What waits behind Gamora Quill’s hidden door in ',
          refs.locations.verdant_haven,
          ' once ',
          refs.pcs.cassian_veyl,
          ' has all five stones and speaks QUIET without a sound?',
        ],
      ],
      notes: [
        [
          'The stones lead to a puzzle that is already solved: how to seal a rift permanently. How it was done is on the leaking shadow arc. It is a door, not a portal. Opening it is safe. Behind it is the sealed leak, with a long table and the names of everyone who ever sat up there. Gamora Quill guards the proof.',
        ],
      ],
    },
  ],
})
