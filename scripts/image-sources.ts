import { join } from 'node:path'

import libraryImageSources from './library-image-sources.json'

export const RESPONSIVE_IMAGE_WIDTHS = [
  32, 64, 128, 192, 256, 384, 512, 640, 768, 960, 1024, 1280, 1536,
] as const

export const RESPONSIVE_IMAGE_ENCODING = {
  quality: 80,
  progressive: true,
  chromaSubsampling: '4:2:0',
} as const

/** Every original except a map is stored as WebP at this quality; maps stay lossless PNG. */
export const ART_WEBP_QUALITY = 85

export const APP_ICON_BACKGROUND = '#07111f'

export type ResponsiveImageSource = {
  id: string
  role: 'avatar' | 'map' | 'illustration'
  logicalSource: string
  repositoryPath: string
  maxWidth?: number
  widths?: readonly number[]
  archived?: boolean
}

export const ORIGINAL_IMAGE_SOURCES: readonly ResponsiveImageSource[] = [
  ...libraryImageSources.map((source) => ({
    ...source,
    // Creature and item art is square, and campaign beasts and items use it as their avatar.
    role: /^\/assets\/library\/(monsters|items)\//.test(source.logicalSource)
      ? ('avatar' as const)
      : ('illustration' as const),
    maxWidth: 768,
    ...(source.logicalSource.startsWith('/assets/library/worker-art/')
      ? { widths: [32, 384, 768] }
      : {}),
  })),
  {
    id: 'scenes-boozy-asks-cassian-about-the-dead',
    role: 'illustration',
    logicalSource: '/assets/scenes/boozy-asks-cassian-about-the-dead.webp',
    repositoryPath: 'assets/images/content/scenes/boozy-asks-cassian-about-the-dead.webp',
  },
  {
    id: 'scenes-four-stomps-under-the-moon',
    role: 'illustration',
    logicalSource: '/assets/scenes/four-stomps-under-the-moon.webp',
    repositoryPath: 'assets/images/content/scenes/four-stomps-under-the-moon.webp',
  },
  {
    id: 'items-the-twin-caskets',
    role: 'avatar',
    logicalSource: '/assets/items/the-twin-caskets.webp',
    repositoryPath: 'assets/images/content/items/the-twin-caskets.webp',
  },
  {
    id: 'items-ring-of-hunger',
    role: 'avatar',
    logicalSource: '/assets/items/ring-of-hunger.webp',
    repositoryPath: 'assets/images/content/items/ring-of-hunger.webp',
  },
  {
    id: 'items-swift-s-silver-container',
    role: 'avatar',
    logicalSource: '/assets/items/swift-s-silver-container.webp',
    repositoryPath: 'assets/images/content/items/swift-s-silver-container.webp',
  },
  {
    id: 'items-steve-the-interrogation-rock',
    role: 'avatar',
    logicalSource: '/assets/items/steve-the-interrogation-rock.webp',
    repositoryPath: 'assets/images/content/items/steve-the-interrogation-rock.webp',
  },
  {
    id: 'items-steve-mace-of-returning',
    role: 'avatar',
    logicalSource: '/assets/items/steve-mace-of-returning.webp',
    repositoryPath: 'assets/images/content/items/steve-mace-of-returning.webp',
  },
  {
    id: 'items-shadow-sword-sheath',
    role: 'avatar',
    logicalSource: '/assets/items/shadow-sword-sheath.webp',
    repositoryPath: 'assets/images/content/items/shadow-sword-sheath.webp',
  },
  {
    id: 'items-serpent-eclipse-trial-disk',
    role: 'avatar',
    logicalSource: '/assets/items/serpent-eclipse-trial-disk.webp',
    repositoryPath: 'assets/images/content/items/serpent-eclipse-trial-disk.webp',
  },
  {
    id: 'items-the-hand-s-directive-on-jim',
    role: 'avatar',
    logicalSource: '/assets/items/the-hand-s-directive-on-jim.webp',
    repositoryPath: 'assets/images/content/items/the-hand-s-directive-on-jim.webp',
  },
  {
    id: 'items-letter-from-the-father',
    role: 'avatar',
    logicalSource: '/assets/items/letter-from-the-father.webp',
    repositoryPath: 'assets/images/content/items/letter-from-the-father.webp',
  },
  {
    id: 'items-roberto-s-map-pages',
    role: 'avatar',
    logicalSource: '/assets/items/roberto-s-map-pages.webp',
    repositoryPath: 'assets/images/content/items/roberto-s-map-pages.webp',
  },
  {
    id: 'items-rare-dragon-scales',
    role: 'avatar',
    logicalSource: '/assets/items/rare-dragon-scales.webp',
    repositoryPath: 'assets/images/content/items/rare-dragon-scales.webp',
  },
  {
    id: 'items-purple-dragon-horn',
    role: 'avatar',
    logicalSource: '/assets/items/purple-dragon-horn.webp',
    repositoryPath: 'assets/images/content/items/purple-dragon-horn.webp',
  },
  {
    id: 'items-phoenix-feather',
    role: 'avatar',
    logicalSource: '/assets/items/phoenix-feather.webp',
    repositoryPath: 'assets/images/content/items/phoenix-feather.webp',
  },
  {
    id: 'items-one-use-obedience-whip',
    role: 'avatar',
    logicalSource: '/assets/items/one-use-obedience-whip.webp',
    repositoryPath: 'assets/images/content/items/one-use-obedience-whip.webp',
  },
  {
    id: 'items-nimbus-dungeon-stamp-card',
    role: 'avatar',
    logicalSource: '/assets/items/nimbus-dungeon-stamp-card.webp',
    repositoryPath: 'assets/images/content/items/nimbus-dungeon-stamp-card.webp',
  },
  {
    id: 'items-light-s-unidentified-drops',
    role: 'avatar',
    logicalSource: '/assets/items/light-s-unidentified-drops.webp',
    repositoryPath: 'assets/images/content/items/light-s-unidentified-drops.webp',
  },
  {
    id: 'items-jim-s-kenku-suit',
    role: 'avatar',
    logicalSource: '/assets/items/jim-s-kenku-suit.webp',
    repositoryPath: 'assets/images/content/items/jim-s-kenku-suit.webp',
  },
  {
    id: 'items-jaded-amulet',
    role: 'avatar',
    logicalSource: '/assets/items/jaded-amulet.webp',
    repositoryPath: 'assets/images/content/items/jaded-amulet.webp',
  },
  {
    id: 'items-flask-of-never-ending-booze',
    role: 'avatar',
    logicalSource: '/assets/items/flask-of-never-ending-booze.webp',
    repositoryPath: 'assets/images/content/items/flask-of-never-ending-booze.webp',
  },
  {
    id: 'items-explosive-goblin-excrement-bottle',
    role: 'avatar',
    logicalSource: '/assets/items/explosive-goblin-excrement-bottle.webp',
    repositoryPath: 'assets/images/content/items/explosive-goblin-excrement-bottle.webp',
  },
  {
    id: 'items-demon-possessed-flying-broom',
    role: 'avatar',
    logicalSource: '/assets/items/demon-possessed-flying-broom.webp',
    repositoryPath: 'assets/images/content/items/demon-possessed-flying-broom.webp',
  },
  {
    id: 'items-dagger-of-passive-aggression',
    role: 'avatar',
    logicalSource: '/assets/items/dagger-of-passive-aggression.webp',
    repositoryPath: 'assets/images/content/items/dagger-of-passive-aggression.webp',
  },
  {
    id: 'items-cursed-shadow-sword',
    role: 'avatar',
    logicalSource: '/assets/items/cursed-shadow-sword.webp',
    repositoryPath: 'assets/images/content/items/cursed-shadow-sword.webp',
  },
  {
    id: 'items-bag-of-holding',
    role: 'avatar',
    logicalSource: '/assets/items/bag-of-holding.webp',
    repositoryPath: 'assets/images/content/items/bag-of-holding.webp',
  },
  {
    id: 'items-dagger-of-the-zodiac-signs',
    role: 'avatar',
    logicalSource: '/assets/items/dagger-of-the-zodiac-signs.webp',
    repositoryPath: 'assets/images/content/items/dagger-of-the-zodiac-signs.webp',
  },
  {
    id: 'items-obsidian-green-rod',
    role: 'avatar',
    logicalSource: '/assets/items/obsidian-green-rod.webp',
    repositoryPath: 'assets/images/content/items/obsidian-green-rod.webp',
  },
  {
    id: 'items-grimgor-s-skull-breaker',
    role: 'avatar',
    logicalSource: '/assets/items/grimgor-s-skull-breaker.webp',
    repositoryPath: 'assets/images/content/items/grimgor-s-skull-breaker.webp',
  },
  {
    id: 'items-grimgor-s-sacred-necklace',
    role: 'avatar',
    logicalSource: '/assets/items/grimgor-s-sacred-necklace.webp',
    repositoryPath: 'assets/images/content/items/grimgor-s-sacred-necklace.webp',
  },
  {
    id: 'items-grimgor-s-bloodied-bandages',
    role: 'avatar',
    logicalSource: '/assets/items/grimgor-s-bloodied-bandages.webp',
    repositoryPath: 'assets/images/content/items/grimgor-s-bloodied-bandages.webp',
  },
  {
    id: 'items-pocket-holy-text-of-grimgor',
    role: 'avatar',
    logicalSource: '/assets/items/pocket-holy-text-of-grimgor.webp',
    repositoryPath: 'assets/images/content/items/pocket-holy-text-of-grimgor.webp',
  },
  {
    id: 'items-devan-s-corrected-holy-text',
    role: 'avatar',
    logicalSource: '/assets/items/devan-s-corrected-holy-text.webp',
    repositoryPath: 'assets/images/content/items/devan-s-corrected-holy-text.webp',
  },
  {
    id: 'items-devan-s-wandering-priest-robe',
    role: 'avatar',
    logicalSource: '/assets/items/devan-s-wandering-priest-robe.webp',
    repositoryPath: 'assets/images/content/items/devan-s-wandering-priest-robe.webp',
  },
  {
    id: 'items-long-rest-in-a-bottle',
    role: 'avatar',
    logicalSource: '/assets/items/long-rest-in-a-bottle.webp',
    repositoryPath: 'assets/images/content/items/long-rest-in-a-bottle.webp',
  },
  {
    id: 'items-mimic-cloak',
    role: 'avatar',
    logicalSource: '/assets/items/mimic-cloak.webp',
    repositoryPath: 'assets/images/content/items/mimic-cloak.webp',
  },
  {
    id: 'items-cassian-s-treasure-chest',
    role: 'avatar',
    logicalSource: '/assets/items/cassian-s-treasure-chest.webp',
    repositoryPath: 'assets/images/content/items/cassian-s-treasure-chest.webp',
  },
  {
    id: 'items-cassian-s-replacement-bag-of-holding',
    role: 'avatar',
    logicalSource: '/assets/items/cassian-s-replacement-bag-of-holding.webp',
    repositoryPath: 'assets/images/content/items/cassian-s-replacement-bag-of-holding.webp',
  },
  {
    id: 'items-devan-s-plate-armour',
    role: 'avatar',
    logicalSource: '/assets/items/devan-s-plate-armour.webp',
    repositoryPath: 'assets/images/content/items/devan-s-plate-armour.webp',
  },
  {
    id: 'items-nimbus-casino-vip-card',
    role: 'avatar',
    logicalSource: '/assets/items/nimbus-casino-vip-card.webp',
    repositoryPath: 'assets/images/content/items/nimbus-casino-vip-card.webp',
  },
  {
    id: 'beasts-silverspore-puffball-portrait',
    role: 'avatar',
    logicalSource: '/assets/beasts/silverspore-puffball-portrait.webp',
    repositoryPath: 'assets/images/content/beasts/silverspore-puffball-portrait.webp',
  },
  {
    id: 'beasts-thorn-creeper-portrait',
    role: 'avatar',
    logicalSource: '/assets/beasts/thorn-creeper-portrait.webp',
    repositoryPath: 'assets/images/content/beasts/thorn-creeper-portrait.webp',
  },
  {
    id: 'pcs-mr-peace-portrait',
    role: 'avatar',
    logicalSource: '/assets/pcs/mr-peace-portrait.webp',
    repositoryPath: 'assets/images/content/pcs/mr-peace-portrait.webp',
  },
  {
    id: 'pcs-victor-dranzig-portrait',
    role: 'avatar',
    logicalSource: '/assets/pcs/victor-dranzig-portrait.webp',
    repositoryPath: 'assets/images/content/pcs/victor-dranzig-portrait.webp',
  },
  {
    id: 'npcs-the-1st-marshal-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/the-1st-marshal-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/the-1st-marshal-portrait.webp',
  },
  {
    id: 'npcs-the-11th-marshal-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/the-11th-marshal-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/the-11th-marshal-portrait.webp',
  },
  {
    id: 'npcs-old-brack-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/old-brack-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/old-brack-portrait.webp',
  },
  {
    id: 'npcs-nessa-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/nessa-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/nessa-portrait.webp',
  },
  {
    id: 'npcs-dobb-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/dobb-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/dobb-portrait.webp',
  },
  {
    id: 'npcs-auntie-sloo-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/auntie-sloo-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/auntie-sloo-portrait.webp',
  },
  {
    id: 'npcs-old-murl-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/old-murl-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/old-murl-portrait.webp',
  },
  {
    id: 'npcs-skipper-gubb-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/skipper-gubb-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/skipper-gubb-portrait.webp',
  },
  {
    id: 'npcs-pell-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/pell-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/pell-portrait.webp',
  },
  {
    id: 'npcs-caves-of-steel-fisher-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/caves-of-steel-fisher-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/caves-of-steel-fisher-portrait.webp',
  },
  {
    id: 'npcs-vesk-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/vesk-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/vesk-portrait.webp',
  },
  {
    id: 'npcs-grisk-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/grisk-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/grisk-portrait.webp',
  },
  {
    id: 'npcs-tobin-reedwhistle-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/tobin-reedwhistle-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/tobin-reedwhistle-portrait.webp',
  },
  {
    id: 'npcs-magister-orrin-valdrek-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/magister-orrin-valdrek-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/magister-orrin-valdrek-portrait.webp',
  },
  {
    id: 'npcs-aeliana-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/aeliana-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/aeliana-portrait.webp',
  },
  {
    id: 'npcs-rustmoor-scavenger-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/rustmoor-scavenger-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/rustmoor-scavenger-portrait.webp',
  },
  {
    id: 'npcs-jake-kinner-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/jake-kinner-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/jake-kinner-portrait.webp',
  },
  {
    id: 'npcs-flyn-etchersen-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/flyn-etchersen-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/flyn-etchersen-portrait.webp',
  },
  {
    id: 'npcs-hagel-boos-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/hagel-boos-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/hagel-boos-portrait.webp',
  },
  {
    id: 'npcs-brakka-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/brakka-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/brakka-portrait.webp',
  },
  {
    id: 'items-shadow-sword',
    role: 'avatar',
    logicalSource: '/assets/items/shadow-sword.webp',
    repositoryPath: 'assets/images/content/items/shadow-sword.webp',
  },
  {
    id: 'npcs-durgan-ashfang-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/durgan-ashfang-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/durgan-ashfang-portrait.webp',
  },
  {
    id: 'npcs-hand-breaker-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/hand-breaker-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/hand-breaker-portrait.webp',
  },
  {
    id: 'npcs-hand-spellbinder-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/hand-spellbinder-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/hand-spellbinder-portrait.webp',
  },
  {
    id: 'scenes-boarding-ball-loading',
    role: 'illustration',
    logicalSource: '/assets/scenes/boarding-ball-loading.webp',
    repositoryPath: 'assets/images/content/scenes/boarding-ball-loading.webp',
  },
  {
    id: 'scenes-boarding-ball-impact',
    role: 'illustration',
    logicalSource: '/assets/scenes/boarding-ball-impact.webp',
    repositoryPath: 'assets/images/content/scenes/boarding-ball-impact.webp',
  },
  {
    id: 'scenes-chaos-on-the-sky-islands',
    role: 'illustration',
    logicalSource: '/assets/scenes/chaos-on-the-sky-islands.webp',
    repositoryPath: 'assets/images/content/scenes/chaos-on-the-sky-islands.webp',
  },
  {
    id: 'scenes-month-long-boat-journey',
    role: 'illustration',
    logicalSource: '/assets/scenes/month-long-boat-journey.webp',
    repositoryPath: 'assets/images/content/scenes/month-long-boat-journey.webp',
  },
  {
    id: 'scenes-jim-receives-a-letter-from-light',
    role: 'illustration',
    logicalSource: '/assets/scenes/jim-receives-a-letter-from-light.webp',
    repositoryPath: 'assets/images/content/scenes/jim-receives-a-letter-from-light.webp',
  },
  {
    id: 'scenes-william-diverts-to-a-tavern',
    role: 'illustration',
    logicalSource: '/assets/scenes/william-diverts-to-a-tavern.webp',
    repositoryPath: 'assets/images/content/scenes/william-diverts-to-a-tavern.webp',
  },
  {
    id: 'scenes-night-falls-tavern-closes-up',
    role: 'illustration',
    logicalSource: '/assets/scenes/night-falls-tavern-closes-up.webp',
    repositoryPath: 'assets/images/content/scenes/night-falls-tavern-closes-up.webp',
  },
  {
    id: 'scenes-meet-bob-the-gate-troll',
    role: 'illustration',
    logicalSource: '/assets/scenes/meet-bob-the-gate-troll.webp',
    repositoryPath: 'assets/images/content/scenes/meet-bob-the-gate-troll.webp',
  },
  {
    id: 'scenes-two-zombies-attack-at-the-docks',
    role: 'illustration',
    logicalSource: '/assets/scenes/two-zombies-attack-at-the-docks.webp',
    repositoryPath: 'assets/images/content/scenes/two-zombies-attack-at-the-docks.webp',
  },
  {
    id: 'scenes-shadowy-tentacles-grab-the-dwarf',
    role: 'illustration',
    logicalSource: '/assets/scenes/shadowy-tentacles-grab-the-dwarf.webp',
    repositoryPath: 'assets/images/content/scenes/shadowy-tentacles-grab-the-dwarf.webp',
  },
  {
    id: 'scenes-children-s-laughter-outside',
    role: 'illustration',
    logicalSource: '/assets/scenes/children-s-laughter-outside.webp',
    repositoryPath: 'assets/images/content/scenes/children-s-laughter-outside.webp',
  },
  {
    id: 'scenes-day-2-city-looks-normal',
    role: 'illustration',
    logicalSource: '/assets/scenes/day-2-city-looks-normal.webp',
    repositoryPath: 'assets/images/content/scenes/day-2-city-looks-normal.webp',
  },
  {
    id: 'scenes-meet-light-13th-marshal-at-the-guildhall',
    role: 'illustration',
    logicalSource: '/assets/scenes/meet-light-13th-marshal-at-the-guildhall.webp',
    repositoryPath: 'assets/images/content/scenes/meet-light-13th-marshal-at-the-guildhall.webp',
  },
  {
    id: 'scenes-the-guild-tattoo-ritual',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-guild-tattoo-ritual.webp',
    repositoryPath: 'assets/images/content/scenes/the-guild-tattoo-ritual.webp',
  },
  {
    id: 'scenes-bulletin-board-pick-a-quest',
    role: 'illustration',
    logicalSource: '/assets/scenes/bulletin-board-pick-a-quest.webp',
    repositoryPath: 'assets/images/content/scenes/bulletin-board-pick-a-quest.webp',
  },
  {
    id: 'scenes-visit-the-exotic-animal-dealer',
    role: 'illustration',
    logicalSource: '/assets/scenes/visit-the-exotic-animal-dealer.webp',
    repositoryPath: 'assets/images/content/scenes/visit-the-exotic-animal-dealer.webp',
  },
  {
    id: 'scenes-enter-the-tunnel-via-trapdoor',
    role: 'illustration',
    logicalSource: '/assets/scenes/enter-the-tunnel-via-trapdoor.webp',
    repositoryPath: 'assets/images/content/scenes/enter-the-tunnel-via-trapdoor.webp',
  },
  {
    id: 'scenes-find-a-phoenix-feather-in-an-offshoot',
    role: 'illustration',
    logicalSource: '/assets/scenes/find-a-phoenix-feather-in-an-offshoot.webp',
    repositoryPath: 'assets/images/content/scenes/find-a-phoenix-feather-in-an-offshoot.webp',
  },
  {
    id: 'scenes-giant-spider-guarding-a-young-phoenix',
    role: 'illustration',
    logicalSource: '/assets/scenes/giant-spider-guarding-a-young-phoenix.webp',
    repositoryPath: 'assets/images/content/scenes/giant-spider-guarding-a-young-phoenix.webp',
  },
  {
    id: 'scenes-return-phoenix-to-the-dealer-animal-1-3',
    role: 'illustration',
    logicalSource: '/assets/scenes/return-phoenix-to-the-dealer-animal-1-3.webp',
    repositoryPath: 'assets/images/content/scenes/return-phoenix-to-the-dealer-animal-1-3.webp',
  },
  {
    id: 'scenes-recover-a-displacer-beast-animal-2-3',
    role: 'illustration',
    logicalSource: '/assets/scenes/recover-a-displacer-beast-animal-2-3.webp',
    repositoryPath: 'assets/images/content/scenes/recover-a-displacer-beast-animal-2-3.webp',
  },
  {
    id: 'scenes-return-to-the-guildhall-with-2-of-3-animals',
    role: 'illustration',
    logicalSource: '/assets/scenes/return-to-the-guildhall-with-2-of-3-animals.webp',
    repositoryPath: 'assets/images/content/scenes/return-to-the-guildhall-with-2-of-3-animals.webp',
  },
  {
    id: 'scenes-jim-receives-a-final-warning-letter',
    role: 'illustration',
    logicalSource: '/assets/scenes/jim-receives-a-final-warning-letter.webp',
    repositoryPath: 'assets/images/content/scenes/jim-receives-a-final-warning-letter.webp',
  },
  {
    id: 'scenes-jim-speaks-with-light-1-1',
    role: 'illustration',
    logicalSource: '/assets/scenes/jim-speaks-with-light-1-1.webp',
    repositoryPath: 'assets/images/content/scenes/jim-speaks-with-light-1-1.webp',
  },
  {
    id: 'scenes-william-s-bathroom-experience',
    role: 'illustration',
    logicalSource: '/assets/scenes/william-s-bathroom-experience.webp',
    repositoryPath: 'assets/images/content/scenes/william-s-bathroom-experience.webp',
  },
  {
    id: 'scenes-mr-peace-joins-for-one-session',
    role: 'illustration',
    logicalSource: '/assets/scenes/mr-peace-joins-for-one-session.webp',
    repositoryPath: 'assets/images/content/scenes/mr-peace-joins-for-one-session.webp',
  },
  {
    id: 'scenes-friendly-goblin-grass-keepers-try-to-kidnap-mr-peace',
    role: 'illustration',
    logicalSource: '/assets/scenes/friendly-goblin-grass-keepers-try-to-kidnap-mr-peace.webp',
    repositoryPath:
      'assets/images/content/scenes/friendly-goblin-grass-keepers-try-to-kidnap-mr-peace.webp',
  },
  {
    id: 'scenes-fajanet-s-5-day-festival-no-tentacles-at-night',
    role: 'illustration',
    logicalSource: '/assets/scenes/fajanet-s-5-day-festival-no-tentacles-at-night.webp',
    repositoryPath:
      'assets/images/content/scenes/fajanet-s-5-day-festival-no-tentacles-at-night.webp',
  },
  {
    id: 'scenes-bob-gives-the-party-special-daggers',
    role: 'illustration',
    logicalSource: '/assets/scenes/bob-gives-the-party-special-daggers.webp',
    repositoryPath: 'assets/images/content/scenes/bob-gives-the-party-special-daggers.webp',
  },
  {
    id: 'scenes-devan-joins-while-swift-continues-with-the-party',
    role: 'illustration',
    logicalSource: '/assets/scenes/devan-joins-while-swift-continues-with-the-party.webp',
    repositoryPath:
      'assets/images/content/scenes/devan-joins-while-swift-continues-with-the-party.webp',
  },
  {
    id: 'scenes-meet-light-in-the-morning-and-leave-fajanet',
    role: 'illustration',
    logicalSource: '/assets/scenes/meet-light-in-the-morning-and-leave-fajanet.webp',
    repositoryPath: 'assets/images/content/scenes/meet-light-in-the-morning-and-leave-fajanet.webp',
  },
  {
    id: 'scenes-light-instructs-the-party-to-use-the-trapdoor',
    role: 'illustration',
    logicalSource: '/assets/scenes/light-instructs-the-party-to-use-the-trapdoor.webp',
    repositoryPath:
      'assets/images/content/scenes/light-instructs-the-party-to-use-the-trapdoor.webp',
  },
  {
    id: 'scenes-lost-in-the-shadow-realm',
    role: 'illustration',
    logicalSource: '/assets/scenes/lost-in-the-shadow-realm.webp',
    repositoryPath: 'assets/images/content/scenes/lost-in-the-shadow-realm.webp',
  },
  {
    id: 'scenes-a-phoenix-feather-guides-the-party-out-of-the-shadow-realm',
    role: 'illustration',
    logicalSource: '/assets/scenes/a-phoenix-feather-guides-the-party-out-of-the-shadow-realm.webp',
    repositoryPath:
      'assets/images/content/scenes/a-phoenix-feather-guides-the-party-out-of-the-shadow-realm.webp',
  },
  {
    id: 'scenes-reach-a-cliff-with-a-sign',
    role: 'illustration',
    logicalSource: '/assets/scenes/reach-a-cliff-with-a-sign.webp',
    repositoryPath: 'assets/images/content/scenes/reach-a-cliff-with-a-sign.webp',
  },
  {
    id: 'scenes-pass-through-a-holy-site-into-the-mountains',
    role: 'illustration',
    logicalSource: '/assets/scenes/pass-through-a-holy-site-into-the-mountains.webp',
    repositoryPath: 'assets/images/content/scenes/pass-through-a-holy-site-into-the-mountains.webp',
  },
  {
    id: 'scenes-puzzle-room-with-5-elements-chasing-each-other',
    role: 'illustration',
    logicalSource: '/assets/scenes/puzzle-room-with-5-elements-chasing-each-other.webp',
    repositoryPath:
      'assets/images/content/scenes/puzzle-room-with-5-elements-chasing-each-other.webp',
  },
  {
    id: 'scenes-meet-the-angel-and-the-dragon-husband-and-wife',
    role: 'illustration',
    logicalSource: '/assets/scenes/meet-the-angel-and-the-dragon-husband-and-wife.webp',
    repositoryPath:
      'assets/images/content/scenes/meet-the-angel-and-the-dragon-husband-and-wife.webp',
  },
  {
    id: 'scenes-zone-of-truth-each-pc-questioned',
    role: 'illustration',
    logicalSource: '/assets/scenes/zone-of-truth-each-pc-questioned.webp',
    repositoryPath: 'assets/images/content/scenes/zone-of-truth-each-pc-questioned.webp',
  },
  {
    id: 'scenes-pirate-asks-the-dragon-children-to-fly-the-party-down',
    role: 'illustration',
    logicalSource: '/assets/scenes/pirate-asks-the-dragon-children-to-fly-the-party-down.webp',
    repositoryPath:
      'assets/images/content/scenes/pirate-asks-the-dragon-children-to-fly-the-party-down.webp',
  },
  {
    id: 'scenes-the-dwarf-and-the-pirate-go-missing',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-dwarf-and-the-pirate-go-missing.webp',
    repositoryPath: 'assets/images/content/scenes/the-dwarf-and-the-pirate-go-missing.webp',
  },
  {
    id: 'scenes-meet-victor-the-lumberjack-and-abraham-the-donkey',
    role: 'illustration',
    logicalSource: '/assets/scenes/meet-victor-the-lumberjack-and-abraham-the-donkey.webp',
    repositoryPath:
      'assets/images/content/scenes/meet-victor-the-lumberjack-and-abraham-the-donkey.webp',
  },
  {
    id: 'scenes-dinos-ridden-toward-fairhaven',
    role: 'illustration',
    logicalSource: '/assets/scenes/dinos-ridden-toward-fairhaven.webp',
    repositoryPath: 'assets/images/content/scenes/dinos-ridden-toward-fairhaven.webp',
  },
  {
    id: 'scenes-hunted-by-a-small-group-of-dinos',
    role: 'illustration',
    logicalSource: '/assets/scenes/hunted-by-a-small-group-of-dinos.webp',
    repositoryPath: 'assets/images/content/scenes/hunted-by-a-small-group-of-dinos.webp',
  },
  {
    id: 'scenes-reach-badesh-victor-s-hometown',
    role: 'illustration',
    logicalSource: '/assets/scenes/reach-badesh-victor-s-hometown.webp',
    repositoryPath: 'assets/images/content/scenes/reach-badesh-victor-s-hometown.webp',
  },
  {
    id: 'scenes-the-party-is-arrested-for-reckless-donkey-driving',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-is-arrested-for-reckless-donkey-driving.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-is-arrested-for-reckless-donkey-driving.webp',
  },
  {
    id: 'scenes-board-the-boat-to-fairhaven',
    role: 'illustration',
    logicalSource: '/assets/scenes/board-the-boat-to-fairhaven.webp',
    repositoryPath: 'assets/images/content/scenes/board-the-boat-to-fairhaven.webp',
  },
  {
    id: 'scenes-the-party-takes-celeste-from-a-shore-side-fight',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-takes-celeste-from-a-shore-side-fight.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-takes-celeste-from-a-shore-side-fight.webp',
  },
  {
    id: 'scenes-guild-tattoos-pass-for-papers-at-the-gate',
    role: 'illustration',
    logicalSource: '/assets/scenes/guild-tattoos-pass-for-papers-at-the-gate.webp',
    repositoryPath: 'assets/images/content/scenes/guild-tattoos-pass-for-papers-at-the-gate.webp',
  },
  {
    id: 'scenes-victor-receives-his-guild-tattoo-and-asks-a-favor',
    role: 'illustration',
    logicalSource: '/assets/scenes/victor-receives-his-guild-tattoo-and-asks-a-favor.webp',
    repositoryPath:
      'assets/images/content/scenes/victor-receives-his-guild-tattoo-and-asks-a-favor.webp',
  },
  {
    id: 'scenes-meet-the-lucky-palm-at-the-fairhaven-guildhall',
    role: 'illustration',
    logicalSource: '/assets/scenes/meet-the-lucky-palm-at-the-fairhaven-guildhall.webp',
    repositoryPath:
      'assets/images/content/scenes/meet-the-lucky-palm-at-the-fairhaven-guildhall.webp',
  },
  {
    id: 'scenes-consult-the-fairhaven-guildhall-quest-board',
    role: 'illustration',
    logicalSource: '/assets/scenes/consult-the-fairhaven-guildhall-quest-board.webp',
    repositoryPath: 'assets/images/content/scenes/consult-the-fairhaven-guildhall-quest-board.webp',
  },
  {
    id: 'scenes-giggles-hires-the-party-against-a-rival-alchemist',
    role: 'illustration',
    logicalSource: '/assets/scenes/giggles-hires-the-party-against-a-rival-alchemist.webp',
    repositoryPath:
      'assets/images/content/scenes/giggles-hires-the-party-against-a-rival-alchemist.webp',
  },
  {
    id: 'scenes-penelope-shows-the-party-her-original-recipes',
    role: 'illustration',
    logicalSource: '/assets/scenes/penelope-shows-the-party-her-original-recipes.webp',
    repositoryPath:
      'assets/images/content/scenes/penelope-shows-the-party-her-original-recipes.webp',
  },
  {
    id: 'scenes-green-cloaked-shadows-lead-to-a-gambling-den',
    role: 'illustration',
    logicalSource: '/assets/scenes/green-cloaked-shadows-lead-to-a-gambling-den.webp',
    repositoryPath:
      'assets/images/content/scenes/green-cloaked-shadows-lead-to-a-gambling-den.webp',
  },
  {
    id: 'scenes-devan-drinks-with-borris-and-receives-the-endless-flask',
    role: 'illustration',
    logicalSource: '/assets/scenes/devan-drinks-with-borris-and-receives-the-endless-flask.webp',
    repositoryPath:
      'assets/images/content/scenes/devan-drinks-with-borris-and-receives-the-endless-flask.webp',
  },
  {
    id: 'scenes-jim-wakes-william-with-light-s-unidentified-drops',
    role: 'illustration',
    logicalSource: '/assets/scenes/jim-wakes-william-with-light-s-unidentified-drops.webp',
    repositoryPath:
      'assets/images/content/scenes/jim-wakes-william-with-light-s-unidentified-drops.webp',
  },
  {
    id: 'scenes-the-party-breaks-into-mortimer-s-shop',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-breaks-into-mortimer-s-shop.webp',
    repositoryPath: 'assets/images/content/scenes/the-party-breaks-into-mortimer-s-shop.webp',
  },
  {
    id: 'scenes-the-party-escapes-mortimer-s-chimera-and-time-bomb',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-escapes-mortimer-s-chimera-and-time-bomb.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-escapes-mortimer-s-chimera-and-time-bomb.webp',
  },
  {
    id: 'scenes-mortimer-s-shop-explodes-and-the-party-is-arrested',
    role: 'illustration',
    logicalSource: '/assets/scenes/mortimer-s-shop-explodes-and-the-party-is-arrested.webp',
    repositoryPath:
      'assets/images/content/scenes/mortimer-s-shop-explodes-and-the-party-is-arrested.webp',
  },
  {
    id: 'scenes-jim-tells-the-truth-at-the-court-hearing',
    role: 'illustration',
    logicalSource: '/assets/scenes/jim-tells-the-truth-at-the-court-hearing.webp',
    repositoryPath: 'assets/images/content/scenes/jim-tells-the-truth-at-the-court-hearing.webp',
  },
  {
    id: 'scenes-swift-tames-a-demon-possessed-flying-broom',
    role: 'illustration',
    logicalSource: '/assets/scenes/swift-tames-a-demon-possessed-flying-broom.webp',
    repositoryPath: 'assets/images/content/scenes/swift-tames-a-demon-possessed-flying-broom.webp',
  },
  {
    id: 'scenes-swift-disrupts-the-festival-of-the-heroes-announcement',
    role: 'illustration',
    logicalSource: '/assets/scenes/swift-disrupts-the-festival-of-the-heroes-announcement.webp',
    repositoryPath:
      'assets/images/content/scenes/swift-disrupts-the-festival-of-the-heroes-announcement.webp',
  },
  {
    id: 'scenes-swift-refuses-the-demon-broom-for-100-gp',
    role: 'illustration',
    logicalSource: '/assets/scenes/swift-refuses-the-demon-broom-for-100-gp.webp',
    repositoryPath: 'assets/images/content/scenes/swift-refuses-the-demon-broom-for-100-gp.webp',
  },
  {
    id: 'scenes-fix-joins-lucky-palm-and-the-guild-under-a-fake-tattoo',
    role: 'illustration',
    logicalSource: '/assets/scenes/fix-joins-lucky-palm-and-the-guild-under-a-fake-tattoo.webp',
    repositoryPath:
      'assets/images/content/scenes/fix-joins-lucky-palm-and-the-guild-under-a-fake-tattoo.webp',
  },
  {
    id: 'scenes-devan-drunkenly-reveals-jim-s-name-to-fix',
    role: 'illustration',
    logicalSource: '/assets/scenes/devan-drunkenly-reveals-jim-s-name-to-fix.webp',
    repositoryPath: 'assets/images/content/scenes/devan-drunkenly-reveals-jim-s-name-to-fix.webp',
  },
  {
    id: 'scenes-monster-summoning-wizards-destroy-fairhaven',
    role: 'illustration',
    logicalSource: '/assets/scenes/monster-summoning-wizards-destroy-fairhaven.webp',
    repositoryPath: 'assets/images/content/scenes/monster-summoning-wizards-destroy-fairhaven.webp',
  },
  {
    id: 'scenes-swift-frees-and-steals-the-demon-broom',
    role: 'illustration',
    logicalSource: '/assets/scenes/swift-frees-and-steals-the-demon-broom.webp',
    repositoryPath: 'assets/images/content/scenes/swift-frees-and-steals-the-demon-broom.webp',
  },
  {
    id: 'scenes-jim-and-victor-rescue-abraham-from-the-guildhall-stables',
    role: 'illustration',
    logicalSource: '/assets/scenes/jim-and-victor-rescue-abraham-from-the-guildhall-stables.webp',
    repositoryPath:
      'assets/images/content/scenes/jim-and-victor-rescue-abraham-from-the-guildhall-stables.webp',
  },
  {
    id: 'scenes-the-party-evacuates-civilians-aboard-the-third-ship',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-evacuates-civilians-aboard-the-third-ship.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-evacuates-civilians-aboard-the-third-ship.webp',
  },
  {
    id: 'scenes-three-adventurers-win-a-cage-fight-to-the-death',
    role: 'illustration',
    logicalSource: '/assets/scenes/three-adventurers-win-a-cage-fight-to-the-death.webp',
    repositoryPath:
      'assets/images/content/scenes/three-adventurers-win-a-cage-fight-to-the-death.webp',
  },
  {
    id: 'scenes-the-survivors-sail-for-verdant-haven',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-survivors-sail-for-verdant-haven.webp',
    repositoryPath: 'assets/images/content/scenes/the-survivors-sail-for-verdant-haven.webp',
  },
  {
    id: 'scenes-picking-up-swift-at-nimbus',
    role: 'illustration',
    logicalSource: '/assets/scenes/picking-up-swift-at-nimbus.webp',
    repositoryPath: 'assets/images/content/scenes/picking-up-swift-at-nimbus.webp',
  },
  {
    id: 'scenes-the-party-reunites-on-the-docks',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-reunites-on-the-docks.webp',
    repositoryPath: 'assets/images/content/scenes/the-party-reunites-on-the-docks.webp',
  },
  {
    id: 'scenes-garran-comes-for-the-cruiser',
    role: 'illustration',
    logicalSource: '/assets/scenes/garran-comes-for-the-cruiser.webp',
    repositoryPath: 'assets/images/content/scenes/garran-comes-for-the-cruiser.webp',
  },
  {
    id: 'pcs-fix-portrait',
    role: 'avatar',
    logicalSource: '/assets/pcs/fix-portrait.webp',
    repositoryPath: 'assets/images/content/pcs/fix-portrait.webp',
  },
  {
    id: 'npcs-sergeant-collins-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/sergeant-collins-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/sergeant-collins-portrait.webp',
  },
  {
    id: 'npcs-ilsa-corrow-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/ilsa-corrow-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/ilsa-corrow-portrait.webp',
  },
  {
    id: 'npcs-dust-lost-sailor-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/dust-lost-sailor-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/dust-lost-sailor-portrait.webp',
  },
  {
    id: 'scenes-running-from-the-battle-cruiser',
    role: 'illustration',
    logicalSource: '/assets/scenes/running-from-the-battle-cruiser.webp',
    repositoryPath: 'assets/images/content/scenes/running-from-the-battle-cruiser.webp',
  },
  {
    id: 'scenes-boarding-ride-the-lightning',
    role: 'illustration',
    logicalSource: '/assets/scenes/boarding-ride-the-lightning.webp',
    repositoryPath: 'assets/images/content/scenes/boarding-ride-the-lightning.webp',
  },
  {
    id: 'location-illustration-nimbus-harbour-ferry-quay',
    role: 'illustration',
    logicalSource: '/assets/locations/nimbus-harbour-ferry-quay-illustration.webp',
    repositoryPath: 'assets/images/content/locations/nimbus-harbour-ferry-quay-illustration.webp',
  },
  {
    id: 'location-illustration-sky-bridge-ferry',
    role: 'illustration',
    logicalSource: '/assets/locations/sky-bridge-ferry-illustration.webp',
    repositoryPath: 'assets/images/content/locations/sky-bridge-ferry-illustration.webp',
  },
  {
    id: 'location-illustration-beasts-and-dwarf-s-airship-decks',
    role: 'illustration',
    logicalSource: '/assets/locations/beasts-and-dwarf-s-airship-decks-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/beasts-and-dwarf-s-airship-decks-illustration.webp',
  },
  {
    id: 'location-illustration-skynet-nimbus-crossing',
    role: 'illustration',
    logicalSource: '/assets/locations/skynet-nimbus-crossing-illustration.webp',
    repositoryPath: 'assets/images/content/locations/skynet-nimbus-crossing-illustration.webp',
  },
  {
    id: 'location-map-skynet-nimbus-crossing',
    role: 'map',
    logicalSource: '/assets/maps/skynet-nimbus-crossing.jpg',
    repositoryPath: 'assets/images/maps/skynet-nimbus-crossing.png',
  },
  {
    id: 'location-illustration-master-of-puppets-commanders-office',
    role: 'illustration',
    logicalSource: '/assets/locations/master-of-puppets-commanders-office-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/master-of-puppets-commanders-office-illustration.webp',
  },
  {
    id: 'location-map-master-of-puppets-commanders-office',
    role: 'map',
    logicalSource: '/assets/maps/master-of-puppets-commanders-office.jpg',
    repositoryPath: 'assets/images/maps/master-of-puppets-commanders-office.png',
  },
  {
    id: 'location-illustration-master-of-puppets-gun-deck',
    role: 'illustration',
    logicalSource: '/assets/locations/master-of-puppets-gun-deck-illustration.webp',
    repositoryPath: 'assets/images/content/locations/master-of-puppets-gun-deck-illustration.webp',
  },
  {
    id: 'location-illustration-ride-the-lightning-main-deck',
    role: 'illustration',
    logicalSource: '/assets/locations/ride-the-lightning-main-deck-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/ride-the-lightning-main-deck-illustration.webp',
  },
  {
    id: 'location-illustration-ride-the-lightning-gun-deck',
    role: 'illustration',
    logicalSource: '/assets/locations/ride-the-lightning-gun-deck-illustration.webp',
    repositoryPath: 'assets/images/content/locations/ride-the-lightning-gun-deck-illustration.webp',
  },
  {
    id: 'location-map-nimbus-sky-bridge-landing',
    role: 'map',
    logicalSource: '/assets/maps/nimbus-sky-bridge-landing.jpg',
    repositoryPath: 'assets/images/maps/nimbus-sky-bridge-landing.png',
  },
  {
    id: 'location-map-skynet-sky-bridge-landing',
    role: 'map',
    logicalSource: '/assets/maps/skynet-sky-bridge-landing.jpg',
    repositoryPath: 'assets/images/maps/skynet-sky-bridge-landing.png',
  },
  {
    id: 'location-illustration-skynet-sky-bridge-landing',
    role: 'illustration',
    logicalSource: '/assets/locations/skynet-sky-bridge-landing-illustration.webp',
    repositoryPath: 'assets/images/content/locations/skynet-sky-bridge-landing-illustration.webp',
  },
  {
    id: 'location-map-night-mothers-church',
    role: 'map',
    logicalSource: '/assets/maps/night-mothers-church.jpg',
    repositoryPath: 'assets/images/maps/night-mothers-church.png',
  },
  {
    id: 'location-illustration-night-mothers-church',
    role: 'illustration',
    logicalSource: '/assets/locations/night-mothers-church-illustration.webp',
    repositoryPath: 'assets/images/content/locations/night-mothers-church-illustration.webp',
  },
  {
    id: 'location-map-temple-of-the-watchers',
    role: 'map',
    logicalSource: '/assets/maps/temple-of-the-watchers.jpg',
    repositoryPath: 'assets/images/maps/temple-of-the-watchers.png',
  },
  {
    id: 'location-illustration-temple-of-the-watchers',
    role: 'illustration',
    logicalSource: '/assets/locations/temple-of-the-watchers-illustration.webp',
    repositoryPath: 'assets/images/content/locations/temple-of-the-watchers-illustration.webp',
  },
  {
    id: 'location-map-ride-the-lightning-main-deck',
    role: 'map',
    logicalSource: '/assets/maps/ride-the-lightning-main-deck.jpg',
    repositoryPath: 'assets/images/maps/ride-the-lightning-main-deck.png',
  },
  {
    id: 'location-map-master-of-puppets-main-deck',
    role: 'map',
    logicalSource: '/assets/maps/master-of-puppets-main-deck.jpg',
    repositoryPath: 'assets/images/maps/master-of-puppets-main-deck.png',
  },
  {
    id: 'location-map-ride-the-lightning-gun-deck',
    role: 'map',
    logicalSource: '/assets/maps/ride-the-lightning-gun-deck.jpg',
    repositoryPath: 'assets/images/maps/ride-the-lightning-gun-deck.png',
  },
  {
    id: 'location-map-master-of-puppets-gun-deck',
    role: 'map',
    logicalSource: '/assets/maps/master-of-puppets-gun-deck.jpg',
    repositoryPath: 'assets/images/maps/master-of-puppets-gun-deck.png',
  },
  {
    id: 'location-map-sky-bridge-ferry',
    role: 'map',
    logicalSource: '/assets/maps/sky-bridge-ferry.jpg',
    repositoryPath: 'assets/images/maps/sky-bridge-ferry.png',
  },
  {
    id: 'location-map-beasts-and-dwarf-s-airship',
    role: 'map',
    logicalSource: '/assets/maps/beasts-and-dwarf-s-airship.jpg',
    repositoryPath: 'assets/images/maps/beasts-and-dwarf-s-airship.png',
  },
  {
    id: 'location-map-borris-s-gambling-den',
    role: 'map',
    logicalSource: '/assets/maps/borris-s-gambling-den.jpg',
    repositoryPath: 'assets/images/maps/borris-s-gambling-den.png',
  },
  {
    id: 'location-map-nimbus-harbour-ferry-quay',
    role: 'map',
    logicalSource: '/assets/maps/nimbus-harbour-ferry-quay.jpg',
    repositoryPath: 'assets/images/maps/nimbus-harbour-ferry-quay.png',
  },
  {
    id: 'location-map-hekra',
    role: 'map',
    logicalSource: '/assets/maps/hekra.jpg',
    repositoryPath: 'assets/images/maps/hekra.png',
  },
  {
    id: 'location-map-vharza',
    role: 'map',
    logicalSource: '/assets/maps/vharza.jpg',
    repositoryPath: 'assets/images/maps/vharza.png',
  },
  {
    id: 'location-map-korga',
    role: 'map',
    logicalSource: '/assets/maps/korga.jpg',
    repositoryPath: 'assets/images/maps/korga.png',
  },
  {
    id: 'location-map-hekragoth',
    role: 'map',
    logicalSource: '/assets/maps/hekragoth.jpg',
    repositoryPath: 'assets/images/maps/hekragoth.png',
  },
  {
    id: 'location-map-khardum',
    role: 'map',
    logicalSource: '/assets/maps/khardum.jpg',
    repositoryPath: 'assets/images/maps/khardum.png',
  },
  {
    id: 'location-map-vharzakar',
    role: 'map',
    logicalSource: '/assets/maps/vharzakar.jpg',
    repositoryPath: 'assets/images/maps/vharzakar.png',
  },
  {
    id: 'location-map-wargol',
    role: 'map',
    logicalSource: '/assets/maps/wargol.jpg',
    repositoryPath: 'assets/images/maps/wargol.png',
  },
  {
    id: 'location-map-drakemoor',
    role: 'map',
    logicalSource: '/assets/maps/drakemoor.jpg',
    repositoryPath: 'assets/images/maps/drakemoor.png',
  },
  {
    id: 'location-map-aetherion',
    role: 'map',
    logicalSource: '/assets/maps/aetherion.jpg',
    repositoryPath: 'assets/images/maps/aetherion.png',
  },
  {
    id: 'location-map-the-sundered-march',
    role: 'map',
    logicalSource: '/assets/maps/the-sundered-march.jpg',
    repositoryPath: 'assets/images/maps/the-sundered-march.png',
  },
  {
    id: 'location-map-reve',
    role: 'map',
    logicalSource: '/assets/maps/reve.jpg',
    repositoryPath: 'assets/images/maps/reve.png',
  },
  {
    id: 'location-map-selane',
    role: 'map',
    logicalSource: '/assets/maps/selane.jpg',
    repositoryPath: 'assets/images/maps/selane.png',
  },
  {
    id: 'location-map-sylvaranth',
    role: 'map',
    logicalSource: '/assets/maps/sylvaranth.jpg',
    repositoryPath: 'assets/images/maps/sylvaranth.png',
  },
  {
    id: 'location-map-silencio',
    role: 'map',
    logicalSource: '/assets/maps/silencio.jpg',
    repositoryPath: 'assets/images/maps/silencio.png',
  },
  {
    id: 'location-map-ehoz',
    role: 'map',
    logicalSource: '/assets/maps/ehoz.jpg',
    repositoryPath: 'assets/images/maps/ehoz.png',
  },
  {
    id: 'location-map-korgar',
    role: 'map',
    logicalSource: '/assets/maps/korgar.jpg',
    repositoryPath: 'assets/images/maps/korgar.png',
  },
  {
    id: 'location-map-continent-of-the-dead',
    role: 'map',
    logicalSource: '/assets/maps/continent-of-the-dead.jpg',
    repositoryPath: 'assets/images/maps/continent-of-the-dead.png',
  },
  {
    id: 'location-map-the-marshal-s-waters',
    role: 'map',
    logicalSource: '/assets/maps/the-marshal-s-waters.jpg',
    repositoryPath: 'assets/images/maps/the-marshal-s-waters.png',
  },
  {
    id: 'location-map-the-old-battlefield',
    role: 'map',
    logicalSource: '/assets/maps/the-old-battlefield.jpg',
    repositoryPath: 'assets/images/maps/the-old-battlefield.png',
  },
  {
    id: 'location-map-ethium',
    role: 'map',
    logicalSource: '/assets/maps/ethium.jpg',
    repositoryPath: 'assets/images/maps/ethium.png',
  },
  {
    id: 'location-map-world',
    role: 'map',
    logicalSource: '/assets/maps/world.jpg',
    repositoryPath: 'assets/images/maps/world.png',
  },
  {
    id: 'location-map-three-sky-kingdoms',
    role: 'map',
    logicalSource: '/assets/maps/three-sky-kingdoms.jpg',
    repositoryPath: 'assets/images/maps/three-sky-kingdoms.png',
  },
  {
    id: 'location-illustration-three-sky-kingdoms',
    role: 'illustration',
    logicalSource: '/assets/locations/three-sky-kingdoms-illustration.webp',
    repositoryPath: 'assets/images/content/locations/three-sky-kingdoms-illustration.webp',
  },
  {
    id: 'location-map-nimbus',
    role: 'map',
    logicalSource: '/assets/maps/nimbus.jpg',
    repositoryPath: 'assets/images/maps/nimbus.png',
  },
  {
    id: 'location-map-nimbus-harbour',
    role: 'map',
    logicalSource: '/assets/maps/nimbus-harbour.jpg',
    repositoryPath: 'assets/images/maps/nimbus-harbour.png',
  },
  {
    id: 'location-map-skynet',
    role: 'map',
    logicalSource: '/assets/maps/skynet.jpg',
    repositoryPath: 'assets/images/maps/skynet.png',
  },
  {
    id: 'location-map-skynet-airship-shipyard',
    role: 'map',
    logicalSource: '/assets/maps/skynet-airship-shipyard.jpg',
    repositoryPath: 'assets/images/maps/skynet-airship-shipyard.png',
  },
  {
    id: 'location-illustration-skynet',
    role: 'illustration',
    logicalSource: '/assets/locations/skynet-illustration.webp',
    repositoryPath: 'assets/images/content/locations/skynet-illustration.webp',
  },
  {
    id: 'location-map-tempest',
    role: 'map',
    logicalSource: '/assets/maps/tempest.jpg',
    repositoryPath: 'assets/images/maps/tempest.png',
  },
  {
    id: 'location-map-shadowpeak',
    role: 'map',
    logicalSource: '/assets/maps/shadowpeak.jpg',
    repositoryPath: 'assets/images/maps/shadowpeak.png',
  },
  {
    id: 'location-map-verdant-haven',
    role: 'map',
    logicalSource: '/assets/maps/verdant-haven.jpg',
    repositoryPath: 'assets/images/maps/verdant-haven.png',
  },
  {
    id: 'location-map-the-flying-whale',
    role: 'map',
    logicalSource: '/assets/maps/the-flying-whale.jpg',
    repositoryPath: 'assets/images/maps/the-flying-whale.png',
  },
  {
    id: 'location-map-rustmoor-guildhall',
    role: 'map',
    logicalSource: '/assets/maps/rustmoor-guildhall.jpg',
    repositoryPath: 'assets/images/maps/rustmoor-guildhall.png',
  },
  {
    id: 'location-map-scam-yard',
    role: 'map',
    logicalSource: '/assets/maps/scam-yard.jpg',
    repositoryPath: 'assets/images/maps/scam-yard.png',
  },
  {
    id: 'location-map-scrapwheel-mill',
    role: 'map',
    logicalSource: '/assets/maps/scrapwheel-mill.jpg',
    repositoryPath: 'assets/images/maps/scrapwheel-mill.png',
  },
  {
    id: 'location-map-the-crashed-battleship',
    role: 'map',
    logicalSource: '/assets/maps/the-crashed-battleship.jpg',
    repositoryPath: 'assets/images/maps/the-crashed-battleship.png',
  },
  {
    id: 'location-map-the-crashed-battleship-hold',
    role: 'map',
    logicalSource: '/assets/maps/the-crashed-battleship-hold.jpg',
    repositoryPath: 'assets/images/maps/the-crashed-battleship-hold.png',
  },
  {
    id: 'location-map-rustmoor',
    role: 'map',
    logicalSource: '/assets/maps/rustmoor.jpg',
    repositoryPath: 'assets/images/maps/rustmoor.png',
  },
  {
    id: 'location-map-fajanet',
    role: 'map',
    logicalSource: '/assets/maps/fajanet.jpg',
    repositoryPath: 'assets/images/maps/fajanet.png',
  },
  {
    id: 'location-map-badesh',
    role: 'map',
    logicalSource: '/assets/maps/badesh.jpg',
    repositoryPath: 'assets/images/maps/badesh.png',
  },
  {
    id: 'location-map-fairhaven',
    role: 'map',
    logicalSource: '/assets/maps/fairhaven.jpg',
    repositoryPath: 'assets/images/maps/fairhaven.png',
  },
  {
    id: 'location-map-tombe',
    role: 'map',
    logicalSource: '/assets/maps/tombe.jpg',
    repositoryPath: 'assets/images/maps/tombe.png',
  },
  {
    id: 'location-map-the-caves-of-steel',
    role: 'map',
    logicalSource: '/assets/maps/the-caves-of-steel.jpg',
    repositoryPath: 'assets/images/maps/the-caves-of-steel.png',
  },
  {
    id: 'location-map-onana-tempest-s-estate',
    role: 'map',
    logicalSource: '/assets/maps/onana-tempest-s-estate.jpg',
    repositoryPath: 'assets/images/maps/onana-tempest-s-estate.png',
  },
  {
    id: 'location-map-gruumsh-war-temple',
    role: 'map',
    logicalSource: '/assets/maps/gruumsh-war-temple.jpg',
    repositoryPath: 'assets/images/maps/gruumsh-war-temple.png',
  },
  {
    id: 'location-illustration-gruumsh-war-temple',
    role: 'illustration',
    logicalSource: '/assets/locations/gruumsh-war-temple-illustration.webp',
    repositoryPath: 'assets/images/content/locations/gruumsh-war-temple-illustration.webp',
  },
  {
    id: 'location-map-skynet-s-second-best-inn',
    role: 'map',
    logicalSource: '/assets/maps/skynet-s-second-best-inn.jpg',
    repositoryPath: 'assets/images/maps/skynet-s-second-best-inn-and-stables.png',
  },
  {
    id: 'location-map-dining-room-at-skynet-s-second-best-inn',
    role: 'map',
    logicalSource: '/assets/maps/dining-room-at-skynet-s-second-best-inn.jpg',
    repositoryPath: 'assets/images/maps/dining-room-at-skynet-s-second-best-inn.png',
  },
  {
    id: 'location-map-stables-at-skynet-s-second-best-inn',
    role: 'map',
    logicalSource: '/assets/maps/stables-at-skynet-s-second-best-inn.jpg',
    repositoryPath: 'assets/images/maps/stables-at-skynet-s-second-best-inn.png',
  },
  {
    id: 'location-map-swift-s-room-at-skynet-s-second-best-inn',
    role: 'map',
    logicalSource: '/assets/maps/swift-s-room-at-skynet-s-second-best-inn.jpg',
    repositoryPath: 'assets/images/maps/swift-s-room-at-skynet-s-second-best-inn.png',
  },
  {
    id: 'location-illustration-bessy-s-nimbus-stall',
    role: 'illustration',
    logicalSource: '/assets/locations/bessy-s-nimbus-stall-illustration.webp',
    repositoryPath: 'assets/images/content/locations/bessy-s-nimbus-stall-illustration.webp',
  },
  {
    id: 'location-illustration-borris-s-gambling-den',
    role: 'illustration',
    logicalSource: '/assets/locations/borris-s-gambling-den-illustration.webp',
    repositoryPath: 'assets/images/content/locations/borris-s-gambling-den-illustration.webp',
  },
  {
    id: 'location-illustration-dining-room-at-skynet-s-second-best-inn',
    role: 'illustration',
    logicalSource: '/assets/locations/dining-room-at-skynet-s-second-best-inn-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/dining-room-at-skynet-s-second-best-inn-illustration.webp',
  },
  {
    id: 'location-illustration-nimbus-harbour',
    role: 'illustration',
    logicalSource: '/assets/locations/nimbus-harbour-illustration.webp',
    repositoryPath: 'assets/images/content/locations/nimbus-harbour-illustration.webp',
  },
  {
    id: 'location-illustration-nimbus-market',
    role: 'illustration',
    logicalSource: '/assets/locations/nimbus-market-illustration.webp',
    repositoryPath: 'assets/images/content/locations/nimbus-market-illustration.webp',
  },
  {
    id: 'location-illustration-onana-tempest-s-estate',
    role: 'illustration',
    logicalSource: '/assets/locations/onana-tempest-s-estate-illustration.webp',
    repositoryPath: 'assets/images/content/locations/onana-tempest-s-estate-illustration.webp',
  },
  {
    id: 'location-illustration-skynet-airship-shipyard',
    role: 'illustration',
    logicalSource: '/assets/locations/skynet-airship-shipyard-illustration.webp',
    repositoryPath: 'assets/images/content/locations/skynet-airship-shipyard-illustration.webp',
  },
  {
    id: 'location-illustration-skynet-coin-dealer',
    role: 'illustration',
    logicalSource: '/assets/locations/skynet-coin-dealer-illustration.webp',
    repositoryPath: 'assets/images/content/locations/skynet-coin-dealer-illustration.webp',
  },
  {
    id: 'location-illustration-skynet-magic-artifact-shop',
    role: 'illustration',
    logicalSource: '/assets/locations/skynet-magic-artifact-shop-illustration.webp',
    repositoryPath: 'assets/images/content/locations/skynet-magic-artifact-shop-illustration.webp',
  },
  {
    id: 'location-illustration-skynet-market-square',
    role: 'illustration',
    logicalSource: '/assets/locations/skynet-market-square-illustration.webp',
    repositoryPath: 'assets/images/content/locations/skynet-market-square-illustration.webp',
  },
  {
    id: 'location-illustration-stables-at-skynet-s-second-best-inn',
    role: 'illustration',
    logicalSource: '/assets/locations/stables-at-skynet-s-second-best-inn-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/stables-at-skynet-s-second-best-inn-illustration.webp',
  },
  {
    id: 'location-illustration-stefanio-s-magic-shop',
    role: 'illustration',
    logicalSource: '/assets/locations/stefanio-s-magic-shop-illustration.webp',
    repositoryPath: 'assets/images/content/locations/stefanio-s-magic-shop-illustration.webp',
  },
  {
    id: 'location-illustration-swift-s-room-at-skynet-s-second-best-inn',
    role: 'illustration',
    logicalSource: '/assets/locations/swift-s-room-at-skynet-s-second-best-inn-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/swift-s-room-at-skynet-s-second-best-inn-illustration.webp',
  },
  {
    id: 'location-map-temple-of-the-serpent-eclipse',
    role: 'map',
    logicalSource: '/assets/maps/temple-of-the-serpent-eclipse.jpg',
    repositoryPath: 'assets/images/maps/temple-of-the-serpent-eclipse.png',
  },
  {
    id: 'location-map-gruumsh-temple-main-hall',
    role: 'map',
    logicalSource: '/assets/maps/gruumsh-temple-main-hall.jpg',
    repositoryPath: 'assets/images/maps/gruumsh-temple-main-hall.png',
  },
  {
    id: 'location-illustration-gruumsh-temple-main-hall',
    role: 'illustration',
    logicalSource: '/assets/locations/gruumsh-temple-main-hall-illustration.webp',
    repositoryPath: 'assets/images/content/locations/gruumsh-temple-main-hall-illustration.webp',
  },
  {
    id: 'location-map-gruumsh-temple-library',
    role: 'map',
    logicalSource: '/assets/maps/gruumsh-temple-library.jpg',
    repositoryPath: 'assets/images/maps/gruumsh-temple-library.png',
  },
  {
    id: 'location-illustration-gruumsh-temple-library',
    role: 'illustration',
    logicalSource: '/assets/locations/gruumsh-temple-library-illustration.webp',
    repositoryPath: 'assets/images/content/locations/gruumsh-temple-library-illustration.webp',
  },
  {
    id: 'location-map-gruumsh-temple-ritual-room',
    role: 'map',
    logicalSource: '/assets/maps/gruumsh-temple-ritual-room.jpg',
    repositoryPath: 'assets/images/maps/gruumsh-temple-ritual-room.png',
  },
  {
    id: 'location-illustration-gruumsh-temple-ritual-room',
    role: 'illustration',
    logicalSource: '/assets/locations/gruumsh-temple-ritual-room-illustration.webp',
    repositoryPath: 'assets/images/content/locations/gruumsh-temple-ritual-room-illustration.webp',
  },
  {
    id: 'location-map-gruumsh-temple-blood-hall',
    role: 'map',
    logicalSource: '/assets/maps/gruumsh-temple-blood-hall.jpg',
    repositoryPath: 'assets/images/maps/gruumsh-temple-blood-hall.png',
  },
  {
    id: 'location-illustration-gruumsh-temple-blood-hall',
    role: 'illustration',
    logicalSource: '/assets/locations/gruumsh-temple-blood-hall-illustration.webp',
    repositoryPath: 'assets/images/content/locations/gruumsh-temple-blood-hall-illustration.webp',
  },
  {
    id: 'location-map-jim-s-room-at-skynet-s-second-best-inn',
    role: 'map',
    logicalSource: '/assets/maps/jim-s-room-at-skynet-s-second-best-inn.jpg',
    repositoryPath: 'assets/images/maps/jim-s-room-at-skynet-s-second-best-inn.png',
  },
  {
    id: 'location-illustration-jim-s-room-at-skynet-s-second-best-inn',
    role: 'illustration',
    logicalSource: '/assets/locations/jim-s-room-at-skynet-s-second-best-inn-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/jim-s-room-at-skynet-s-second-best-inn-illustration.webp',
  },
  {
    id: 'location-map-serpent-eclipse-dungeon-entrance',
    role: 'map',
    logicalSource: '/assets/maps/serpent-eclipse-dungeon-entrance.jpg',
    repositoryPath: 'assets/images/maps/serpent-eclipse-dungeon-entrance.png',
  },
  {
    id: 'location-illustration-serpent-eclipse-dungeon-entrance',
    role: 'illustration',
    logicalSource: '/assets/locations/serpent-eclipse-dungeon-entrance-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/serpent-eclipse-dungeon-entrance-illustration.webp',
  },
  {
    id: 'location-map-serpent-eclipse-reception-hall',
    role: 'map',
    logicalSource: '/assets/maps/serpent-eclipse-reception-hall.jpg',
    repositoryPath: 'assets/images/maps/serpent-eclipse-reception-hall.png',
  },
  {
    id: 'location-illustration-serpent-eclipse-reception-hall',
    role: 'illustration',
    logicalSource: '/assets/locations/serpent-eclipse-reception-hall-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/serpent-eclipse-reception-hall-illustration.webp',
  },
  {
    id: 'location-map-serpent-eclipse-left-door-passage',
    role: 'map',
    logicalSource: '/assets/maps/serpent-eclipse-left-door-passage.jpg',
    repositoryPath: 'assets/images/maps/serpent-eclipse-left-door-passage.png',
  },
  {
    id: 'location-illustration-serpent-eclipse-left-door-passage',
    role: 'illustration',
    logicalSource: '/assets/locations/serpent-eclipse-left-door-passage-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/serpent-eclipse-left-door-passage-illustration.webp',
  },
  {
    id: 'location-map-serpent-eclipse-shadow-arena',
    role: 'map',
    logicalSource: '/assets/maps/serpent-eclipse-shadow-arena.jpg',
    repositoryPath: 'assets/images/maps/serpent-eclipse-shadow-arena.png',
  },
  {
    id: 'location-illustration-serpent-eclipse-maze',
    role: 'illustration',
    logicalSource: '/assets/locations/serpent-eclipse-maze-illustration.webp',
    repositoryPath: 'assets/images/content/locations/serpent-eclipse-maze-illustration.webp',
  },
  {
    id: 'location-map-serpent-eclipse-crystal-oasis',
    role: 'map',
    logicalSource: '/assets/maps/serpent-eclipse-crystal-oasis.jpg',
    repositoryPath: 'assets/images/maps/serpent-eclipse-crystal-oasis.png',
  },
  {
    id: 'location-map-serpent-eclipse-far-landing',
    role: 'map',
    logicalSource: '/assets/maps/serpent-eclipse-far-landing.jpg',
    repositoryPath: 'assets/images/maps/serpent-eclipse-far-landing.png',
  },
  {
    id: 'location-illustration-serpent-eclipse-far-landing',
    role: 'illustration',
    logicalSource: '/assets/locations/serpent-eclipse-far-landing-illustration.webp',
    repositoryPath: 'assets/images/content/locations/serpent-eclipse-far-landing-illustration.webp',
  },
  {
    id: 'location-map-serpent-eclipse-flooded-cavern',
    role: 'map',
    logicalSource: '/assets/maps/serpent-eclipse-flooded-cavern.jpg',
    repositoryPath: 'assets/images/maps/serpent-eclipse-flooded-cavern.png',
  },
  {
    id: 'location-map-serpent-eclipse-golden-tree-chamber',
    role: 'map',
    logicalSource: '/assets/maps/serpent-eclipse-golden-tree-chamber.jpg',
    repositoryPath: 'assets/images/maps/serpent-eclipse-golden-tree-chamber.png',
  },
  {
    id: 'location-map-serpent-eclipse-pillar-chamber',
    role: 'map',
    logicalSource: '/assets/maps/serpent-eclipse-pillar-chamber.jpg',
    repositoryPath: 'assets/images/maps/serpent-eclipse-pillar-chamber.png',
  },
  {
    id: 'location-map-serpent-eclipse-rest-chamber',
    role: 'map',
    logicalSource: '/assets/maps/serpent-eclipse-rest-chamber.jpg',
    repositoryPath: 'assets/images/maps/serpent-eclipse-rest-chamber.png',
  },
  {
    id: 'location-illustration-serpent-eclipse-rest-chamber',
    role: 'illustration',
    logicalSource: '/assets/locations/serpent-eclipse-rest-chamber-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/serpent-eclipse-rest-chamber-illustration.webp',
  },
  {
    id: 'location-map-serpent-eclipse-waterfall-descent',
    role: 'map',
    logicalSource: '/assets/maps/serpent-eclipse-waterfall-descent.jpg',
    repositoryPath: 'assets/images/maps/serpent-eclipse-waterfall-descent.png',
  },
  {
    id: 'esia',
    role: 'avatar',
    logicalSource: '/assets/npcs/esia.webp',
    repositoryPath: 'assets/images/content/npcs/esia.webp',
  },
  {
    id: 'sarogarth',
    role: 'avatar',
    logicalSource: '/assets/npcs/sarogarth.webp',
    repositoryPath: 'assets/images/content/npcs/sarogarth.webp',
  },
  {
    id: 'bob-the-merchant',
    role: 'avatar',
    logicalSource: '/assets/npcs/bob-the-merchant.webp',
    repositoryPath: 'assets/images/content/npcs/bob-the-merchant.webp',
  },
  {
    id: 'grimgor-the-bloody',
    role: 'avatar',
    logicalSource: '/assets/npcs/grimgor-the-bloody.webp',
    repositoryPath: 'assets/images/content/npcs/grimgor-the-bloody.webp',
  },
  {
    id: 'sylvia',
    role: 'avatar',
    logicalSource: '/assets/npcs/sylvia.webp',
    repositoryPath: 'assets/images/content/npcs/sylvia.webp',
  },
  {
    id: 'knukkles',
    role: 'avatar',
    logicalSource: '/assets/npcs/knukkles.webp',
    repositoryPath: 'assets/images/content/npcs/knukkles.webp',
  },
  {
    id: 'bob-the-gate-troll',
    role: 'avatar',
    logicalSource: '/assets/npcs/bob-the-gate-troll.webp',
    repositoryPath: 'assets/images/content/npcs/bob-the-gate-troll.webp',
  },
  {
    id: 'dax',
    role: 'avatar',
    logicalSource: '/assets/npcs/dax.webp',
    repositoryPath: 'assets/images/content/npcs/dax.webp',
  },
  {
    id: 'sylf',
    role: 'avatar',
    logicalSource: '/assets/npcs/sylf.webp',
    repositoryPath: 'assets/images/content/npcs/sylf.webp',
  },
  {
    id: 'location-illustration-serpent-eclipse-crystal-oasis',
    role: 'illustration',
    logicalSource: '/assets/locations/serpent-eclipse-crystal-oasis-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/serpent-eclipse-crystal-oasis-illustration.webp',
  },
  {
    id: 'location-illustration-sylvias-flying-bazaar',
    role: 'illustration',
    logicalSource: '/assets/locations/sylvias-flying-bazaar-illustration.webp',
    repositoryPath: 'assets/images/content/locations/sylvias-flying-bazaar-illustration.webp',
  },
  {
    id: 'location-illustration-nimbus',
    role: 'illustration',
    logicalSource: '/assets/locations/nimbus-illustration.webp',
    repositoryPath: 'assets/images/content/locations/nimbus-illustration.webp',
  },
  {
    id: 'location-illustration-tempest',
    role: 'illustration',
    logicalSource: '/assets/locations/tempest-illustration.webp',
    repositoryPath: 'assets/images/content/locations/tempest-illustration.webp',
  },
  {
    id: 'location-illustration-serpent-eclipse-golden-tree-chamber',
    role: 'illustration',
    logicalSource: '/assets/locations/serpent-eclipse-golden-tree-chamber-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/serpent-eclipse-golden-tree-chamber-illustration.webp',
  },
  {
    id: 'location-illustration-the-crater-bridge',
    role: 'illustration',
    logicalSource: '/assets/locations/the-crater-bridge-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-crater-bridge-illustration.webp',
  },
  {
    id: 'location-illustration-shadowpeak-mining-operation',
    role: 'illustration',
    logicalSource: '/assets/locations/shadowpeak-mining-operation-illustration.webp',
    repositoryPath: 'assets/images/content/locations/shadowpeak-mining-operation-illustration.webp',
  },
  {
    id: 'location-illustration-serpent-eclipse-pillar-chamber',
    role: 'illustration',
    logicalSource: '/assets/locations/serpent-eclipse-pillar-chamber-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/serpent-eclipse-pillar-chamber-illustration.webp',
  },
  {
    id: 'location-illustration-serpent-eclipse-waterfall-descent',
    role: 'illustration',
    logicalSource: '/assets/locations/serpent-eclipse-waterfall-descent-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/serpent-eclipse-waterfall-descent-illustration.webp',
  },
  {
    id: 'location-illustration-serpent-eclipse-three-door-chamber',
    role: 'illustration',
    logicalSource: '/assets/locations/serpent-eclipse-three-door-chamber-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/serpent-eclipse-three-door-chamber-illustration.webp',
  },
  {
    id: 'location-illustration-serpent-eclipse-shadow-arena',
    role: 'illustration',
    logicalSource: '/assets/locations/serpent-eclipse-shadow-arena-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/serpent-eclipse-shadow-arena-illustration.webp',
  },
  {
    id: 'location-illustration-skynet-s-second-best-inn',
    role: 'illustration',
    logicalSource: '/assets/locations/skynet-s-second-best-inn-illustration.webp',
    repositoryPath: 'assets/images/content/locations/skynet-s-second-best-inn-illustration.webp',
  },
  {
    id: 'location-illustration-snowy-mountain-ruin',
    role: 'illustration',
    logicalSource: '/assets/locations/snowy-mountain-ruin-illustration.webp',
    repositoryPath: 'assets/images/content/locations/snowy-mountain-ruin-illustration.webp',
  },
  {
    id: 'location-illustration-the-nest',
    role: 'illustration',
    logicalSource: '/assets/locations/the-nest-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-nest-illustration.webp',
  },
  {
    id: 'location-illustration-fajanet-guildhall',
    role: 'illustration',
    logicalSource: '/assets/locations/fajanet-guildhall-illustration.webp',
    repositoryPath: 'assets/images/content/locations/fajanet-guildhall-illustration.webp',
  },
  {
    id: 'location-illustration-fajanet',
    role: 'illustration',
    logicalSource: '/assets/locations/fajanet-illustration.webp',
    repositoryPath: 'assets/images/content/locations/fajanet-illustration.webp',
  },
  {
    id: 'location-illustration-giggles-and-gadgets',
    role: 'illustration',
    logicalSource: '/assets/locations/giggles-and-gadgets-illustration.webp',
    repositoryPath: 'assets/images/content/locations/giggles-and-gadgets-illustration.webp',
  },
  {
    id: 'location-illustration-mortimer-s-shop',
    role: 'illustration',
    logicalSource: '/assets/locations/mortimer-s-shop-illustration.webp',
    repositoryPath: 'assets/images/content/locations/mortimer-s-shop-illustration.webp',
  },
  {
    id: 'location-illustration-temple-of-the-serpent-eclipse',
    role: 'illustration',
    logicalSource: '/assets/locations/temple-of-the-serpent-eclipse-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/temple-of-the-serpent-eclipse-illustration.webp',
  },
  {
    id: 'location-illustration-the-blackstone',
    role: 'illustration',
    logicalSource: '/assets/locations/the-blackstone-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-blackstone-illustration.webp',
  },
  {
    id: 'location-illustration-fairhaven',
    role: 'illustration',
    logicalSource: '/assets/locations/fairhaven-illustration.webp',
    repositoryPath: 'assets/images/content/locations/fairhaven-illustration.webp',
  },
  {
    id: 'scenes-fairhaven-crater-from-above',
    role: 'illustration',
    logicalSource: '/assets/scenes/fairhaven-crater-from-above.webp',
    repositoryPath: 'assets/images/content/scenes/fairhaven-crater-from-above.webp',
  },
  {
    id: 'serpent-eclipse-flooded-cavern',
    role: 'illustration',
    logicalSource: '/assets/locations/serpent-eclipse-flooded-cavern.jpg',
    repositoryPath: 'assets/images/content/locations/serpent-eclipse-flooded-cavern.jpg',
  },
  {
    id: 'serpent-eclipse-lake-serpent',
    role: 'avatar',
    logicalSource: '/assets/beasts/serpent-eclipse-lake-serpent.jpg',
    repositoryPath: 'assets/images/content/beasts/serpent-eclipse-lake-serpent.jpg',
  },
  {
    id: 'serpent-eclipse-maze',
    role: 'map',
    logicalSource: '/assets/maps/serpent-eclipse-maze.jpg',
    repositoryPath: 'assets/images/maps/serpent-eclipse-maze.png',
  },
  {
    id: 'thornwall-maze',
    role: 'map',
    logicalSource: '/assets/maps/thornwall-maze.jpg',
    repositoryPath: 'assets/images/maps/thornwall-maze.png',
  },
  {
    id: 'serpent-eclipse-three-door-chamber',
    role: 'map',
    logicalSource: '/assets/maps/serpent-eclipse-three-door-chamber.jpg',
    repositoryPath: 'assets/images/maps/serpent-eclipse-three-door-chamber.png',
  },
  {
    id: 'captain-squawk',
    role: 'avatar',
    logicalSource: '/assets/beasts/captain-squawk.jpg',
    repositoryPath: 'assets/images/content/beasts/captain-squawk.jpg',
  },
  {
    id: 'sir-fabulous-divine-steed',
    role: 'avatar',
    logicalSource: '/assets/npcs/sir-fabulous-divine-steed.webp',
    repositoryPath: 'assets/images/content/npcs/sir-fabulous-divine-steed.webp',
  },
  {
    id: 'wolfie',
    role: 'avatar',
    logicalSource: '/assets/npcs/wolfie.webp',
    repositoryPath: 'assets/images/content/npcs/wolfie.webp',
  },
  {
    id: 'auren',
    role: 'avatar',
    logicalSource: '/assets/pcs/auren.jpg',
    repositoryPath: 'assets/images/content/pcs/auren.jpg',
  },
  {
    id: 'cassian',
    role: 'avatar',
    logicalSource: '/assets/pcs/cassian.jpg',
    repositoryPath: 'assets/images/content/pcs/cassian.jpg',
  },
  {
    id: 'devan',
    role: 'avatar',
    logicalSource: '/assets/pcs/devan.jpg',
    repositoryPath: 'assets/images/content/pcs/devan.webp',
  },
  {
    id: 'devan-armoured',
    role: 'avatar',
    logicalSource: '/assets/pcs/devan-armoured.jpg',
    repositoryPath: 'assets/images/content/pcs/devan-armoured.jpg',
  },
  {
    id: 'jim-kenku',
    role: 'avatar',
    logicalSource: '/assets/pcs/jim-kenku.jpg',
    repositoryPath: 'assets/images/content/pcs/jim-kenku.jpg',
  },
  {
    id: 'jim-ghost',
    role: 'avatar',
    logicalSource: '/assets/pcs/jim-ghost.webp',
    repositoryPath: 'assets/images/content/pcs/jim-ghost.webp',
  },
  {
    id: 'jim',
    role: 'avatar',
    logicalSource: '/assets/pcs/jim.jpg',
    repositoryPath: 'assets/images/content/pcs/jim.jpg',
  },
  {
    id: 'swift',
    role: 'avatar',
    logicalSource: '/assets/pcs/swift.jpg',
    repositoryPath: 'assets/images/content/pcs/swift.jpg',
  },
  {
    id: 'william',
    role: 'avatar',
    logicalSource: '/assets/pcs/william.jpg',
    repositoryPath: 'assets/images/content/pcs/william.jpg',
  },
  {
    id: 'theron',
    role: 'avatar',
    logicalSource: 'https://www.dndbeyond.com/avatars/52821/990/1581111423-155753427.jpeg',
    repositoryPath: 'assets/images/external/theron.jpeg',
  },
  {
    id: 'scenes-the-clogged-ferry-landing',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-clogged-ferry-landing.webp',
    repositoryPath: 'assets/images/content/scenes/the-clogged-ferry-landing.webp',
  },
  {
    id: 'scenes-the-ents-hold-the-shipyard',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-ents-hold-the-shipyard.webp',
    repositoryPath: 'assets/images/content/scenes/the-ents-hold-the-shipyard.webp',
  },
  {
    id: 'npcs-old-pell-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/old-pell-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/old-pell-portrait.webp',
  },
  {
    id: 'npcs-hollin-slowbough-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/hollin-slowbough-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/hollin-slowbough-portrait.webp',
  },
  {
    id: 'npcs-shipyard-ent-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/shipyard-ent-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/shipyard-ent-portrait.webp',
  },
  {
    id: 'npcs-tempest-soldier-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/tempest-soldier-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/tempest-soldier-portrait.webp',
  },
  {
    id: 'npcs-onana-tempest-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/onana-tempest-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/onana-tempest-portrait.webp',
  },
  {
    id: 'locations-nimbus-ferry-worker-portrait',
    role: 'avatar',
    logicalSource: '/assets/locations/nimbus-ferry-worker-portrait.webp',
    repositoryPath: 'assets/images/content/locations/nimbus-ferry-worker-portrait.webp',
  },
  {
    id: 'scenes-borris-shutters-the-casino',
    role: 'illustration',
    logicalSource: '/assets/scenes/borris-shutters-the-casino.webp',
    repositoryPath: 'assets/images/content/scenes/borris-shutters-the-casino.webp',
  },
  {
    id: 'scenes-the-hand-comes-for-jim',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-hand-comes-for-jim.webp',
    repositoryPath: 'assets/images/content/scenes/the-hand-comes-for-jim.webp',
  },
  {
    id: 'scenes-the-green-beam-over-the-sky-islands',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-green-beam-over-the-sky-islands.webp',
    repositoryPath: 'assets/images/content/scenes/the-green-beam-over-the-sky-islands.webp',
  },
  {
    id: 'scenes-the-green-pulse-over-the-sky-islands',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-green-pulse-over-the-sky-islands.webp',
    repositoryPath: 'assets/images/content/scenes/the-green-pulse-over-the-sky-islands.webp',
  },
  {
    id: 'npcs-silas-wren-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/silas-wren-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/silas-wren-portrait.webp',
  },
  {
    id: 'npcs-stefanio-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/stefanio-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/stefanio-portrait.webp',
  },
  {
    id: 'npcs-cloaked-snatcher-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/cloaked-snatcher-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/cloaked-snatcher-portrait.webp',
  },
  {
    id: 'npcs-brend-tempest-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/brend-tempest-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/brend-tempest-portrait.webp',
  },
  {
    id: 'npcs-anton-tempest-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/anton-tempest-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/anton-tempest-portrait.webp',
  },
  {
    id: 'npcs-tempest-patriarch-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/tempest-patriarch-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/tempest-patriarch-portrait.webp',
  },
  {
    id: 'npcs-esia-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/esia-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/esia-portrait.webp',
  },
  {
    id: 'npcs-brodus-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/brodus-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/brodus-portrait.webp',
  },
  {
    id: 'npcs-barbara-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/barbara-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/barbara-portrait.webp',
  },
  {
    id: 'npcs-throne-figure-in-jim-s-vision-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/throne-figure-in-jim-s-vision-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/throne-figure-in-jim-s-vision-portrait.webp',
  },
  {
    id: 'npcs-sarogarth-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/sarogarth-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/sarogarth-portrait.webp',
  },
  {
    id: 'npcs-sylf-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/sylf-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/sylf-portrait.webp',
  },
  {
    id: 'npcs-dax-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/dax-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/dax-portrait.webp',
  },
  {
    id: 'npcs-bernard-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/bernard-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/bernard-portrait.webp',
  },
  {
    id: 'npcs-bessy-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/bessy-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/bessy-portrait.webp',
  },
  {
    id: 'npcs-blackbeard-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/blackbeard-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/blackbeard-portrait.webp',
  },
  {
    id: 'npcs-bob-the-gate-troll-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/bob-the-gate-troll-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/bob-the-gate-troll-portrait.webp',
  },
  {
    id: 'npcs-borris-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/borris-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/borris-portrait.webp',
  },
  {
    id: 'npcs-celeste-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/celeste-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/celeste-portrait.webp',
  },
  {
    id: 'npcs-celeste-s-mother-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/celeste-s-mother-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/celeste-s-mother-portrait.webp',
  },
  {
    id: 'npcs-dragon-of-the-mountain-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/dragon-of-the-mountain-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/dragon-of-the-mountain-portrait.webp',
  },
  {
    id: 'npcs-faceless-shadow-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/faceless-shadow-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/faceless-shadow-portrait.webp',
  },
  {
    id: 'npcs-frog-medicine-man-of-verdant-haven-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/frog-medicine-man-of-verdant-haven-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/frog-medicine-man-of-verdant-haven-portrait.webp',
  },
  {
    id: 'npcs-giggles-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/giggles-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/giggles-portrait.webp',
  },
  {
    id: 'npcs-goblin-grass-keepers-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/goblin-grass-keepers-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/goblin-grass-keepers-portrait.webp',
  },
  {
    id: 'npcs-gridswald-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/gridswald-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/gridswald-portrait.webp',
  },
  {
    id: 'npcs-mr-bumblefoot-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/mr-bumblefoot-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/mr-bumblefoot-portrait.webp',
  },
  {
    id: 'npcs-penelope-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/penelope-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/penelope-portrait.webp',
  },
  {
    id: 'npcs-rare-animal-dealer-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/rare-animal-dealer-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/rare-animal-dealer-portrait.webp',
  },
  {
    id: 'npcs-roberto-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/roberto-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/roberto-portrait.webp',
  },
  {
    id: 'npcs-ryan-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/ryan-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/ryan-portrait.webp',
  },
  {
    id: 'npcs-samantha-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/samantha-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/samantha-portrait.webp',
  },
  {
    id: 'npcs-swift-starblade-s-younger-sister-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/swift-starblade-s-younger-sister-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/swift-starblade-s-younger-sister-portrait.webp',
  },
  {
    id: 'npcs-the-12th-marshal-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/the-12th-marshal-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/the-12th-marshal-portrait.webp',
  },
  {
    id: 'npcs-the-mountain-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/the-mountain-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/the-mountain-portrait.webp',
  },
  {
    id: 'npcs-verdant-haven-rangers-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/verdant-haven-rangers-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/verdant-haven-rangers-portrait.webp',
  },
  {
    id: 'npcs-captain-blackthorn-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/captain-blackthorn-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/captain-blackthorn-portrait.webp',
  },
  {
    id: 'npcs-the-merchant-skipper-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/the-merchant-skipper-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/the-merchant-skipper-portrait.webp',
  },
  {
    id: 'npcs-rhys-s-parents-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/rhys-s-parents-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/rhys-s-parents-portrait.webp',
  },
  {
    id: 'beasts-chimera-portrait',
    role: 'avatar',
    logicalSource: '/assets/beasts/chimera-portrait.webp',
    repositoryPath: 'assets/images/content/beasts/chimera-portrait.webp',
  },
  {
    id: 'beasts-displacer-beast-portrait',
    role: 'avatar',
    logicalSource: '/assets/beasts/displacer-beast-portrait.webp',
    repositoryPath: 'assets/images/content/beasts/displacer-beast-portrait.webp',
  },
  {
    id: 'beasts-dragon-children-portrait',
    role: 'avatar',
    logicalSource: '/assets/beasts/dragon-children-portrait.webp',
    repositoryPath: 'assets/images/content/beasts/dragon-children-portrait.webp',
  },
  {
    id: 'beasts-ent-guardians-portrait',
    role: 'avatar',
    logicalSource: '/assets/beasts/ent-guardians-portrait.webp',
    repositoryPath: 'assets/images/content/beasts/ent-guardians-portrait.webp',
  },
  {
    id: 'beasts-giant-spider-portrait',
    role: 'avatar',
    logicalSource: '/assets/beasts/giant-spider-portrait.webp',
    repositoryPath: 'assets/images/content/beasts/giant-spider-portrait.webp',
  },
  {
    id: 'beasts-mimic-chest-portrait',
    role: 'avatar',
    logicalSource: '/assets/beasts/mimic-chest-portrait.webp',
    repositoryPath: 'assets/images/content/beasts/mimic-chest-portrait.webp',
  },
  {
    id: 'beasts-phoenix-chick-portrait',
    role: 'avatar',
    logicalSource: '/assets/beasts/phoenix-chick-portrait.webp',
    repositoryPath: 'assets/images/content/beasts/phoenix-chick-portrait.webp',
  },
  {
    id: 'beasts-serpent-eclipse-lake-serpent-portrait',
    role: 'avatar',
    logicalSource: '/assets/beasts/serpent-eclipse-lake-serpent-portrait.webp',
    repositoryPath: 'assets/images/content/beasts/serpent-eclipse-lake-serpent-portrait.webp',
  },
  {
    id: 'beasts-captain-squawk-portrait',
    role: 'avatar',
    logicalSource: '/assets/beasts/captain-squawk-portrait.webp',
    repositoryPath: 'assets/images/content/beasts/captain-squawk-portrait.webp',
  },
  {
    id: 'beasts-sir-fabulous-portrait',
    role: 'avatar',
    logicalSource: '/assets/beasts/sir-fabulous-portrait.webp',
    repositoryPath: 'assets/images/content/beasts/sir-fabulous-portrait.webp',
  },
  {
    id: 'beasts-sir-fabulous-divine-steed-portrait',
    role: 'avatar',
    logicalSource: '/assets/beasts/sir-fabulous-divine-steed-portrait.webp',
    repositoryPath: 'assets/images/content/beasts/sir-fabulous-divine-steed-portrait.webp',
  },
  {
    id: 'npcs-captain-garran-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/captain-garran-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/captain-garran-portrait.webp',
  },
  {
    id: 'npcs-corwin-hale-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/corwin-hale-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/corwin-hale-portrait.webp',
  },
  {
    id: 'npcs-maren-of-fairhaven-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/maren-of-fairhaven-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/maren-of-fairhaven-portrait.webp',
  },
  {
    id: 'npcs-sergeant-bruna-kell-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/sergeant-bruna-kell-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/sergeant-bruna-kell-portrait.webp',
  },
  {
    id: 'scenes-boarded-by-the-battle-cruiser',
    role: 'illustration',
    logicalSource: '/assets/scenes/boarded-by-the-battle-cruiser.webp',
    repositoryPath: 'assets/images/content/scenes/boarded-by-the-battle-cruiser.webp',
  },
  {
    id: 'scenes-onana-calls-the-party-to-war',
    role: 'illustration',
    logicalSource: '/assets/scenes/onana-calls-the-party-to-war.webp',
    repositoryPath: 'assets/images/content/scenes/onana-calls-the-party-to-war.webp',
  },
  {
    id: 'scenes-taking-back-a-battle-cruiser',
    role: 'illustration',
    logicalSource: '/assets/scenes/taking-back-a-battle-cruiser.webp',
    repositoryPath: 'assets/images/content/scenes/taking-back-a-battle-cruiser.webp',
  },
  {
    id: 'npcs-the-fiddler-s-knight-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/the-fiddler-s-knight-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/the-fiddler-s-knight-portrait.webp',
  },
  {
    id: 'npcs-charles-tempest-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/charles-tempest-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/charles-tempest-portrait.webp',
  },
  {
    id: 'npcs-celeste-tempest-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/celeste-tempest-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/celeste-tempest-portrait.webp',
  },
  {
    id: 'npcs-selene-tempest-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/selene-tempest-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/selene-tempest-portrait.webp',
  },
  {
    id: 'npcs-rudolf-tempest-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/rudolf-tempest-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/rudolf-tempest-portrait.webp',
  },
  {
    id: 'npcs-skynet-gang-leader-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/skynet-gang-leader-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/skynet-gang-leader-portrait.webp',
  },
  {
    id: 'npcs-bart-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/bart-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/bart-portrait.webp',
  },
  {
    id: 'npcs-abraham-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/abraham-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/abraham-portrait.webp',
  },
  {
    id: 'npcs-alberto-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/alberto-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/alberto-portrait.webp',
  },
  {
    id: 'npcs-misha-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/misha-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/misha-portrait.webp',
  },
  {
    id: 'npcs-bob-the-merchant-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/bob-the-merchant-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/bob-the-merchant-portrait.webp',
  },
  {
    id: 'npcs-crowy-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/crowy-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/crowy-portrait.webp',
  },
  {
    id: 'npcs-gruumsh-high-priest-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/gruumsh-high-priest-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/gruumsh-high-priest-portrait.webp',
  },
  {
    id: 'npcs-hex-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/hex-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/hex-portrait.webp',
  },
  {
    id: 'npcs-knukkles-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/knukkles-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/knukkles-portrait.webp',
  },
  {
    id: 'npcs-lord-malachar-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/lord-malachar-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/lord-malachar-portrait.webp',
  },
  {
    id: 'npcs-madame-esmeralda-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/madame-esmeralda-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/madame-esmeralda-portrait.webp',
  },
  {
    id: 'npcs-mayor-of-fairhaven-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/mayor-of-fairhaven-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/mayor-of-fairhaven-portrait.webp',
  },
  {
    id: 'npcs-mortimer-mafioso-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/mortimer-mafioso-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/mortimer-mafioso-portrait.webp',
  },
  {
    id: 'npcs-sneeve-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/sneeve-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/sneeve-portrait.webp',
  },
  {
    id: 'npcs-sylvia-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/sylvia-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/sylvia-portrait.webp',
  },
  {
    id: 'npcs-sylvia-s-brother-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/sylvia-s-brother-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/sylvia-s-brother-portrait.webp',
  },
  {
    id: 'npcs-sering-ravenwood-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/sering-ravenwood-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/sering-ravenwood-portrait.webp',
  },
  {
    id: 'npcs-the-father-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/the-father-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/the-father-portrait.webp',
  },
  {
    id: 'npcs-the-fiddler-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/the-fiddler-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/the-fiddler-portrait.webp',
  },
  {
    id: 'npcs-light-13th-marshal-portrait',
    role: 'avatar',
    logicalSource: '/assets/npcs/light-13th-marshal-portrait.webp',
    repositoryPath: 'assets/images/content/npcs/light-13th-marshal-portrait.webp',
  },
  {
    id: 'beasts-wolfie-upright',
    role: 'avatar',
    logicalSource: '/assets/beasts/wolfie-upright.webp',
    repositoryPath: 'assets/images/content/beasts/wolfie-upright.webp',
  },
  {
    id: 'handout-book-of-gruumsh-page-4',
    role: 'illustration',
    logicalSource: '/assets/handouts/book-of-gruumsh-page-4.jpg',
    repositoryPath: 'assets/images/handouts/book-of-gruumsh-page-4.webp',
  },
  {
    id: 'handout-gamora-stone-centre-front',
    role: 'illustration',
    logicalSource: '/assets/handouts/gamora-stone-centre-front.webp',
    repositoryPath: 'assets/images/handouts/gamora-stone-centre-front.webp',
  },
  {
    id: 'handout-gamora-stone-centre-back',
    role: 'illustration',
    logicalSource: '/assets/handouts/gamora-stone-centre-back.webp',
    repositoryPath: 'assets/images/handouts/gamora-stone-centre-back.webp',
  },
  {
    id: 'handout-gamora-stone-nw-front',
    role: 'illustration',
    logicalSource: '/assets/handouts/gamora-stone-nw-front.webp',
    repositoryPath: 'assets/images/handouts/gamora-stone-nw-front.webp',
  },
  {
    id: 'handout-gamora-stone-nw-back',
    role: 'illustration',
    logicalSource: '/assets/handouts/gamora-stone-nw-back.webp',
    repositoryPath: 'assets/images/handouts/gamora-stone-nw-back.webp',
  },
  {
    id: 'handout-gamora-stone-ne-front',
    role: 'illustration',
    logicalSource: '/assets/handouts/gamora-stone-ne-front.webp',
    repositoryPath: 'assets/images/handouts/gamora-stone-ne-front.webp',
  },
  {
    id: 'handout-gamora-stone-ne-back',
    role: 'illustration',
    logicalSource: '/assets/handouts/gamora-stone-ne-back.webp',
    repositoryPath: 'assets/images/handouts/gamora-stone-ne-back.webp',
  },
  {
    id: 'handout-gamora-stone-sw-front',
    role: 'illustration',
    logicalSource: '/assets/handouts/gamora-stone-sw-front.webp',
    repositoryPath: 'assets/images/handouts/gamora-stone-sw-front.webp',
  },
  {
    id: 'handout-gamora-stone-sw-back',
    role: 'illustration',
    logicalSource: '/assets/handouts/gamora-stone-sw-back.webp',
    repositoryPath: 'assets/images/handouts/gamora-stone-sw-back.webp',
  },
  {
    id: 'handout-gamora-stone-se-front',
    role: 'illustration',
    logicalSource: '/assets/handouts/gamora-stone-se-front.webp',
    repositoryPath: 'assets/images/handouts/gamora-stone-se-front.webp',
  },
  {
    id: 'handout-gamora-stone-se-back',
    role: 'illustration',
    logicalSource: '/assets/handouts/gamora-stone-se-back.webp',
    repositoryPath: 'assets/images/handouts/gamora-stone-se-back.webp',
  },
  {
    id: 'handout-gamora-stones-dm-key',
    role: 'illustration',
    logicalSource: '/assets/handouts/gamora-stones-dm-key.webp',
    repositoryPath: 'assets/images/handouts/gamora-stones-dm-key.webp',
  },
  {
    id: 'novel-adventurers-guild-tattoo',
    role: 'illustration',
    logicalSource: '/assets/novel/adventurers-guild-tattoo.webp',
    repositoryPath: 'assets/images/content/novel/adventurers-guild-tattoo.webp',
  },
  {
    id: 'scenes-verdant-haven-houses-the-fairhaven-survivors',
    role: 'illustration',
    logicalSource: '/assets/scenes/verdant-haven-houses-the-fairhaven-survivors.webp',
    repositoryPath:
      'assets/images/content/scenes/verdant-haven-houses-the-fairhaven-survivors.webp',
  },
  {
    id: 'scenes-the-party-rescues-roberto-from-a-faceless-shadow',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-rescues-roberto-from-a-faceless-shadow.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-rescues-roberto-from-a-faceless-shadow.webp',
  },
  {
    id: 'scenes-the-cursed-sword-decays-verdant-haven-forest',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-cursed-sword-decays-verdant-haven-forest.webp',
    repositoryPath:
      'assets/images/content/scenes/the-cursed-sword-decays-verdant-haven-forest.webp',
  },
  {
    id: 'scenes-the-cursed-sword-breaks-verdant-haven-s-ward',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-cursed-sword-breaks-verdant-haven-s-ward.webp',
    repositoryPath:
      'assets/images/content/scenes/the-cursed-sword-breaks-verdant-haven-s-ward.webp',
  },
  {
    id: 'scenes-roberto-s-maps-reveal-the-father-s-order-to-find-jim-alive',
    role: 'illustration',
    logicalSource: '/assets/scenes/roberto-s-maps-reveal-the-father-s-order-to-find-jim-alive.webp',
    repositoryPath:
      'assets/images/content/scenes/roberto-s-maps-reveal-the-father-s-order-to-find-jim-alive.webp',
  },
  {
    id: 'scenes-devan-interrogates-and-kills-roberto',
    role: 'illustration',
    logicalSource: '/assets/scenes/devan-interrogates-and-kills-roberto.webp',
    repositoryPath: 'assets/images/content/scenes/devan-interrogates-and-kills-roberto.webp',
  },
  {
    id: 'scenes-light-sends-cassian-to-watch-over-the-party',
    role: 'illustration',
    logicalSource: '/assets/scenes/light-sends-cassian-to-watch-over-the-party.webp',
    repositoryPath: 'assets/images/content/scenes/light-sends-cassian-to-watch-over-the-party.webp',
  },
  {
    id: 'scenes-the-party-sees-fairhaven-s-smoking-crater',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-sees-fairhaven-s-smoking-crater.webp',
    repositoryPath: 'assets/images/content/scenes/the-party-sees-fairhaven-s-smoking-crater.webp',
  },
  {
    id: 'scenes-the-cursed-sword-s-shadow-nearly-kills-jim',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-cursed-sword-s-shadow-nearly-kills-jim.webp',
    repositoryPath: 'assets/images/content/scenes/the-cursed-sword-s-shadow-nearly-kills-jim.webp',
  },
  {
    id: 'scenes-the-party-spots-an-unidentified-floating-island',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-spots-an-unidentified-floating-island.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-spots-an-unidentified-floating-island.webp',
  },
  {
    id: 'scenes-the-party-meets-worshippers-of-the-12th-marshal',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-meets-worshippers-of-the-12th-marshal.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-meets-worshippers-of-the-12th-marshal.webp',
  },
  {
    id: 'scenes-the-party-takes-the-mountain-elevator-down',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-takes-the-mountain-elevator-down.webp',
    repositoryPath: 'assets/images/content/scenes/the-party-takes-the-mountain-elevator-down.webp',
  },
  {
    id: 'scenes-the-elevator-opens-into-a-slave-mine',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-elevator-opens-into-a-slave-mine.webp',
    repositoryPath: 'assets/images/content/scenes/the-elevator-opens-into-a-slave-mine.webp',
  },
  {
    id: 'scenes-the-party-encounters-fix-s-potion-delivery',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-encounters-fix-s-potion-delivery.webp',
    repositoryPath: 'assets/images/content/scenes/the-party-encounters-fix-s-potion-delivery.webp',
  },
  {
    id: 'scenes-borris-welcomes-the-party-and-delivers-crowy',
    role: 'illustration',
    logicalSource: '/assets/scenes/borris-welcomes-the-party-and-delivers-crowy.webp',
    repositoryPath:
      'assets/images/content/scenes/borris-welcomes-the-party-and-delivers-crowy.webp',
  },
  {
    id: 'scenes-the-party-examines-crowy-s-contract',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-examines-crowy-s-contract.webp',
    repositoryPath: 'assets/images/content/scenes/the-party-examines-crowy-s-contract.webp',
  },
  {
    id: 'scenes-fix-delivers-potions-to-lord-malachar',
    role: 'illustration',
    logicalSource: '/assets/scenes/fix-delivers-potions-to-lord-malachar.webp',
    repositoryPath: 'assets/images/content/scenes/fix-delivers-potions-to-lord-malachar.webp',
  },
  {
    id: 'scenes-two-dire-wolf-pups-are-stolen-from-the-stables',
    role: 'illustration',
    logicalSource: '/assets/scenes/two-dire-wolf-pups-are-stolen-from-the-stables.webp',
    repositoryPath:
      'assets/images/content/scenes/two-dire-wolf-pups-are-stolen-from-the-stables.webp',
  },
  {
    id: 'scenes-devan-buys-an-enslaved-child-s-freedom',
    role: 'illustration',
    logicalSource: '/assets/scenes/devan-buys-an-enslaved-child-s-freedom.webp',
    repositoryPath: 'assets/images/content/scenes/devan-buys-an-enslaved-child-s-freedom.webp',
  },
  {
    id: 'scenes-devan-punches-the-foreman-and-starts-a-mine-fight',
    role: 'illustration',
    logicalSource: '/assets/scenes/devan-punches-the-foreman-and-starts-a-mine-fight.webp',
    repositoryPath:
      'assets/images/content/scenes/devan-punches-the-foreman-and-starts-a-mine-fight.webp',
  },
  {
    id: 'scenes-the-controlling-crystal-is-shattered',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-controlling-crystal-is-shattered.webp',
    repositoryPath: 'assets/images/content/scenes/the-controlling-crystal-is-shattered.webp',
  },
  {
    id: 'scenes-fix-dies-and-a-shadow-revives-her',
    role: 'illustration',
    logicalSource: '/assets/scenes/fix-dies-and-a-shadow-revives-her.webp',
    repositoryPath: 'assets/images/content/scenes/fix-dies-and-a-shadow-revives-her.webp',
  },
  {
    id: 'scenes-abraham-s-cart-leads-the-escape',
    role: 'illustration',
    logicalSource: '/assets/scenes/abraham-s-cart-leads-the-escape.webp',
    repositoryPath: 'assets/images/content/scenes/abraham-s-cart-leads-the-escape.webp',
  },
  {
    id: 'scenes-crowy-directs-the-party-toward-the-feywild',
    role: 'illustration',
    logicalSource: '/assets/scenes/crowy-directs-the-party-toward-the-feywild.webp',
    repositoryPath: 'assets/images/content/scenes/crowy-directs-the-party-toward-the-feywild.webp',
  },
  {
    id: 'scenes-jim-buys-abraham-and-makes-him-a-promise',
    role: 'illustration',
    logicalSource: '/assets/scenes/jim-buys-abraham-and-makes-him-a-promise.webp',
    repositoryPath: 'assets/images/content/scenes/jim-buys-abraham-and-makes-him-a-promise.webp',
  },
  {
    id: 'scenes-the-party-repairs-the-crater-bridge-beneath-an-approaching-shadow',
    role: 'illustration',
    logicalSource:
      '/assets/scenes/the-party-repairs-the-crater-bridge-beneath-an-approaching-shadow.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-repairs-the-crater-bridge-beneath-an-approaching-shadow.webp',
  },
  {
    id: 'scenes-sylvia-offers-the-party-passage-toward-the-feywild',
    role: 'illustration',
    logicalSource: '/assets/scenes/sylvia-offers-the-party-passage-toward-the-feywild.webp',
    repositoryPath:
      'assets/images/content/scenes/sylvia-offers-the-party-passage-toward-the-feywild.webp',
  },
  {
    id: 'scenes-the-party-boards-the-flying-whale',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-boards-the-flying-whale.webp',
    repositoryPath: 'assets/images/content/scenes/the-party-boards-the-flying-whale.webp',
  },
  {
    id: 'scenes-the-party-reunites-with-bob-the-merchant',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-reunites-with-bob-the-merchant.webp',
    repositoryPath: 'assets/images/content/scenes/the-party-reunites-with-bob-the-merchant.webp',
  },
  {
    id: 'scenes-bob-s-bargains-change-wolfie-and-bind-jim-to-a-contract',
    role: 'illustration',
    logicalSource: '/assets/scenes/bob-s-bargains-change-wolfie-and-bind-jim-to-a-contract.webp',
    repositoryPath:
      'assets/images/content/scenes/bob-s-bargains-change-wolfie-and-bind-jim-to-a-contract.webp',
  },
  {
    id: 'scenes-the-party-reunites-with-bessy-and-trades-equipment',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-reunites-with-bessy-and-trades-equipment.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-reunites-with-bessy-and-trades-equipment.webp',
  },
  {
    id: 'scenes-alberto-warns-swift-against-returning-to-the-sea',
    role: 'illustration',
    logicalSource: '/assets/scenes/alberto-warns-swift-against-returning-to-the-sea.webp',
    repositoryPath:
      'assets/images/content/scenes/alberto-warns-swift-against-returning-to-the-sea.webp',
  },
  {
    id: 'scenes-sylvia-reveals-the-starblade-family-s-bloody-history',
    role: 'illustration',
    logicalSource: '/assets/scenes/sylvia-reveals-the-starblade-family-s-bloody-history.webp',
    repositoryPath:
      'assets/images/content/scenes/sylvia-reveals-the-starblade-family-s-bloody-history.webp',
  },
  {
    id: 'scenes-cassian-ruins-sylvia-s-caviar-and-works-off-the-damage',
    role: 'illustration',
    logicalSource: '/assets/scenes/cassian-ruins-sylvia-s-caviar-and-works-off-the-damage.webp',
    repositoryPath:
      'assets/images/content/scenes/cassian-ruins-sylvia-s-caviar-and-works-off-the-damage.webp',
  },
  {
    id: 'scenes-steve-awakens-as-a-magical-mace-of-returning',
    role: 'illustration',
    logicalSource: '/assets/scenes/steve-awakens-as-a-magical-mace-of-returning.webp',
    repositoryPath:
      'assets/images/content/scenes/steve-awakens-as-a-magical-mace-of-returning.webp',
  },
  {
    id: 'scenes-jim-poisons-forty-one-guests-and-is-fired-as-ship-s-cook',
    role: 'illustration',
    logicalSource: '/assets/scenes/jim-poisons-forty-one-guests-and-is-fired-as-ship-s-cook.webp',
    repositoryPath:
      'assets/images/content/scenes/jim-poisons-forty-one-guests-and-is-fired-as-ship-s-cook.webp',
  },
  {
    id: 'scenes-the-party-reaches-level-five',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-reaches-level-five.webp',
    repositoryPath: 'assets/images/content/scenes/the-party-reaches-level-five.webp',
  },
  {
    id: 'scenes-sylvia-sponsors-the-party-s-first-dungeon',
    role: 'illustration',
    logicalSource: '/assets/scenes/sylvia-sponsors-the-party-s-first-dungeon.webp',
    repositoryPath: 'assets/images/content/scenes/sylvia-sponsors-the-party-s-first-dungeon.webp',
  },
  {
    id: 'scenes-cassian-discovers-his-ring-s-hunger',
    role: 'illustration',
    logicalSource: '/assets/scenes/cassian-discovers-his-ring-s-hunger.webp',
    repositoryPath: 'assets/images/content/scenes/cassian-discovers-his-ring-s-hunger.webp',
  },
  {
    id: 'scenes-the-party-plays-three-rounds-with-the-fiddler',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-plays-three-rounds-with-the-fiddler.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-plays-three-rounds-with-the-fiddler.webp',
  },
  {
    id: 'scenes-the-party-pays-the-fiddler-to-release-cassian',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-pays-the-fiddler-to-release-cassian.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-pays-the-fiddler-to-release-cassian.webp',
  },
  {
    id: 'scenes-the-party-finds-cassian-in-the-lower-stables',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-finds-cassian-in-the-lower-stables.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-finds-cassian-in-the-lower-stables.webp',
  },
  {
    id: 'scenes-cassian-reclaims-his-possessions-from-the-fiddler-s-table',
    role: 'illustration',
    logicalSource: '/assets/scenes/cassian-reclaims-his-possessions-from-the-fiddler-s-table.webp',
    repositoryPath:
      'assets/images/content/scenes/cassian-reclaims-his-possessions-from-the-fiddler-s-table.webp',
  },
  {
    id: 'scenes-cassian-buys-the-bag-of-holding-from-bob',
    role: 'illustration',
    logicalSource: '/assets/scenes/cassian-buys-the-bag-of-holding-from-bob.webp',
    repositoryPath: 'assets/images/content/scenes/cassian-buys-the-bag-of-holding-from-bob.webp',
  },
  {
    id: 'scenes-bob-s-skeletal-appearance-triggers-a-final-warning',
    role: 'illustration',
    logicalSource: '/assets/scenes/bob-s-skeletal-appearance-triggers-a-final-warning.webp',
    repositoryPath:
      'assets/images/content/scenes/bob-s-skeletal-appearance-triggers-a-final-warning.webp',
  },
  {
    id: 'scenes-sir-fabulous-becomes-devan-s-divine-steed',
    role: 'illustration',
    logicalSource: '/assets/scenes/sir-fabulous-becomes-devan-s-divine-steed.webp',
    repositoryPath: 'assets/images/content/scenes/sir-fabulous-becomes-devan-s-divine-steed.webp',
  },
  {
    id: 'scenes-the-party-arrives-on-nimbus',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-arrives-on-nimbus.webp',
    repositoryPath: 'assets/images/content/scenes/the-party-arrives-on-nimbus.webp',
  },
  {
    id: 'scenes-the-party-travels-from-nimbus-to-skynet',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-travels-from-nimbus-to-skynet.webp',
    repositoryPath: 'assets/images/content/scenes/the-party-travels-from-nimbus-to-skynet.webp',
  },
  {
    id: 'scenes-the-party-takes-rooms-sixty-feet-apart',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-takes-rooms-sixty-feet-apart.webp',
    repositoryPath: 'assets/images/content/scenes/the-party-takes-rooms-sixty-feet-apart.webp',
  },
  {
    id: 'scenes-jim-finds-the-jaded-amulet-in-a-pie',
    role: 'illustration',
    logicalSource: '/assets/scenes/jim-finds-the-jaded-amulet-in-a-pie.webp',
    repositoryPath: 'assets/images/content/scenes/jim-finds-the-jaded-amulet-in-a-pie.webp',
  },
  {
    id: 'scenes-the-eyeless-hand-reveals-it-can-still-find-jim',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-eyeless-hand-reveals-it-can-still-find-jim.webp',
    repositoryPath:
      'assets/images/content/scenes/the-eyeless-hand-reveals-it-can-still-find-jim.webp',
  },
  {
    id: 'scenes-jim-s-lightning-curse-reveals-his-human-identity',
    role: 'illustration',
    logicalSource: '/assets/scenes/jim-s-lightning-curse-reveals-his-human-identity.webp',
    repositoryPath:
      'assets/images/content/scenes/jim-s-lightning-curse-reveals-his-human-identity.webp',
  },
  {
    id: 'scenes-crowy-becomes-the-bird-of-gluttony',
    role: 'illustration',
    logicalSource: '/assets/scenes/crowy-becomes-the-bird-of-gluttony.webp',
    repositoryPath: 'assets/images/content/scenes/crowy-becomes-the-bird-of-gluttony.webp',
  },
  {
    id: 'scenes-the-party-prepares-for-its-first-dungeon',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-prepares-for-its-first-dungeon.webp',
    repositoryPath: 'assets/images/content/scenes/the-party-prepares-for-its-first-dungeon.webp',
  },
  {
    id: 'scenes-the-party-presents-the-dungeon-pass-at-the-serpent-eclipse-entrance',
    role: 'illustration',
    logicalSource:
      '/assets/scenes/the-party-presents-the-dungeon-pass-at-the-serpent-eclipse-entrance.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-presents-the-dungeon-pass-at-the-serpent-eclipse-entrance.webp',
  },
  {
    id: 'scenes-the-serpent-eclipse-attendants-brief-the-party',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-serpent-eclipse-attendants-brief-the-party.webp',
    repositoryPath:
      'assets/images/content/scenes/the-serpent-eclipse-attendants-brief-the-party.webp',
  },
  {
    id: 'scenes-the-party-chooses-the-left-door-at-the-blood-fed-altar',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-chooses-the-left-door-at-the-blood-fed-altar.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-chooses-the-left-door-at-the-blood-fed-altar.webp',
  },
  {
    id: 'scenes-the-party-crosses-the-silenced-left-door-passage',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-crosses-the-silenced-left-door-passage.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-crosses-the-silenced-left-door-passage.webp',
  },
  {
    id: 'scenes-the-party-survives-the-serpent-eclipse-shadow-arena',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-survives-the-serpent-eclipse-shadow-arena.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-survives-the-serpent-eclipse-shadow-arena.webp',
  },
  {
    id: 'scenes-the-dragon-horn-becomes-the-serpent-eclipse-trial-disk',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-dragon-horn-becomes-the-serpent-eclipse-trial-disk.webp',
    repositoryPath:
      'assets/images/content/scenes/the-dragon-horn-becomes-the-serpent-eclipse-trial-disk.webp',
  },
  {
    id: 'scenes-the-party-returns-to-the-serpent-eclipse-reception-hall',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-returns-to-the-serpent-eclipse-reception-hall.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-returns-to-the-serpent-eclipse-reception-hall.webp',
  },
  {
    id: 'scenes-devan-brings-the-party-to-the-gruumsh-war-temple',
    role: 'illustration',
    logicalSource: '/assets/scenes/devan-brings-the-party-to-the-gruumsh-war-temple.webp',
    repositoryPath:
      'assets/images/content/scenes/devan-brings-the-party-to-the-gruumsh-war-temple.webp',
  },
  {
    id: 'scenes-the-high-priest-removes-cassian-s-curse',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-high-priest-removes-cassian-s-curse.webp',
    repositoryPath: 'assets/images/content/scenes/the-high-priest-removes-cassian-s-curse.webp',
  },
  {
    id: 'scenes-the-high-priest-frees-jim-from-pain-and-cleanses-the-shadow-sword',
    role: 'illustration',
    logicalSource:
      '/assets/scenes/the-high-priest-frees-jim-from-pain-and-cleanses-the-shadow-sword.webp',
    repositoryPath:
      'assets/images/content/scenes/the-high-priest-frees-jim-from-pain-and-cleanses-the-shadow-sword.webp',
  },
  {
    id: 'scenes-the-party-feasts-in-the-gruumsh-temple-blood-hall',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-feasts-in-the-gruumsh-temple-blood-hall.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-feasts-in-the-gruumsh-temple-blood-hall.webp',
  },
  {
    id: 'scenes-cassian-learns-the-ring-is-turning-him-into-a-werewolf',
    role: 'illustration',
    logicalSource: '/assets/scenes/cassian-learns-the-ring-is-turning-him-into-a-werewolf.webp',
    repositoryPath:
      'assets/images/content/scenes/cassian-learns-the-ring-is-turning-him-into-a-werewolf.webp',
  },
  {
    id: 'scenes-jim-wakes-to-another-lightning-strike',
    role: 'illustration',
    logicalSource: '/assets/scenes/jim-wakes-to-another-lightning-strike.webp',
    repositoryPath: 'assets/images/content/scenes/jim-wakes-to-another-lightning-strike.webp',
  },
  {
    id: 'scenes-swift-summons-a-rainbow-parrot',
    role: 'illustration',
    logicalSource: '/assets/scenes/swift-summons-a-rainbow-parrot.webp',
    repositoryPath: 'assets/images/content/scenes/swift-summons-a-rainbow-parrot.webp',
  },
  {
    id: 'scenes-cassian-tests-his-luck-with-cheesecake',
    role: 'illustration',
    logicalSource: '/assets/scenes/cassian-tests-his-luck-with-cheesecake.webp',
    repositoryPath: 'assets/images/content/scenes/cassian-tests-his-luck-with-cheesecake.webp',
  },
  {
    id: 'scenes-cassian-understands-wolfie',
    role: 'illustration',
    logicalSource: '/assets/scenes/cassian-understands-wolfie.webp',
    repositoryPath: 'assets/images/content/scenes/cassian-understands-wolfie.webp',
  },
  {
    id: 'scenes-the-party-passes-the-dungeon-memorial',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-passes-the-dungeon-memorial.webp',
    repositoryPath: 'assets/images/content/scenes/the-party-passes-the-dungeon-memorial.webp',
  },
  {
    id: 'scenes-the-trial-disk-closes-the-first-door',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-trial-disk-closes-the-first-door.webp',
    repositoryPath: 'assets/images/content/scenes/the-trial-disk-closes-the-first-door.webp',
  },
  {
    id: 'scenes-jim-eats-a-golden-apple-and-cannot-stop',
    role: 'illustration',
    logicalSource: '/assets/scenes/jim-eats-a-golden-apple-and-cannot-stop.webp',
    repositoryPath: 'assets/images/content/scenes/jim-eats-a-golden-apple-and-cannot-stop.webp',
  },
  {
    id: 'scenes-fire-earth-and-wind-open-the-maze-passage',
    role: 'illustration',
    logicalSource: '/assets/scenes/fire-earth-and-wind-open-the-maze-passage.webp',
    repositoryPath: 'assets/images/content/scenes/fire-earth-and-wind-open-the-maze-passage.webp',
  },
  {
    id: 'scenes-a-safety-rope-saves-swift-when-the-vine-breaks',
    role: 'illustration',
    logicalSource: '/assets/scenes/a-safety-rope-saves-swift-when-the-vine-breaks.webp',
    repositoryPath:
      'assets/images/content/scenes/a-safety-rope-saves-swift-when-the-vine-breaks.webp',
  },
  {
    id: 'scenes-the-lake-serpent-disrupts-the-crossing',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-lake-serpent-disrupts-the-crossing.webp',
    repositoryPath: 'assets/images/content/scenes/the-lake-serpent-disrupts-the-crossing.webp',
  },
  {
    id: 'scenes-jim-briefly-incapacitates-the-serpent',
    role: 'illustration',
    logicalSource: '/assets/scenes/jim-briefly-incapacitates-the-serpent.webp',
    repositoryPath: 'assets/images/content/scenes/jim-briefly-incapacitates-the-serpent.webp',
  },
  {
    id: 'scenes-the-birds-help-the-party-escape-the-serpent',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-birds-help-the-party-escape-the-serpent.webp',
    repositoryPath: 'assets/images/content/scenes/the-birds-help-the-party-escape-the-serpent.webp',
  },
  {
    id: 'scenes-devan-seals-the-serpent-behind-a-rockfall',
    role: 'illustration',
    logicalSource: '/assets/scenes/devan-seals-the-serpent-behind-a-rockfall.webp',
    repositoryPath: 'assets/images/content/scenes/devan-seals-the-serpent-behind-a-rockfall.webp',
  },
  {
    id: 'scenes-the-party-takes-a-short-rest-beyond-the-serpent-pool',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-takes-a-short-rest-beyond-the-serpent-pool.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-takes-a-short-rest-beyond-the-serpent-pool.webp',
  },
  {
    id: 'scenes-the-party-carries-the-sleeping-cassian-in-the-bag-of-holding',
    role: 'illustration',
    logicalSource:
      '/assets/scenes/the-party-carries-the-sleeping-cassian-in-the-bag-of-holding.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-carries-the-sleeping-cassian-in-the-bag-of-holding.webp',
  },
  {
    id: 'scenes-the-party-chooses-the-anti-magic-passage',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-chooses-the-anti-magic-passage.webp',
    repositoryPath: 'assets/images/content/scenes/the-party-chooses-the-anti-magic-passage.webp',
  },
  {
    id: 'scenes-dax-explains-how-the-dungeon-feeds-on-souls',
    role: 'illustration',
    logicalSource: '/assets/scenes/dax-explains-how-the-dungeon-feeds-on-souls.webp',
    repositoryPath: 'assets/images/content/scenes/dax-explains-how-the-dungeon-feeds-on-souls.webp',
  },
  {
    id: 'scenes-the-party-breaks-the-crystal-and-wakes-sarogarth',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-breaks-the-crystal-and-wakes-sarogarth.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-breaks-the-crystal-and-wakes-sarogarth.webp',
  },
  {
    id: 'scenes-jim-survives-the-zodiac-dagger-and-rejects-a-soul-bargain',
    role: 'illustration',
    logicalSource: '/assets/scenes/jim-survives-the-zodiac-dagger-and-rejects-a-soul-bargain.webp',
    repositoryPath:
      'assets/images/content/scenes/jim-survives-the-zodiac-dagger-and-rejects-a-soul-bargain.webp',
  },
  {
    id: 'scenes-sarogarth-opens-a-portal-back-to-the-altar',
    role: 'illustration',
    logicalSource: '/assets/scenes/sarogarth-opens-a-portal-back-to-the-altar.webp',
    repositoryPath: 'assets/images/content/scenes/sarogarth-opens-a-portal-back-to-the-altar.webp',
  },
  {
    id: 'scenes-the-party-kills-the-dungeon-and-escapes-with-the-green-rod',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-kills-the-dungeon-and-escapes-with-the-green-rod.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-kills-the-dungeon-and-escapes-with-the-green-rod.webp',
  },
  {
    id: 'scenes-sarogarth-entrusts-grimgor-relics-to-devan',
    role: 'illustration',
    logicalSource: '/assets/scenes/sarogarth-entrusts-grimgor-relics-to-devan.webp',
    repositoryPath: 'assets/images/content/scenes/sarogarth-entrusts-grimgor-relics-to-devan.webp',
  },
  {
    id: 'scenes-devan-becomes-a-wandering-priest-and-meets-grimgor',
    role: 'illustration',
    logicalSource: '/assets/scenes/devan-becomes-a-wandering-priest-and-meets-grimgor.webp',
    repositoryPath:
      'assets/images/content/scenes/devan-becomes-a-wandering-priest-and-meets-grimgor.webp',
  },
  {
    id: 'scenes-the-party-gives-sarogarth-a-room-at-the-inn',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-gives-sarogarth-a-room-at-the-inn.webp',
    repositoryPath: 'assets/images/content/scenes/the-party-gives-sarogarth-a-room-at-the-inn.webp',
  },
  {
    id: 'scenes-swift-resummons-captain-squawk-after-the-dungeon',
    role: 'illustration',
    logicalSource: '/assets/scenes/swift-resummons-captain-squawk-after-the-dungeon.webp',
    repositoryPath:
      'assets/images/content/scenes/swift-resummons-captain-squawk-after-the-dungeon.webp',
  },
  {
    id: 'scenes-the-green-rod-protects-jim-from-the-morning-lightning',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-green-rod-protects-jim-from-the-morning-lightning.webp',
    repositoryPath:
      'assets/images/content/scenes/the-green-rod-protects-jim-from-the-morning-lightning.webp',
  },
  {
    id: 'scenes-sarogarth-corrects-devan-s-holy-text',
    role: 'illustration',
    logicalSource: '/assets/scenes/sarogarth-corrects-devan-s-holy-text.webp',
    repositoryPath: 'assets/images/content/scenes/sarogarth-corrects-devan-s-holy-text.webp',
  },
  {
    id: 'scenes-jim-retrieves-the-shadow-sword-after-the-temple-departs',
    role: 'illustration',
    logicalSource: '/assets/scenes/jim-retrieves-the-shadow-sword-after-the-temple-departs.webp',
    repositoryPath:
      'assets/images/content/scenes/jim-retrieves-the-shadow-sword-after-the-temple-departs.webp',
  },
  {
    id: 'scenes-the-party-plans-a-crossroads-ritual-for-swift-s-broom',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-plans-a-crossroads-ritual-for-swift-s-broom.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-plans-a-crossroads-ritual-for-swift-s-broom.webp',
  },
  {
    id: 'scenes-the-party-prepares-to-travel-to-tempest-with-sarogarth',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-prepares-to-travel-to-tempest-with-sarogarth.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-prepares-to-travel-to-tempest-with-sarogarth.webp',
  },
  {
    id: 'scenes-cassian-returns-from-the-bag-of-holding',
    role: 'illustration',
    logicalSource: '/assets/scenes/cassian-returns-from-the-bag-of-holding.webp',
    repositoryPath: 'assets/images/content/scenes/cassian-returns-from-the-bag-of-holding.webp',
  },
  {
    id: 'scenes-the-broom-ritual-calls-for-the-heart-of-an-innocent',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-broom-ritual-calls-for-the-heart-of-an-innocent.webp',
    repositoryPath:
      'assets/images/content/scenes/the-broom-ritual-calls-for-the-heart-of-an-innocent.webp',
  },
  {
    id: 'scenes-an-armed-escort-summons-the-party-to-tempest',
    role: 'illustration',
    logicalSource: '/assets/scenes/an-armed-escort-summons-the-party-to-tempest.webp',
    repositoryPath:
      'assets/images/content/scenes/an-armed-escort-summons-the-party-to-tempest.webp',
  },
  {
    id: 'scenes-a-drake-carriage-carries-the-party-to-tempest',
    role: 'illustration',
    logicalSource: '/assets/scenes/a-drake-carriage-carries-the-party-to-tempest.webp',
    repositoryPath:
      'assets/images/content/scenes/a-drake-carriage-carries-the-party-to-tempest.webp',
  },
  {
    id: 'scenes-the-party-breakfasts-at-onana-tempest-s-estate',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-breakfasts-at-onana-tempest-s-estate.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-breakfasts-at-onana-tempest-s-estate.webp',
  },
  {
    id: 'scenes-onana-rewards-the-party-and-forbids-further-dungeon-deaths',
    role: 'illustration',
    logicalSource: '/assets/scenes/onana-rewards-the-party-and-forbids-further-dungeon-deaths.webp',
    repositoryPath:
      'assets/images/content/scenes/onana-rewards-the-party-and-forbids-further-dungeon-deaths.webp',
  },
  {
    id: 'scenes-onana-offers-cheaper-lodging-and-pays-the-inn-bill',
    role: 'illustration',
    logicalSource: '/assets/scenes/onana-offers-cheaper-lodging-and-pays-the-inn-bill.webp',
    repositoryPath:
      'assets/images/content/scenes/onana-offers-cheaper-lodging-and-pays-the-inn-bill.webp',
  },
  {
    id: 'scenes-onana-describes-the-tempest-family-and-debt-slavery',
    role: 'illustration',
    logicalSource: '/assets/scenes/onana-describes-the-tempest-family-and-debt-slavery.webp',
    repositoryPath:
      'assets/images/content/scenes/onana-describes-the-tempest-family-and-debt-slavery.webp',
  },
  {
    id: 'scenes-sarogarth-opens-a-portal-back-to-skynet',
    role: 'illustration',
    logicalSource: '/assets/scenes/sarogarth-opens-a-portal-back-to-skynet.webp',
    repositoryPath: 'assets/images/content/scenes/sarogarth-opens-a-portal-back-to-skynet.webp',
  },
  {
    id: 'scenes-the-party-helps-sarogarth-sell-an-ancient-coin',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-helps-sarogarth-sell-an-ancient-coin.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-helps-sarogarth-sell-an-ancient-coin.webp',
  },
  {
    id: 'scenes-cassian-buys-a-protective-cloak-and-a-spell-storing-ring',
    role: 'illustration',
    logicalSource: '/assets/scenes/cassian-buys-a-protective-cloak-and-a-spell-storing-ring.webp',
    repositoryPath:
      'assets/images/content/scenes/cassian-buys-a-protective-cloak-and-a-spell-storing-ring.webp',
  },
  {
    id: 'scenes-the-party-connects-the-fiddler-s-questions-to-their-future',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-connects-the-fiddler-s-questions-to-their-future.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-connects-the-fiddler-s-questions-to-their-future.webp',
  },
  {
    id: 'scenes-sarogarth-s-tracking-ritual-produces-two-smoke-trails',
    role: 'illustration',
    logicalSource: '/assets/scenes/sarogarth-s-tracking-ritual-produces-two-smoke-trails.webp',
    repositoryPath:
      'assets/images/content/scenes/sarogarth-s-tracking-ritual-produces-two-smoke-trails.webp',
  },
  {
    id: 'scenes-the-party-commissions-an-airship-for-gold-and-two-favors',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-commissions-an-airship-for-gold-and-two-favors.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-commissions-an-airship-for-gold-and-two-favors.webp',
  },
  {
    id: 'scenes-the-shipwright-explains-the-ents-final-voyages',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-shipwright-explains-the-ents-final-voyages.webp',
    repositoryPath:
      'assets/images/content/scenes/the-shipwright-explains-the-ents-final-voyages.webp',
  },
  {
    id: 'scenes-jim-talks-with-an-old-holly-ent',
    role: 'illustration',
    logicalSource: '/assets/scenes/jim-talks-with-an-old-holly-ent.webp',
    repositoryPath: 'assets/images/content/scenes/jim-talks-with-an-old-holly-ent.webp',
  },
  {
    id: 'scenes-the-shipwright-describes-grievances-against-the-tempests',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-shipwright-describes-grievances-against-the-tempests.webp',
    repositoryPath:
      'assets/images/content/scenes/the-shipwright-describes-grievances-against-the-tempests.webp',
  },
  {
    id: 'scenes-cassian-proposes-seeking-onana-s-backing',
    role: 'illustration',
    logicalSource: '/assets/scenes/cassian-proposes-seeking-onana-s-backing.webp',
    repositoryPath: 'assets/images/content/scenes/cassian-proposes-seeking-onana-s-backing.webp',
  },
  {
    id: 'scenes-a-local-gang-describes-the-tempest-siblings',
    role: 'illustration',
    logicalSource: '/assets/scenes/a-local-gang-describes-the-tempest-siblings.webp',
    repositoryPath: 'assets/images/content/scenes/a-local-gang-describes-the-tempest-siblings.webp',
  },
  {
    id: 'scenes-the-gang-tells-the-party-about-barbara',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-gang-tells-the-party-about-barbara.webp',
    repositoryPath: 'assets/images/content/scenes/the-gang-tells-the-party-about-barbara.webp',
  },
  {
    id: 'scenes-the-party-follows-the-smoke-back-to-nimbus',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-follows-the-smoke-back-to-nimbus.webp',
    repositoryPath: 'assets/images/content/scenes/the-party-follows-the-smoke-back-to-nimbus.webp',
  },
  {
    id: 'scenes-borris-welcomes-the-party-to-his-nimbus-casino',
    role: 'illustration',
    logicalSource: '/assets/scenes/borris-welcomes-the-party-to-his-nimbus-casino.webp',
    repositoryPath:
      'assets/images/content/scenes/borris-welcomes-the-party-to-his-nimbus-casino.webp',
  },
  {
    id: 'scenes-cassian-and-swift-rig-roulette-and-gain-vip-access',
    role: 'illustration',
    logicalSource: '/assets/scenes/cassian-and-swift-rig-roulette-and-gain-vip-access.webp',
    repositoryPath:
      'assets/images/content/scenes/cassian-and-swift-rig-roulette-and-gain-vip-access.webp',
  },
  {
    id: 'scenes-the-party-stakes-another-game-with-the-fiddler',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-stakes-another-game-with-the-fiddler.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-stakes-another-game-with-the-fiddler.webp',
  },
  {
    id: 'scenes-the-first-draws-bring-flight-hunger-whispers-and-a-cloak',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-first-draws-bring-flight-hunger-whispers-and-a-cloak.webp',
    repositoryPath:
      'assets/images/content/scenes/the-first-draws-bring-flight-hunger-whispers-and-a-cloak.webp',
  },
  {
    id: 'scenes-jim-draws-cage-vessel-and-voidwalker',
    role: 'illustration',
    logicalSource: '/assets/scenes/jim-draws-cage-vessel-and-voidwalker.webp',
    repositoryPath: 'assets/images/content/scenes/jim-draws-cage-vessel-and-voidwalker.webp',
  },
  {
    id: 'scenes-swift-gains-the-mask-card',
    role: 'illustration',
    logicalSource: '/assets/scenes/swift-gains-the-mask-card.webp',
    repositoryPath: 'assets/images/content/scenes/swift-gains-the-mask-card.webp',
  },
  {
    id: 'scenes-cassian-loses-his-magic-items-and-wins-a-treasure-chest',
    role: 'illustration',
    logicalSource: '/assets/scenes/cassian-loses-his-magic-items-and-wins-a-treasure-chest.webp',
    repositoryPath:
      'assets/images/content/scenes/cassian-loses-his-magic-items-and-wins-a-treasure-chest.webp',
  },
  {
    id: 'scenes-devan-buys-cassian-a-replacement-bag-for-the-winnings',
    role: 'illustration',
    logicalSource: '/assets/scenes/devan-buys-cassian-a-replacement-bag-for-the-winnings.webp',
    repositoryPath:
      'assets/images/content/scenes/devan-buys-cassian-a-replacement-bag-for-the-winnings.webp',
  },
  {
    id: 'scenes-sarogarth-draws-permanent-blight-and-loses-an-attunement-slot',
    role: 'illustration',
    logicalSource:
      '/assets/scenes/sarogarth-draws-permanent-blight-and-loses-an-attunement-slot.webp',
    repositoryPath:
      'assets/images/content/scenes/sarogarth-draws-permanent-blight-and-loses-an-attunement-slot.webp',
  },
  {
    id: 'scenes-the-fiddler-gains-a-knight-and-survives-the-avatar-of-death',
    role: 'illustration',
    logicalSource:
      '/assets/scenes/the-fiddler-gains-a-knight-and-survives-the-avatar-of-death.webp',
    repositoryPath:
      'assets/images/content/scenes/the-fiddler-gains-a-knight-and-survives-the-avatar-of-death.webp',
  },
  {
    id: 'scenes-cassian-pays-to-remove-jim-s-confinement-and-lightning-storm',
    role: 'illustration',
    logicalSource:
      '/assets/scenes/cassian-pays-to-remove-jim-s-confinement-and-lightning-storm.webp',
    repositoryPath:
      'assets/images/content/scenes/cassian-pays-to-remove-jim-s-confinement-and-lightning-storm.webp',
  },
  {
    id: 'scenes-jim-loses-his-amulet-and-sarogarth-loses-sylf',
    role: 'illustration',
    logicalSource: '/assets/scenes/jim-loses-his-amulet-and-sarogarth-loses-sylf.webp',
    repositoryPath:
      'assets/images/content/scenes/jim-loses-his-amulet-and-sarogarth-loses-sylf.webp',
  },
  {
    id: 'scenes-the-fiddler-leaves-more-hints-about-jim-s-future',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-fiddler-leaves-more-hints-about-jim-s-future.webp',
    repositoryPath:
      'assets/images/content/scenes/the-fiddler-leaves-more-hints-about-jim-s-future.webp',
  },
  {
    id: 'scenes-devan-reports-a-southern-direction-beyond-nimbus',
    role: 'illustration',
    logicalSource: '/assets/scenes/devan-reports-a-southern-direction-beyond-nimbus.webp',
    repositoryPath:
      'assets/images/content/scenes/devan-reports-a-southern-direction-beyond-nimbus.webp',
  },
  {
    id: 'scenes-stefanio-tests-a-spirit-cannon-on-jim',
    role: 'illustration',
    logicalSource: '/assets/scenes/stefanio-tests-a-spirit-cannon-on-jim.webp',
    repositoryPath: 'assets/images/content/scenes/stefanio-tests-a-spirit-cannon-on-jim.webp',
  },
  {
    id: 'scenes-cassian-funds-devan-s-new-armour-from-bessy',
    role: 'illustration',
    logicalSource: '/assets/scenes/cassian-funds-devan-s-new-armour-from-bessy.webp',
    repositoryPath: 'assets/images/content/scenes/cassian-funds-devan-s-new-armour-from-bessy.webp',
  },
  {
    id: 'scenes-cassian-replaces-the-meat-and-buys-ritual-goats',
    role: 'illustration',
    logicalSource: '/assets/scenes/cassian-replaces-the-meat-and-buys-ritual-goats.webp',
    repositoryPath:
      'assets/images/content/scenes/cassian-replaces-the-meat-and-buys-ritual-goats.webp',
  },
  {
    id: 'scenes-the-second-smoke-trail-points-to-the-flying-fortress-and-the-party-splits',
    role: 'illustration',
    logicalSource:
      '/assets/scenes/the-second-smoke-trail-points-to-the-flying-fortress-and-the-party-splits.webp',
    repositoryPath:
      'assets/images/content/scenes/the-second-smoke-trail-points-to-the-flying-fortress-and-the-party-splits.webp',
  },
  {
    id: 'scenes-cassian-and-devan-find-wolfie-walking-and-talking',
    role: 'illustration',
    logicalSource: '/assets/scenes/cassian-and-devan-find-wolfie-walking-and-talking.webp',
    repositoryPath:
      'assets/images/content/scenes/cassian-and-devan-find-wolfie-walking-and-talking.webp',
  },
  {
    id: 'scenes-the-fortress-pulse-breaks-bonds-with-jim-novel',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-fortress-pulse-breaks-bonds-with-jim-novel.webp',
    repositoryPath:
      'assets/images/content/scenes/the-fortress-pulse-breaks-bonds-with-jim-novel.webp',
  },
  {
    id: 'scenes-silas-offers-swift-a-place-in-the-eyeless-hand',
    role: 'illustration',
    logicalSource: '/assets/scenes/silas-offers-swift-a-place-in-the-eyeless-hand.webp',
    repositoryPath:
      'assets/images/content/scenes/silas-offers-swift-a-place-in-the-eyeless-hand.webp',
  },
  {
    id: 'scenes-jim-disappears-in-the-second-fortress-beam',
    role: 'illustration',
    logicalSource: '/assets/scenes/jim-disappears-in-the-second-fortress-beam.webp',
    repositoryPath: 'assets/images/content/scenes/jim-disappears-in-the-second-fortress-beam.webp',
  },
  {
    id: 'scenes-swift-retrieves-jim-s-pages-and-weapons',
    role: 'illustration',
    logicalSource: '/assets/scenes/swift-retrieves-jim-s-pages-and-weapons.webp',
    repositoryPath: 'assets/images/content/scenes/swift-retrieves-jim-s-pages-and-weapons.webp',
  },
  {
    id: 'scenes-devan-and-cassian-ride-to-the-crowded-ferry-landing-novel',
    role: 'illustration',
    logicalSource: '/assets/scenes/devan-and-cassian-ride-to-the-crowded-ferry-landing-novel.webp',
    repositoryPath:
      'assets/images/content/scenes/devan-and-cassian-ride-to-the-crowded-ferry-landing-novel.webp',
  },
  {
    id: 'scenes-the-party-reunites-and-helps-rescue-nimbus-residents-novel',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-reunites-and-helps-rescue-nimbus-residents-novel.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-reunites-and-helps-rescue-nimbus-residents-novel.webp',
  },
  {
    id: 'scenes-auren-accepts-the-zodiac-dagger',
    role: 'illustration',
    logicalSource: '/assets/scenes/auren-accepts-the-zodiac-dagger.webp',
    repositoryPath: 'assets/images/content/scenes/auren-accepts-the-zodiac-dagger.webp',
  },
  {
    id: 'scenes-the-party-decodes-jim-s-farewell-and-warning-about-light',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-decodes-jim-s-farewell-and-warning-about-light.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-decodes-jim-s-farewell-and-warning-about-light.webp',
  },
  {
    id: 'scenes-auren-explains-how-the-hand-s-records-led-him-to-jim',
    role: 'illustration',
    logicalSource: '/assets/scenes/auren-explains-how-the-hand-s-records-led-him-to-jim.webp',
    repositoryPath:
      'assets/images/content/scenes/auren-explains-how-the-hand-s-records-led-him-to-jim.webp',
  },
  {
    id: 'scenes-onana-questions-the-party-aboard-master-of-puppets-novel',
    role: 'illustration',
    logicalSource: '/assets/scenes/onana-questions-the-party-aboard-master-of-puppets-novel.webp',
    repositoryPath:
      'assets/images/content/scenes/onana-questions-the-party-aboard-master-of-puppets-novel.webp',
  },
  {
    id: 'scenes-onana-sends-the-party-to-recover-ride-the-lightning',
    role: 'illustration',
    logicalSource: '/assets/scenes/onana-sends-the-party-to-recover-ride-the-lightning.webp',
    repositoryPath:
      'assets/images/content/scenes/onana-sends-the-party-to-recover-ride-the-lightning.webp',
  },
  {
    id: 'scenes-the-party-boards-ride-the-lightning-through-two-entry-rooms-novel',
    role: 'illustration',
    logicalSource:
      '/assets/scenes/the-party-boards-ride-the-lightning-through-two-entry-rooms-novel.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-boards-ride-the-lightning-through-two-entry-rooms-novel.webp',
  },
  {
    id: 'scenes-the-party-clears-ride-the-lightning-s-boarding-rooms',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-party-clears-ride-the-lightning-s-boarding-rooms.webp',
    repositoryPath:
      'assets/images/content/scenes/the-party-clears-ride-the-lightning-s-boarding-rooms.webp',
  },
  {
    id: 'location-illustration-the-caves-of-steel',
    role: 'illustration',
    logicalSource: '/assets/locations/the-caves-of-steel-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-caves-of-steel-illustration.webp',
  },
  {
    id: 'location-illustration-the-grand-hall',
    role: 'illustration',
    logicalSource: '/assets/locations/the-grand-hall-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-grand-hall-illustration.webp',
  },
  {
    id: 'location-illustration-the-abyss',
    role: 'illustration',
    logicalSource: '/assets/locations/the-abyss-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-abyss-illustration.webp',
  },
  {
    id: 'location-illustration-the-marshal-s-waters',
    role: 'illustration',
    logicalSource: '/assets/locations/the-marshal-s-waters-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-marshal-s-waters-illustration.webp',
  },
  {
    id: 'scenes-a-fleet-on-an-empty-sea',
    role: 'illustration',
    logicalSource: '/assets/scenes/a-fleet-on-an-empty-sea.webp',
    repositoryPath: 'assets/images/content/scenes/a-fleet-on-an-empty-sea.webp',
  },
  {
    id: 'scenes-a-fleet-on-an-empty-sea-subship',
    role: 'illustration',
    logicalSource: '/assets/scenes/a-fleet-on-an-empty-sea-subship.webp',
    repositoryPath: 'assets/images/content/scenes/a-fleet-on-an-empty-sea-subship.webp',
  },
  {
    id: 'scenes-a-fleet-on-an-empty-sea-devan-on-stage',
    role: 'illustration',
    logicalSource: '/assets/scenes/a-fleet-on-an-empty-sea-devan-on-stage.webp',
    repositoryPath: 'assets/images/content/scenes/a-fleet-on-an-empty-sea-devan-on-stage.webp',
  },
  {
    id: 'scenes-a-fleet-on-an-empty-sea-pearls',
    role: 'illustration',
    logicalSource: '/assets/scenes/a-fleet-on-an-empty-sea-pearls.webp',
    repositoryPath: 'assets/images/content/scenes/a-fleet-on-an-empty-sea-pearls.webp',
  },
  {
    id: 'location-illustration-rustmoor',
    role: 'illustration',
    logicalSource: '/assets/locations/rustmoor-illustration.webp',
    repositoryPath: 'assets/images/content/locations/rustmoor-illustration.webp',
  },
  {
    id: 'location-illustration-rustmoor-guildhall',
    role: 'illustration',
    logicalSource: '/assets/locations/rustmoor-guildhall-illustration.webp',
    repositoryPath: 'assets/images/content/locations/rustmoor-guildhall-illustration.webp',
  },
  {
    id: 'location-illustration-the-old-battlefield',
    role: 'illustration',
    logicalSource: '/assets/locations/the-old-battlefield-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-old-battlefield-illustration.webp',
  },
  {
    id: 'location-illustration-scam-yard-wheel-stack',
    role: 'illustration',
    logicalSource: '/assets/locations/scam-yard-wheel-stack-illustration.webp',
    repositoryPath: 'assets/images/content/locations/scam-yard-wheel-stack-illustration.webp',
  },
  {
    id: 'location-illustration-scam-yard-tagged-lots',
    role: 'illustration',
    logicalSource: '/assets/locations/scam-yard-tagged-lots-illustration.webp',
    repositoryPath: 'assets/images/content/locations/scam-yard-tagged-lots-illustration.webp',
  },
  {
    id: 'location-illustration-scam-yard-office',
    role: 'illustration',
    logicalSource: '/assets/locations/scam-yard-office-illustration.webp',
    repositoryPath: 'assets/images/content/locations/scam-yard-office-illustration.webp',
  },
  {
    id: 'location-illustration-scam-yard-hull-plates',
    role: 'illustration',
    logicalSource: '/assets/locations/scam-yard-hull-plates-illustration.webp',
    repositoryPath: 'assets/images/content/locations/scam-yard-hull-plates-illustration.webp',
  },
  {
    id: 'location-illustration-scam-yard-hoist',
    role: 'illustration',
    logicalSource: '/assets/locations/scam-yard-hoist-illustration.webp',
    repositoryPath: 'assets/images/content/locations/scam-yard-hoist-illustration.webp',
  },
  {
    id: 'location-illustration-scam-yard-foot-gate',
    role: 'illustration',
    logicalSource: '/assets/locations/scam-yard-foot-gate-illustration.webp',
    repositoryPath: 'assets/images/content/locations/scam-yard-foot-gate-illustration.webp',
  },
  {
    id: 'location-illustration-scam-yard-claim-floor',
    role: 'illustration',
    logicalSource: '/assets/locations/scam-yard-claim-floor-illustration.webp',
    repositoryPath: 'assets/images/content/locations/scam-yard-claim-floor-illustration.webp',
  },
  {
    id: 'location-illustration-scam-yard-cart-gate',
    role: 'illustration',
    logicalSource: '/assets/locations/scam-yard-cart-gate-illustration.webp',
    repositoryPath: 'assets/images/content/locations/scam-yard-cart-gate-illustration.webp',
  },
  {
    id: 'location-illustration-rustmoor-guildhall-workshop',
    role: 'illustration',
    logicalSource: '/assets/locations/rustmoor-guildhall-workshop-illustration.webp',
    repositoryPath: 'assets/images/content/locations/rustmoor-guildhall-workshop-illustration.webp',
  },
  {
    id: 'location-illustration-rustmoor-guildhall-strongroom',
    role: 'illustration',
    logicalSource: '/assets/locations/rustmoor-guildhall-strongroom-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/rustmoor-guildhall-strongroom-illustration.webp',
  },
  {
    id: 'location-illustration-rustmoor-guildhall-storeroom',
    role: 'illustration',
    logicalSource: '/assets/locations/rustmoor-guildhall-storeroom-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/rustmoor-guildhall-storeroom-illustration.webp',
  },
  {
    id: 'location-illustration-rustmoor-guildhall-records-room',
    role: 'illustration',
    logicalSource: '/assets/locations/rustmoor-guildhall-records-room-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/rustmoor-guildhall-records-room-illustration.webp',
  },
  {
    id: 'location-illustration-rustmoor-guildhall-office',
    role: 'illustration',
    logicalSource: '/assets/locations/rustmoor-guildhall-office-illustration.webp',
    repositoryPath: 'assets/images/content/locations/rustmoor-guildhall-office-illustration.webp',
  },
  {
    id: 'location-illustration-rustmoor-guildhall-main-hall',
    role: 'illustration',
    logicalSource: '/assets/locations/rustmoor-guildhall-main-hall-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/rustmoor-guildhall-main-hall-illustration.webp',
  },
  {
    id: 'location-illustration-rustmoor-guildhall-kitchen',
    role: 'illustration',
    logicalSource: '/assets/locations/rustmoor-guildhall-kitchen-illustration.webp',
    repositoryPath: 'assets/images/content/locations/rustmoor-guildhall-kitchen-illustration.webp',
  },
  {
    id: 'location-illustration-rustmoor-guildhall-job-board',
    role: 'illustration',
    logicalSource: '/assets/locations/rustmoor-guildhall-job-board-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/rustmoor-guildhall-job-board-illustration.webp',
  },
  {
    id: 'location-illustration-rustmoor-guildhall-gallery',
    role: 'illustration',
    logicalSource: '/assets/locations/rustmoor-guildhall-gallery-illustration.webp',
    repositoryPath: 'assets/images/content/locations/rustmoor-guildhall-gallery-illustration.webp',
  },
  {
    id: 'location-illustration-rustmoor-guildhall-common-room',
    role: 'illustration',
    logicalSource: '/assets/locations/rustmoor-guildhall-common-room-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/rustmoor-guildhall-common-room-illustration.webp',
  },
  {
    id: 'location-illustration-rustmoor-guildhall-bunk-room',
    role: 'illustration',
    logicalSource: '/assets/locations/rustmoor-guildhall-bunk-room-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/rustmoor-guildhall-bunk-room-illustration.webp',
  },
  {
    id: 'location-illustration-rustmoor-guildhall-booth',
    role: 'illustration',
    logicalSource: '/assets/locations/rustmoor-guildhall-booth-illustration.webp',
    repositoryPath: 'assets/images/content/locations/rustmoor-guildhall-booth-illustration.webp',
  },
  {
    id: 'location-illustration-tempest-secret-shipyard',
    role: 'illustration',
    logicalSource: '/assets/locations/tempest-secret-shipyard-illustration.webp',
    repositoryPath: 'assets/images/content/locations/tempest-secret-shipyard-illustration.webp',
  },
  {
    id: 'location-illustration-tempest-sky-bridge-landing',
    role: 'illustration',
    logicalSource: '/assets/locations/tempest-sky-bridge-landing-illustration.webp',
    repositoryPath: 'assets/images/content/locations/tempest-sky-bridge-landing-illustration.webp',
  },
  {
    id: 'location-illustration-mortimer-s-underground-workshop',
    role: 'illustration',
    logicalSource: '/assets/locations/mortimer-s-underground-workshop-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/mortimer-s-underground-workshop-illustration.webp',
  },
  {
    id: 'location-illustration-the-boat-to-fajanet-celesta',
    role: 'illustration',
    logicalSource: '/assets/locations/the-boat-to-fajanet-celesta-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-boat-to-fajanet-celesta-illustration.webp',
  },
  {
    id: 'location-illustration-the-boat-to-fairhaven',
    role: 'illustration',
    logicalSource: '/assets/locations/the-boat-to-fairhaven-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-boat-to-fairhaven-illustration.webp',
  },
  {
    id: 'location-illustration-trapdoor',
    role: 'illustration',
    logicalSource: '/assets/locations/trapdoor-illustration.webp',
    repositoryPath: 'assets/images/content/locations/trapdoor-illustration.webp',
  },
  {
    id: 'location-illustration-rare-animal-dealer-s-premises',
    role: 'illustration',
    logicalSource: '/assets/locations/rare-animal-dealer-s-premises-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/rare-animal-dealer-s-premises-illustration.webp',
  },
  {
    id: 'location-illustration-fajanet-guildhall-bathroom',
    role: 'illustration',
    logicalSource: '/assets/locations/fajanet-guildhall-bathroom-illustration.webp',
    repositoryPath: 'assets/images/content/locations/fajanet-guildhall-bathroom-illustration.webp',
  },
  {
    id: 'location-illustration-fajanet-tunnel-phoenix-offshoot',
    role: 'illustration',
    logicalSource: '/assets/locations/fajanet-tunnel-phoenix-offshoot-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/fajanet-tunnel-phoenix-offshoot-illustration.webp',
  },
  {
    id: 'location-illustration-fajanet-tunnel-phoenix-cocoon-chamber',
    role: 'illustration',
    logicalSource: '/assets/locations/fajanet-tunnel-phoenix-cocoon-chamber-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/fajanet-tunnel-phoenix-cocoon-chamber-illustration.webp',
  },
  {
    id: 'location-illustration-fajanet-tunnels',
    role: 'illustration',
    logicalSource: '/assets/locations/fajanet-tunnels-illustration.webp',
    repositoryPath: 'assets/images/content/locations/fajanet-tunnels-illustration.webp',
  },
  {
    id: 'location-illustration-fajanet-docks',
    role: 'illustration',
    logicalSource: '/assets/locations/fajanet-docks-illustration.webp',
    repositoryPath: 'assets/images/content/locations/fajanet-docks-illustration.webp',
  },
  {
    id: 'location-illustration-fajanet-city-gate',
    role: 'illustration',
    logicalSource: '/assets/locations/fajanet-city-gate-illustration.webp',
    repositoryPath: 'assets/images/content/locations/fajanet-city-gate-illustration.webp',
  },
  {
    id: 'location-illustration-penelope-s-underground-workshop',
    role: 'illustration',
    logicalSource: '/assets/locations/penelope-s-underground-workshop-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/penelope-s-underground-workshop-illustration.webp',
  },
  {
    id: 'location-illustration-penelope-s-alchemy-shop',
    role: 'illustration',
    logicalSource: '/assets/locations/penelope-s-alchemy-shop-illustration.webp',
    repositoryPath: 'assets/images/content/locations/penelope-s-alchemy-shop-illustration.webp',
  },
  {
    id: 'location-illustration-fairhaven-town-square',
    role: 'illustration',
    logicalSource: '/assets/locations/fairhaven-town-square-illustration.webp',
    repositoryPath: 'assets/images/content/locations/fairhaven-town-square-illustration.webp',
  },
  {
    id: 'location-illustration-fairhaven-harbor',
    role: 'illustration',
    logicalSource: '/assets/locations/fairhaven-harbor-illustration.webp',
    repositoryPath: 'assets/images/content/locations/fairhaven-harbor-illustration.webp',
  },
  {
    id: 'location-illustration-fairhaven-guildhall-stables',
    role: 'illustration',
    logicalSource: '/assets/locations/fairhaven-guildhall-stables-illustration.webp',
    repositoryPath: 'assets/images/content/locations/fairhaven-guildhall-stables-illustration.webp',
  },
  {
    id: 'location-illustration-fairhaven-guildhall',
    role: 'illustration',
    logicalSource: '/assets/locations/fairhaven-guildhall-illustration.webp',
    repositoryPath: 'assets/images/content/locations/fairhaven-guildhall-illustration.webp',
  },
  {
    id: 'location-illustration-fairhaven-gambling-den',
    role: 'illustration',
    logicalSource: '/assets/locations/fairhaven-gambling-den-illustration.webp',
    repositoryPath: 'assets/images/content/locations/fairhaven-gambling-den-illustration.webp',
  },
  {
    id: 'location-illustration-fairhaven-evacuation-ship',
    role: 'illustration',
    logicalSource: '/assets/locations/fairhaven-evacuation-ship-illustration.webp',
    repositoryPath: 'assets/images/content/locations/fairhaven-evacuation-ship-illustration.webp',
  },
  {
    id: 'location-illustration-fairhaven-courthouse',
    role: 'illustration',
    logicalSource: '/assets/locations/fairhaven-courthouse-illustration.webp',
    repositoryPath: 'assets/images/content/locations/fairhaven-courthouse-illustration.webp',
  },
  {
    id: 'location-illustration-fairhaven-city-gate',
    role: 'illustration',
    logicalSource: '/assets/locations/fairhaven-city-gate-illustration.webp',
    repositoryPath: 'assets/images/content/locations/fairhaven-city-gate-illustration.webp',
  },
  {
    id: 'location-illustration-the-green-light',
    role: 'illustration',
    logicalSource: '/assets/locations/the-green-light-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-green-light-illustration.webp',
  },
  {
    id: 'location-illustration-puzzle-room',
    role: 'illustration',
    logicalSource: '/assets/locations/puzzle-room-illustration.webp',
    repositoryPath: 'assets/images/content/locations/puzzle-room-illustration.webp',
  },
  {
    id: 'location-illustration-mountain-top',
    role: 'illustration',
    logicalSource: '/assets/locations/mountain-top-illustration.webp',
    repositoryPath: 'assets/images/content/locations/mountain-top-illustration.webp',
  },
  {
    id: 'location-illustration-mountain-cliff',
    role: 'illustration',
    logicalSource: '/assets/locations/mountain-cliff-illustration.webp',
    repositoryPath: 'assets/images/content/locations/mountain-cliff-illustration.webp',
  },
  {
    id: 'location-illustration-holy-site',
    role: 'illustration',
    logicalSource: '/assets/locations/holy-site-illustration.webp',
    repositoryPath: 'assets/images/content/locations/holy-site-illustration.webp',
  },
  {
    id: 'location-illustration-dranzig-family-home',
    role: 'illustration',
    logicalSource: '/assets/locations/dranzig-family-home-illustration.webp',
    repositoryPath: 'assets/images/content/locations/dranzig-family-home-illustration.webp',
  },
  {
    id: 'location-illustration-badesh-well',
    role: 'illustration',
    logicalSource: '/assets/locations/badesh-well-illustration.webp',
    repositoryPath: 'assets/images/content/locations/badesh-well-illustration.webp',
  },
  {
    id: 'location-illustration-badesh-square',
    role: 'illustration',
    logicalSource: '/assets/locations/badesh-square-illustration.webp',
    repositoryPath: 'assets/images/content/locations/badesh-square-illustration.webp',
  },
  {
    id: 'location-illustration-badesh-shrine',
    role: 'illustration',
    logicalSource: '/assets/locations/badesh-shrine-illustration.webp',
    repositoryPath: 'assets/images/content/locations/badesh-shrine-illustration.webp',
  },
  {
    id: 'location-illustration-badesh-sawmill',
    role: 'illustration',
    logicalSource: '/assets/locations/badesh-sawmill-illustration.webp',
    repositoryPath: 'assets/images/content/locations/badesh-sawmill-illustration.webp',
  },
  {
    id: 'location-illustration-badesh-inn',
    role: 'illustration',
    logicalSource: '/assets/locations/badesh-inn-illustration.webp',
    repositoryPath: 'assets/images/content/locations/badesh-inn-illustration.webp',
  },
  {
    id: 'location-illustration-badesh-guardhouse',
    role: 'illustration',
    logicalSource: '/assets/locations/badesh-guardhouse-illustration.webp',
    repositoryPath: 'assets/images/content/locations/badesh-guardhouse-illustration.webp',
  },
  {
    id: 'location-illustration-badesh-dock',
    role: 'illustration',
    logicalSource: '/assets/locations/badesh-dock-illustration.webp',
    repositoryPath: 'assets/images/content/locations/badesh-dock-illustration.webp',
  },
  {
    id: 'location-illustration-badesh-church',
    role: 'illustration',
    logicalSource: '/assets/locations/badesh-church-illustration.webp',
    repositoryPath: 'assets/images/content/locations/badesh-church-illustration.webp',
  },
  {
    id: 'location-illustration-badesh-butcher',
    role: 'illustration',
    logicalSource: '/assets/locations/badesh-butcher-illustration.webp',
    repositoryPath: 'assets/images/content/locations/badesh-butcher-illustration.webp',
  },
  {
    id: 'location-illustration-badesh-forest',
    role: 'illustration',
    logicalSource: '/assets/locations/badesh-forest-illustration.webp',
    repositoryPath: 'assets/images/content/locations/badesh-forest-illustration.webp',
  },
  {
    id: 'location-illustration-badesh',
    role: 'illustration',
    logicalSource: '/assets/locations/badesh-illustration.webp',
    repositoryPath: 'assets/images/content/locations/badesh-illustration.webp',
  },
  {
    id: 'location-illustration-sylvaranth-war-memorial',
    role: 'illustration',
    logicalSource: '/assets/locations/sylvaranth-war-memorial-illustration.webp',
    repositoryPath: 'assets/images/content/locations/sylvaranth-war-memorial-illustration.webp',
  },
  {
    id: 'location-illustration-sylvaranth-trade-landing',
    role: 'illustration',
    logicalSource: '/assets/locations/sylvaranth-trade-landing-illustration.webp',
    repositoryPath: 'assets/images/content/locations/sylvaranth-trade-landing-illustration.webp',
  },
  {
    id: 'location-illustration-sylvaranth-runestones',
    role: 'illustration',
    logicalSource: '/assets/locations/sylvaranth-runestones-illustration.webp',
    repositoryPath: 'assets/images/content/locations/sylvaranth-runestones-illustration.webp',
  },
  {
    id: 'location-illustration-sylvaranth-council-tree',
    role: 'illustration',
    logicalSource: '/assets/locations/sylvaranth-council-tree-illustration.webp',
    repositoryPath: 'assets/images/content/locations/sylvaranth-council-tree-illustration.webp',
  },
  {
    id: 'location-illustration-sylvaranth-bunker',
    role: 'illustration',
    logicalSource: '/assets/locations/sylvaranth-bunker-illustration.webp',
    repositoryPath: 'assets/images/content/locations/sylvaranth-bunker-illustration.webp',
  },
  {
    id: 'location-illustration-sylvaranth',
    role: 'illustration',
    logicalSource: '/assets/locations/sylvaranth-illustration.webp',
    repositoryPath: 'assets/images/content/locations/sylvaranth-illustration.webp',
  },
  {
    id: 'location-illustration-the-rotting-grove',
    role: 'illustration',
    logicalSource: '/assets/locations/the-rotting-grove-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-rotting-grove-illustration.webp',
  },
  {
    id: 'location-illustration-the-misty-hollow',
    role: 'illustration',
    logicalSource: '/assets/locations/the-misty-hollow-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-misty-hollow-illustration.webp',
  },
  {
    id: 'location-illustration-the-northern-trail',
    role: 'illustration',
    logicalSource: '/assets/locations/the-northern-trail-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-northern-trail-illustration.webp',
  },
  {
    id: 'location-illustration-verdant-haven-landing',
    role: 'illustration',
    logicalSource: '/assets/locations/verdant-haven-landing-illustration.webp',
    repositoryPath: 'assets/images/content/locations/verdant-haven-landing-illustration.webp',
  },
  {
    id: 'location-illustration-verdant-haven-forest',
    role: 'illustration',
    logicalSource: '/assets/locations/verdant-haven-forest-illustration.webp',
    repositoryPath: 'assets/images/content/locations/verdant-haven-forest-illustration.webp',
  },
  {
    id: 'location-illustration-verdant-haven-church',
    role: 'illustration',
    logicalSource: '/assets/locations/verdant-haven-church-illustration.webp',
    repositoryPath: 'assets/images/content/locations/verdant-haven-church-illustration.webp',
  },
  {
    id: 'location-illustration-verdant-haven',
    role: 'illustration',
    logicalSource: '/assets/locations/verdant-haven-illustration.webp',
    repositoryPath: 'assets/images/content/locations/verdant-haven-illustration.webp',
  },
  {
    id: 'location-illustration-the-sullen-monk',
    role: 'illustration',
    logicalSource: '/assets/locations/the-sullen-monk-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-sullen-monk-illustration.webp',
  },
  {
    id: 'location-illustration-shadowpeak-residential-district',
    role: 'illustration',
    logicalSource: '/assets/locations/shadowpeak-residential-district-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/shadowpeak-residential-district-illustration.webp',
  },
  {
    id: 'location-illustration-shadowpeak',
    role: 'illustration',
    logicalSource: '/assets/locations/shadowpeak-illustration.webp',
    repositoryPath: 'assets/images/content/locations/shadowpeak-illustration.webp',
  },
  {
    id: 'location-illustration-blackstone-stables',
    role: 'illustration',
    logicalSource: '/assets/locations/blackstone-stables-illustration.webp',
    repositoryPath: 'assets/images/content/locations/blackstone-stables-illustration.webp',
  },
  {
    id: 'location-illustration-master-of-puppets-main-deck',
    role: 'illustration',
    logicalSource: '/assets/locations/master-of-puppets-main-deck-illustration.webp',
    repositoryPath: 'assets/images/content/locations/master-of-puppets-main-deck-illustration.webp',
  },
  {
    id: 'location-illustration-sylvia-s-quarters',
    role: 'illustration',
    logicalSource: '/assets/locations/sylvia-s-quarters-illustration.webp',
    repositoryPath: 'assets/images/content/locations/sylvia-s-quarters-illustration.webp',
  },
  {
    id: 'location-illustration-lower-stables',
    role: 'illustration',
    logicalSource: '/assets/locations/lower-stables-illustration.webp',
    repositoryPath: 'assets/images/content/locations/lower-stables-illustration.webp',
  },
  {
    id: 'location-illustration-flying-bazaar-kitchen',
    role: 'illustration',
    logicalSource: '/assets/locations/flying-bazaar-kitchen-illustration.webp',
    repositoryPath: 'assets/images/content/locations/flying-bazaar-kitchen-illustration.webp',
  },
  {
    id: 'location-illustration-flying-bazaar-crafting-area',
    role: 'illustration',
    logicalSource: '/assets/locations/flying-bazaar-crafting-area-illustration.webp',
    repositoryPath: 'assets/images/content/locations/flying-bazaar-crafting-area-illustration.webp',
  },
  {
    id: 'location-illustration-gambling-deck',
    role: 'illustration',
    logicalSource: '/assets/locations/gambling-deck-illustration.webp',
    repositoryPath: 'assets/images/content/locations/gambling-deck-illustration.webp',
  },
  {
    id: 'location-illustration-bob-s-stall',
    role: 'illustration',
    logicalSource: '/assets/locations/bob-s-stall-illustration.webp',
    repositoryPath: 'assets/images/content/locations/bob-s-stall-illustration.webp',
  },
  {
    id: 'location-illustration-the-briar-queen',
    role: 'illustration',
    logicalSource: '/assets/locations/the-briar-queen-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-briar-queen-illustration.webp',
  },
  {
    id: 'location-illustration-the-patient-heron',
    role: 'illustration',
    logicalSource: '/assets/locations/the-patient-heron-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-patient-heron-illustration.webp',
  },
  {
    id: 'location-illustration-unidentified-floating-island',
    role: 'illustration',
    logicalSource: '/assets/locations/unidentified-floating-island-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/unidentified-floating-island-illustration.webp',
  },
  {
    id: 'location-illustration-snowy-mountains',
    role: 'illustration',
    logicalSource: '/assets/locations/snowy-mountains-illustration.webp',
    repositoryPath: 'assets/images/content/locations/snowy-mountains-illustration.webp',
  },
  {
    id: 'location-illustration-foundry-nine',
    role: 'illustration',
    logicalSource: '/assets/locations/foundry-nine-illustration.webp',
    repositoryPath: 'assets/images/content/locations/foundry-nine-illustration.webp',
  },
  {
    id: 'location-illustration-the-caves-of-steel-generator-room',
    role: 'illustration',
    logicalSource: '/assets/locations/the-caves-of-steel-generator-room-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/the-caves-of-steel-generator-room-illustration.webp',
  },
  {
    id: 'location-illustration-the-caves-of-steel-holding-area',
    role: 'illustration',
    logicalSource: '/assets/locations/the-caves-of-steel-holding-area-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/the-caves-of-steel-holding-area-illustration.webp',
  },
  {
    id: 'location-illustration-the-marshal-s-deep',
    role: 'illustration',
    logicalSource: '/assets/locations/the-marshal-s-deep-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-marshal-s-deep-illustration.webp',
  },
  {
    id: 'location-illustration-saltmere',
    role: 'illustration',
    logicalSource: '/assets/locations/saltmere-illustration.webp',
    repositoryPath: 'assets/images/content/locations/saltmere-illustration.webp',
  },
  {
    id: 'location-illustration-greenhollow',
    role: 'illustration',
    logicalSource: '/assets/locations/greenhollow-illustration.webp',
    repositoryPath: 'assets/images/content/locations/greenhollow-illustration.webp',
  },
  {
    id: 'location-illustration-shadow-realm-cave',
    role: 'illustration',
    logicalSource: '/assets/locations/shadow-realm-cave-illustration.webp',
    repositoryPath: 'assets/images/content/locations/shadow-realm-cave-illustration.webp',
  },
  {
    id: 'location-illustration-shadow-realm',
    role: 'illustration',
    logicalSource: '/assets/locations/shadow-realm-illustration.webp',
    repositoryPath: 'assets/images/content/locations/shadow-realm-illustration.webp',
  },
  {
    id: 'location-illustration-feywild',
    role: 'illustration',
    logicalSource: '/assets/locations/feywild-illustration.webp',
    repositoryPath: 'assets/images/content/locations/feywild-illustration.webp',
  },
  {
    id: 'location-illustration-cendree',
    role: 'illustration',
    logicalSource: '/assets/locations/cendree-illustration.webp',
    repositoryPath: 'assets/images/content/locations/cendree-illustration.webp',
  },
  {
    id: 'location-illustration-tombe',
    role: 'illustration',
    logicalSource: '/assets/locations/tombe-illustration.webp',
    repositoryPath: 'assets/images/content/locations/tombe-illustration.webp',
  },
  {
    id: 'location-illustration-sea-of-unknown',
    role: 'illustration',
    logicalSource: '/assets/locations/sea-of-unknown-illustration.webp',
    repositoryPath: 'assets/images/content/locations/sea-of-unknown-illustration.webp',
  },
  {
    id: 'location-illustration-reve',
    role: 'illustration',
    logicalSource: '/assets/locations/reve-illustration.webp',
    repositoryPath: 'assets/images/content/locations/reve-illustration.webp',
  },
  {
    id: 'location-illustration-ethium',
    role: 'illustration',
    logicalSource: '/assets/locations/ethium-illustration.webp',
    repositoryPath: 'assets/images/content/locations/ethium-illustration.webp',
  },
  {
    id: 'location-illustration-continent-of-the-dead',
    role: 'illustration',
    logicalSource: '/assets/locations/continent-of-the-dead-illustration.webp',
    repositoryPath: 'assets/images/content/locations/continent-of-the-dead-illustration.webp',
  },
  {
    id: 'location-illustration-world',
    role: 'illustration',
    logicalSource: '/assets/locations/world-illustration.webp',
    repositoryPath: 'assets/images/content/locations/world-illustration.webp',
  },
  {
    id: 'location-illustration-the-southern-ocean',
    role: 'illustration',
    logicalSource: '/assets/locations/the-southern-ocean-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-southern-ocean-illustration.webp',
  },
  {
    id: 'location-illustration-the-eastern-gulf',
    role: 'illustration',
    logicalSource: '/assets/locations/the-eastern-gulf-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-eastern-gulf-illustration.webp',
  },
  {
    id: 'location-illustration-the-northern-sea',
    role: 'illustration',
    logicalSource: '/assets/locations/the-northern-sea-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-northern-sea-illustration.webp',
  },
  {
    id: 'location-illustration-korgar',
    role: 'illustration',
    logicalSource: '/assets/locations/korgar-illustration.webp',
    repositoryPath: 'assets/images/content/locations/korgar-illustration.webp',
  },
  {
    id: 'location-illustration-ehoz',
    role: 'illustration',
    logicalSource: '/assets/locations/ehoz-illustration.webp',
    repositoryPath: 'assets/images/content/locations/ehoz-illustration.webp',
  },
  {
    id: 'location-illustration-silencio',
    role: 'illustration',
    logicalSource: '/assets/locations/silencio-illustration.webp',
    repositoryPath: 'assets/images/content/locations/silencio-illustration.webp',
  },
  {
    id: 'location-illustration-selane',
    role: 'illustration',
    logicalSource: '/assets/locations/selane-illustration.webp',
    repositoryPath: 'assets/images/content/locations/selane-illustration.webp',
  },
  {
    id: 'location-illustration-the-sundered-march',
    role: 'illustration',
    logicalSource: '/assets/locations/the-sundered-march-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-sundered-march-illustration.webp',
  },
  {
    id: 'location-illustration-aetherion',
    role: 'illustration',
    logicalSource: '/assets/locations/aetherion-illustration.webp',
    repositoryPath: 'assets/images/content/locations/aetherion-illustration.webp',
  },
  {
    id: 'location-illustration-drakemoor',
    role: 'illustration',
    logicalSource: '/assets/locations/drakemoor-illustration.webp',
    repositoryPath: 'assets/images/content/locations/drakemoor-illustration.webp',
  },
  {
    id: 'location-illustration-wargol',
    role: 'illustration',
    logicalSource: '/assets/locations/wargol-illustration.webp',
    repositoryPath: 'assets/images/content/locations/wargol-illustration.webp',
  },
  {
    id: 'location-illustration-vharzakar',
    role: 'illustration',
    logicalSource: '/assets/locations/vharzakar-illustration.webp',
    repositoryPath: 'assets/images/content/locations/vharzakar-illustration.webp',
  },
  {
    id: 'location-illustration-khardum',
    role: 'illustration',
    logicalSource: '/assets/locations/khardum-illustration.webp',
    repositoryPath: 'assets/images/content/locations/khardum-illustration.webp',
  },
  {
    id: 'location-illustration-hekragoth',
    role: 'illustration',
    logicalSource: '/assets/locations/hekragoth-illustration.webp',
    repositoryPath: 'assets/images/content/locations/hekragoth-illustration.webp',
  },
  {
    id: 'location-illustration-korga',
    role: 'illustration',
    logicalSource: '/assets/locations/korga-illustration.webp',
    repositoryPath: 'assets/images/content/locations/korga-illustration.webp',
  },
  {
    id: 'location-illustration-vharza',
    role: 'illustration',
    logicalSource: '/assets/locations/vharza-illustration.webp',
    repositoryPath: 'assets/images/content/locations/vharza-illustration.webp',
  },
  {
    id: 'location-illustration-hekra',
    role: 'illustration',
    logicalSource: '/assets/locations/hekra-illustration.webp',
    repositoryPath: 'assets/images/content/locations/hekra-illustration.webp',
  },
  {
    id: 'location-illustration-thornwall-gap',
    role: 'illustration',
    logicalSource: '/assets/locations/thornwall-gap-illustration.webp',
    repositoryPath: 'assets/images/content/locations/thornwall-gap-illustration.webp',
  },
  {
    id: 'location-illustration-swallowed-war-machine',
    role: 'illustration',
    logicalSource: '/assets/locations/swallowed-war-machine-illustration.webp',
    repositoryPath: 'assets/images/content/locations/swallowed-war-machine-illustration.webp',
  },
  {
    id: 'location-illustration-silver-spore-path',
    role: 'illustration',
    logicalSource: '/assets/locations/silver-spore-path-illustration.webp',
    repositoryPath: 'assets/images/content/locations/silver-spore-path-illustration.webp',
  },
  {
    id: 'location-illustration-mound-s-hollow',
    role: 'illustration',
    logicalSource: '/assets/locations/mound-s-hollow-illustration.webp',
    repositoryPath: 'assets/images/content/locations/mound-s-hollow-illustration.webp',
  },
  {
    id: 'location-illustration-moonlit-clearing',
    role: 'illustration',
    logicalSource: '/assets/locations/moonlit-clearing-illustration.webp',
    repositoryPath: 'assets/images/content/locations/moonlit-clearing-illustration.webp',
  },
  {
    id: 'location-illustration-lost-map-loop',
    role: 'illustration',
    logicalSource: '/assets/locations/lost-map-loop-illustration.webp',
    repositoryPath: 'assets/images/content/locations/lost-map-loop-illustration.webp',
  },
  {
    id: 'location-illustration-living-walls-path',
    role: 'illustration',
    logicalSource: '/assets/locations/living-walls-path-illustration.webp',
    repositoryPath: 'assets/images/content/locations/living-walls-path-illustration.webp',
  },
  {
    id: 'location-illustration-gate-tree-passage',
    role: 'illustration',
    logicalSource: '/assets/locations/gate-tree-passage-illustration.webp',
    repositoryPath: 'assets/images/content/locations/gate-tree-passage-illustration.webp',
  },
  {
    id: 'location-illustration-elven-standard',
    role: 'illustration',
    logicalSource: '/assets/locations/elven-standard-illustration.webp',
    repositoryPath: 'assets/images/content/locations/elven-standard-illustration.webp',
  },
  {
    id: 'location-illustration-thornwall-maze',
    role: 'illustration',
    logicalSource: '/assets/locations/thornwall-maze-illustration.webp',
    repositoryPath: 'assets/images/content/locations/thornwall-maze-illustration.webp',
  },
  {
    id: 'location-illustration-the-old-crystal-mine',
    role: 'illustration',
    logicalSource: '/assets/locations/the-old-crystal-mine-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-old-crystal-mine-illustration.webp',
  },
  {
    id: 'location-illustration-the-crashed-battleship-captain-s-cabin',
    role: 'illustration',
    logicalSource: '/assets/locations/the-crashed-battleship-captain-s-cabin-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/the-crashed-battleship-captain-s-cabin-illustration.webp',
  },
  {
    id: 'location-illustration-the-crashed-battleship-crew-berth',
    role: 'illustration',
    logicalSource: '/assets/locations/the-crashed-battleship-crew-berth-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/the-crashed-battleship-crew-berth-illustration.webp',
  },
  {
    id: 'location-illustration-the-crashed-battleship-hold',
    role: 'illustration',
    logicalSource: '/assets/locations/the-crashed-battleship-hold-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-crashed-battleship-hold-illustration.webp',
  },
  {
    id: 'location-illustration-the-crashed-battleship',
    role: 'illustration',
    logicalSource: '/assets/locations/the-crashed-battleship-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-crashed-battleship-illustration.webp',
  },
  {
    id: 'location-illustration-the-rustmoor-midden',
    role: 'illustration',
    logicalSource: '/assets/locations/the-rustmoor-midden-illustration.webp',
    repositoryPath: 'assets/images/content/locations/the-rustmoor-midden-illustration.webp',
  },
  {
    id: 'location-illustration-scrapwheel-mill-yard',
    role: 'illustration',
    logicalSource: '/assets/locations/scrapwheel-mill-yard-illustration.webp',
    repositoryPath: 'assets/images/content/locations/scrapwheel-mill-yard-illustration.webp',
  },
  {
    id: 'location-illustration-scrapwheel-mill-wheel',
    role: 'illustration',
    logicalSource: '/assets/locations/scrapwheel-mill-wheel-illustration.webp',
    repositoryPath: 'assets/images/content/locations/scrapwheel-mill-wheel-illustration.webp',
  },
  {
    id: 'location-illustration-scrapwheel-mill-sludge-pool',
    role: 'illustration',
    logicalSource: '/assets/locations/scrapwheel-mill-sludge-pool-illustration.webp',
    repositoryPath: 'assets/images/content/locations/scrapwheel-mill-sludge-pool-illustration.webp',
  },
  {
    id: 'location-illustration-scrapwheel-mill-sack-shed',
    role: 'illustration',
    logicalSource: '/assets/locations/scrapwheel-mill-sack-shed-illustration.webp',
    repositoryPath: 'assets/images/content/locations/scrapwheel-mill-sack-shed-illustration.webp',
  },
  {
    id: 'location-illustration-scrapwheel-mill-miller-s-hut',
    role: 'illustration',
    logicalSource: '/assets/locations/scrapwheel-mill-miller-s-hut-illustration.webp',
    repositoryPath:
      'assets/images/content/locations/scrapwheel-mill-miller-s-hut-illustration.webp',
  },
  {
    id: 'location-illustration-scrapwheel-mill-junk-dam',
    role: 'illustration',
    logicalSource: '/assets/locations/scrapwheel-mill-junk-dam-illustration.webp',
    repositoryPath: 'assets/images/content/locations/scrapwheel-mill-junk-dam-illustration.webp',
  },
  {
    id: 'location-illustration-scrapwheel-mill-house',
    role: 'illustration',
    logicalSource: '/assets/locations/scrapwheel-mill-house-illustration.webp',
    repositoryPath: 'assets/images/content/locations/scrapwheel-mill-house-illustration.webp',
  },
  {
    id: 'location-illustration-scrapwheel-mill-footbridge',
    role: 'illustration',
    logicalSource: '/assets/locations/scrapwheel-mill-footbridge-illustration.webp',
    repositoryPath: 'assets/images/content/locations/scrapwheel-mill-footbridge-illustration.webp',
  },
  {
    id: 'location-illustration-scrapwheel-mill-boardwalk',
    role: 'illustration',
    logicalSource: '/assets/locations/scrapwheel-mill-boardwalk-illustration.webp',
    repositoryPath: 'assets/images/content/locations/scrapwheel-mill-boardwalk-illustration.webp',
  },
  {
    id: 'location-illustration-scrapwheel-mill',
    role: 'illustration',
    logicalSource: '/assets/locations/scrapwheel-mill-illustration.webp',
    repositoryPath: 'assets/images/content/locations/scrapwheel-mill-illustration.webp',
  },
  {
    id: 'location-illustration-scam-yard',
    role: 'illustration',
    logicalSource: '/assets/locations/scam-yard-illustration.webp',
    repositoryPath: 'assets/images/content/locations/scam-yard-illustration.webp',
  },
  {
    id: 'scenes-hex-loses-patience',
    role: 'illustration',
    logicalSource: '/assets/scenes/hex-loses-patience.webp',
    repositoryPath: 'assets/images/content/scenes/hex-loses-patience.webp',
  },
  {
    id: 'scenes-the-crew-that-never-left',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-crew-that-never-left.webp',
    repositoryPath: 'assets/images/content/scenes/the-crew-that-never-left.webp',
  },
  {
    id: 'scenes-salvage-escort',
    role: 'illustration',
    logicalSource: '/assets/scenes/salvage-escort.webp',
    repositoryPath: 'assets/images/content/scenes/salvage-escort.webp',
  },
  {
    id: 'scenes-the-clogged-mill',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-clogged-mill.webp',
    repositoryPath: 'assets/images/content/scenes/the-clogged-mill.webp',
  },
  {
    id: 'scenes-two-crews-one-crystal',
    role: 'illustration',
    logicalSource: '/assets/scenes/two-crews-one-crystal.webp',
    repositoryPath: 'assets/images/content/scenes/two-crews-one-crystal.webp',
  },
  {
    id: 'scenes-the-rustmoor-job-board',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-rustmoor-job-board.webp',
    repositoryPath: 'assets/images/content/scenes/the-rustmoor-job-board.webp',
  },
  {
    id: 'scenes-light-walks-auren-through-fajanet',
    role: 'illustration',
    logicalSource: '/assets/scenes/light-walks-auren-through-fajanet.webp',
    repositoryPath: 'assets/images/content/scenes/light-walks-auren-through-fajanet.webp',
  },
  {
    id: 'scenes-light-walks-auren-through-fajanet-night',
    role: 'illustration',
    logicalSource: '/assets/scenes/light-walks-auren-through-fajanet-night.webp',
    repositoryPath: 'assets/images/content/scenes/light-walks-auren-through-fajanet-night.webp',
  },
  {
    id: 'scenes-questions-for-light',
    role: 'illustration',
    logicalSource: '/assets/scenes/questions-for-light.webp',
    repositoryPath: 'assets/images/content/scenes/questions-for-light.webp',
  },
  {
    id: 'scenes-onana-sends-the-party-on',
    role: 'illustration',
    logicalSource: '/assets/scenes/onana-sends-the-party-on.webp',
    repositoryPath: 'assets/images/content/scenes/onana-sends-the-party-on.webp',
  },
  {
    id: 'scenes-crowy-brings-up-onana-s-letter',
    role: 'illustration',
    logicalSource: '/assets/scenes/crowy-brings-up-onana-s-letter.webp',
    repositoryPath: 'assets/images/content/scenes/crowy-brings-up-onana-s-letter.webp',
  },
  {
    id: 'scenes-bob-returns-cassian-s-ring',
    role: 'illustration',
    logicalSource: '/assets/scenes/bob-returns-cassian-s-ring.webp',
    repositoryPath: 'assets/images/content/scenes/bob-returns-cassian-s-ring.webp',
  },
  {
    id: 'scenes-swift-s-silver-container-opens',
    role: 'illustration',
    logicalSource: '/assets/scenes/swift-s-silver-container-opens.webp',
    repositoryPath: 'assets/images/content/scenes/swift-s-silver-container-opens.webp',
  },
  {
    id: 'scenes-fix-s-last-delivery',
    role: 'illustration',
    logicalSource: '/assets/scenes/fix-s-last-delivery.webp',
    repositoryPath: 'assets/images/content/scenes/fix-s-last-delivery.webp',
  },
  {
    id: 'scenes-the-bard-s-new-song',
    role: 'illustration',
    logicalSource: '/assets/scenes/the-bard-s-new-song.webp',
    repositoryPath: 'assets/images/content/scenes/the-bard-s-new-song.webp',
  },
  {
    id: 'items-deck-of-many-more-things-card-back',
    role: 'illustration',
    logicalSource: '/assets/items/deck-of-many-more-things-card-back.webp',
    repositoryPath: 'assets/images/content/items/deck-of-many-more-things-card-back.webp',
  },
  {
    id: 'cards-balance',
    role: 'illustration',
    logicalSource: '/assets/cards/balance.webp',
    repositoryPath: 'assets/images/content/cards/balance.webp',
  },
  {
    id: 'cards-the-arcane',
    role: 'illustration',
    logicalSource: '/assets/cards/the-arcane.webp',
    repositoryPath: 'assets/images/content/cards/the-arcane.webp',
  },
  {
    id: 'cards-the-bargain',
    role: 'illustration',
    logicalSource: '/assets/cards/the-bargain.webp',
    repositoryPath: 'assets/images/content/cards/the-bargain.webp',
  },
  {
    id: 'cards-the-betrayal',
    role: 'illustration',
    logicalSource: '/assets/cards/the-betrayal.webp',
    repositoryPath: 'assets/images/content/cards/the-betrayal.webp',
  },
  {
    id: 'cards-the-blight',
    role: 'illustration',
    logicalSource: '/assets/cards/the-blight.webp',
    repositoryPath: 'assets/images/content/cards/the-blight.webp',
  },
  {
    id: 'cards-the-cage',
    role: 'illustration',
    logicalSource: '/assets/cards/the-cage.webp',
    repositoryPath: 'assets/images/content/cards/the-cage.webp',
  },
  {
    id: 'cards-the-chalice',
    role: 'illustration',
    logicalSource: '/assets/cards/the-chalice.webp',
    repositoryPath: 'assets/images/content/cards/the-chalice.webp',
  },
  {
    id: 'cards-the-champion',
    role: 'illustration',
    logicalSource: '/assets/cards/the-champion.webp',
    repositoryPath: 'assets/images/content/cards/the-champion.webp',
  },
  {
    id: 'cards-the-comet',
    role: 'illustration',
    logicalSource: '/assets/cards/the-comet.webp',
    repositoryPath: 'assets/images/content/cards/the-comet.webp',
  },
  {
    id: 'cards-the-crown',
    role: 'illustration',
    logicalSource: '/assets/cards/the-crown.webp',
    repositoryPath: 'assets/images/content/cards/the-crown.webp',
  },
  {
    id: 'cards-the-curse',
    role: 'illustration',
    logicalSource: '/assets/cards/the-curse.webp',
    repositoryPath: 'assets/images/content/cards/the-curse.webp',
  },
  {
    id: 'cards-the-decay',
    role: 'illustration',
    logicalSource: '/assets/cards/the-decay.webp',
    repositoryPath: 'assets/images/content/cards/the-decay.webp',
  },
  {
    id: 'cards-the-donjon',
    role: 'illustration',
    logicalSource: '/assets/cards/the-donjon.webp',
    repositoryPath: 'assets/images/content/cards/the-donjon.webp',
  },
  {
    id: 'cards-the-dragon',
    role: 'illustration',
    logicalSource: '/assets/cards/the-dragon.webp',
    repositoryPath: 'assets/images/content/cards/the-dragon.webp',
  },
  {
    id: 'cards-the-euryale',
    role: 'illustration',
    logicalSource: '/assets/cards/the-euryale.webp',
    repositoryPath: 'assets/images/content/cards/the-euryale.webp',
  },
  {
    id: 'cards-the-fates',
    role: 'illustration',
    logicalSource: '/assets/cards/the-fates.webp',
    repositoryPath: 'assets/images/content/cards/the-fates.webp',
  },
  {
    id: 'cards-the-flames',
    role: 'illustration',
    logicalSource: '/assets/cards/the-flames.webp',
    repositoryPath: 'assets/images/content/cards/the-flames.webp',
  },
  {
    id: 'cards-the-fool',
    role: 'illustration',
    logicalSource: '/assets/cards/the-fool.webp',
    repositoryPath: 'assets/images/content/cards/the-fool.webp',
  },
  {
    id: 'cards-the-gambit',
    role: 'illustration',
    logicalSource: '/assets/cards/the-gambit.webp',
    repositoryPath: 'assets/images/content/cards/the-gambit.webp',
  },
  {
    id: 'cards-the-gem',
    role: 'illustration',
    logicalSource: '/assets/cards/the-gem.webp',
    repositoryPath: 'assets/images/content/cards/the-gem.webp',
  },
  {
    id: 'cards-the-guardian',
    role: 'illustration',
    logicalSource: '/assets/cards/the-guardian.webp',
    repositoryPath: 'assets/images/content/cards/the-guardian.webp',
  },
  {
    id: 'cards-the-hunger',
    role: 'illustration',
    logicalSource: '/assets/cards/the-hunger.webp',
    repositoryPath: 'assets/images/content/cards/the-hunger.webp',
  },
  {
    id: 'cards-the-idiot',
    role: 'illustration',
    logicalSource: '/assets/cards/the-idiot.webp',
    repositoryPath: 'assets/images/content/cards/the-idiot.webp',
  },
  {
    id: 'cards-the-jester',
    role: 'illustration',
    logicalSource: '/assets/cards/the-jester.webp',
    repositoryPath: 'assets/images/content/cards/the-jester.webp',
  },
  {
    id: 'cards-the-key',
    role: 'illustration',
    logicalSource: '/assets/cards/the-key.webp',
    repositoryPath: 'assets/images/content/cards/the-key.webp',
  },
  {
    id: 'cards-the-knight',
    role: 'illustration',
    logicalSource: '/assets/cards/the-knight.webp',
    repositoryPath: 'assets/images/content/cards/the-knight.webp',
  },
  {
    id: 'cards-the-labyrinth',
    role: 'illustration',
    logicalSource: '/assets/cards/the-labyrinth.webp',
    repositoryPath: 'assets/images/content/cards/the-labyrinth.webp',
  },
  {
    id: 'cards-the-library',
    role: 'illustration',
    logicalSource: '/assets/cards/the-library.webp',
    repositoryPath: 'assets/images/content/cards/the-library.webp',
  },
  {
    id: 'cards-the-mask',
    role: 'illustration',
    logicalSource: '/assets/cards/the-mask.webp',
    repositoryPath: 'assets/images/content/cards/the-mask.webp',
  },
  {
    id: 'cards-the-mirror',
    role: 'illustration',
    logicalSource: '/assets/cards/the-mirror.webp',
    repositoryPath: 'assets/images/content/cards/the-mirror.webp',
  },
  {
    id: 'cards-the-misfortune',
    role: 'illustration',
    logicalSource: '/assets/cards/the-misfortune.webp',
    repositoryPath: 'assets/images/content/cards/the-misfortune.webp',
  },
  {
    id: 'cards-the-moon',
    role: 'illustration',
    logicalSource: '/assets/cards/the-moon.webp',
    repositoryPath: 'assets/images/content/cards/the-moon.webp',
  },
  {
    id: 'cards-the-omen',
    role: 'illustration',
    logicalSource: '/assets/cards/the-omen.webp',
    repositoryPath: 'assets/images/content/cards/the-omen.webp',
  },
  {
    id: 'cards-the-pain',
    role: 'illustration',
    logicalSource: '/assets/cards/the-pain.webp',
    repositoryPath: 'assets/images/content/cards/the-pain.webp',
  },
  {
    id: 'cards-the-phoenix',
    role: 'illustration',
    logicalSource: '/assets/cards/the-phoenix.webp',
    repositoryPath: 'assets/images/content/cards/the-phoenix.webp',
  },
  {
    id: 'cards-the-rogue',
    role: 'illustration',
    logicalSource: '/assets/cards/the-rogue.webp',
    repositoryPath: 'assets/images/content/cards/the-rogue.webp',
  },
  {
    id: 'cards-the-ruin',
    role: 'illustration',
    logicalSource: '/assets/cards/the-ruin.webp',
    repositoryPath: 'assets/images/content/cards/the-ruin.webp',
  },
  {
    id: 'cards-the-sage',
    role: 'illustration',
    logicalSource: '/assets/cards/the-sage.webp',
    repositoryPath: 'assets/images/content/cards/the-sage.webp',
  },
  {
    id: 'cards-the-seal',
    role: 'illustration',
    logicalSource: '/assets/cards/the-seal.webp',
    repositoryPath: 'assets/images/content/cards/the-seal.webp',
  },
  {
    id: 'cards-the-shackles',
    role: 'illustration',
    logicalSource: '/assets/cards/the-shackles.webp',
    repositoryPath: 'assets/images/content/cards/the-shackles.webp',
  },
  {
    id: 'cards-the-shadow',
    role: 'illustration',
    logicalSource: '/assets/cards/the-shadow.webp',
    repositoryPath: 'assets/images/content/cards/the-shadow.webp',
  },
  {
    id: 'cards-the-skull',
    role: 'illustration',
    logicalSource: '/assets/cards/the-skull.webp',
    repositoryPath: 'assets/images/content/cards/the-skull.webp',
  },
  {
    id: 'cards-the-star',
    role: 'illustration',
    logicalSource: '/assets/cards/the-star.webp',
    repositoryPath: 'assets/images/content/cards/the-star.webp',
  },
  {
    id: 'cards-the-storm',
    role: 'illustration',
    logicalSource: '/assets/cards/the-storm.webp',
    repositoryPath: 'assets/images/content/cards/the-storm.webp',
  },
  {
    id: 'cards-the-sun',
    role: 'illustration',
    logicalSource: '/assets/cards/the-sun.webp',
    repositoryPath: 'assets/images/content/cards/the-sun.webp',
  },
  {
    id: 'cards-the-talons',
    role: 'illustration',
    logicalSource: '/assets/cards/the-talons.webp',
    repositoryPath: 'assets/images/content/cards/the-talons.webp',
  },
  {
    id: 'cards-the-throne',
    role: 'illustration',
    logicalSource: '/assets/cards/the-throne.webp',
    repositoryPath: 'assets/images/content/cards/the-throne.webp',
  },
  {
    id: 'cards-the-treasure',
    role: 'illustration',
    logicalSource: '/assets/cards/the-treasure.webp',
    repositoryPath: 'assets/images/content/cards/the-treasure.webp',
  },
  {
    id: 'cards-the-vessel',
    role: 'illustration',
    logicalSource: '/assets/cards/the-vessel.webp',
    repositoryPath: 'assets/images/content/cards/the-vessel.webp',
  },
  {
    id: 'cards-the-vizier',
    role: 'illustration',
    logicalSource: '/assets/cards/the-vizier.webp',
    repositoryPath: 'assets/images/content/cards/the-vizier.webp',
  },
  {
    id: 'cards-the-void',
    role: 'illustration',
    logicalSource: '/assets/cards/the-void.webp',
    repositoryPath: 'assets/images/content/cards/the-void.webp',
  },
  {
    id: 'cards-the-void-walker',
    role: 'illustration',
    logicalSource: '/assets/cards/the-void-walker.webp',
    repositoryPath: 'assets/images/content/cards/the-void-walker.webp',
  },
  {
    id: 'cards-the-whispers',
    role: 'illustration',
    logicalSource: '/assets/cards/the-whispers.webp',
    repositoryPath: 'assets/images/content/cards/the-whispers.webp',
  },
  {
    id: 'cards-the-wind',
    role: 'illustration',
    logicalSource: '/assets/cards/the-wind.webp',
    repositoryPath: 'assets/images/content/cards/the-wind.webp',
  },
  {
    id: 'cards-the-withering',
    role: 'illustration',
    logicalSource: '/assets/cards/the-withering.webp',
    repositoryPath: 'assets/images/content/cards/the-withering.webp',
  },
]

export const RESPONSIVE_IMAGE_SOURCES = ORIGINAL_IMAGE_SOURCES.filter((source) => !source.archived)

const SOURCE_BY_LOGICAL_PATH = new Map(
  RESPONSIVE_IMAGE_SOURCES.map((source) => [source.logicalSource, source]),
)

export function responsiveImageSourcePath(root: string, logicalSource: string): string | undefined {
  const source = SOURCE_BY_LOGICAL_PATH.get(logicalSource)
  return source ? join(root, source.repositoryPath) : undefined
}
