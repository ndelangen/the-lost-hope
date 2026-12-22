import { describe, expect, it } from 'vitest'

import { PLAYER_VISIBLE_KEYS, SOURCE_REGISTRIES } from '#/lib/campaign-registries'
import { sceneMentions, scenes } from '#/lib/dm-campaign'

import {
  filterPlayerScreenOptions,
  playerScreenOptions,
  playerScreenOptionsForNow,
  playerScreenOptionsForPage,
  resolvePlayerScreenImage,
} from './player-screen'
import {
  EMPTY_PLAYER_SCREEN,
  PLAYER_SCREEN_HISTORY_LIMIT,
  canStepPlayerScreen,
  clearPlayerScreenHistory,
  eventIllustrationOnPlayerScreen,
  jumpPlayerScreen,
  parsePlayerScreenState,
  playerScreenShowing,
  playerScreenImageId,
  portraitOnPlayerScreen,
  showOnPlayerScreen,
  stepPlayerScreen,
  togglePlayerScreen,
  type PlayerScreenImage,
} from './player-screen-state'

const options = playerScreenOptions()
const npcOptions = options.filter(
  (option) => option.selection.ref.ref === 'npc' && option.selection.image === 'avatar',
)

describe('player screen', () => {
  it('names only records the party has met', () => {
    const met = npcOptions.find((option) => option.met)
    const unmet = npcOptions.find((option) => !option.met)
    expect(met?.playerCaption).toBe(met?.name)
    expect(unmet).toBeDefined()
    expect(unmet?.playerCaption).toBeUndefined()
    expect(PLAYER_VISIBLE_KEYS.npc.has(unmet!.selection.ref.key)).toBe(false)
  })

  it('never names a scene on the player screen', () => {
    const scene = options.find((option) => option.group === 'Scenes')
    expect(scene).toBeDefined()
    expect(scene?.playerCaption).toBeUndefined()
  })

  it('offers only real artwork, never placeholders or missing files', () => {
    const pictures = options.flatMap((option) => (option.src ? [option.src] : []))
    // Jim's letter, the Still Alive song sheet, and the Tempest fleet roster and battle are drawn,
    // not pictures.
    expect(pictures.length).toBe(options.length - 4)
    for (const src of pictures) {
      expect(src).not.toContain('placeholder')
      expect(src).not.toContain('placehold.co')
    }
    expect(
      resolvePlayerScreenImage({ image: 'avatar', ref: { ref: 'npc', key: 'no_such_npc' } }),
    ).toBeUndefined()
  })

  it('offers the Tempest fleet roster and battle without naming them as met', () => {
    const fleets = options.filter((option) => option.group === 'Fleets')
    expect(fleets.map((option) => option.selection)).toEqual([
      { image: 'fleet', ref: { ref: 'organization', key: 'tempest_family' } },
      { image: 'fleet-battle', ref: { ref: 'organization', key: 'tempest_family' } },
    ])
    expect(fleets.every((option) => !option.met && !option.playerCaption)).toBe(true)
  })

  it('offers every portrait that has art', () => {
    const withArt = Object.values(SOURCE_REGISTRIES.npc).filter(
      (npc) => !npc.avatar.includes('placeholder'),
    )
    expect(npcOptions.length).toBeGreaterThan(0)
    expect(npcOptions.length).toBeLessThanOrEqual(withArt.length)
  })

  it('offers a scene with its location and NPCs on the scene page', () => {
    const [key, scene] = Object.entries(scenes).find(
      ([, candidate]) => candidate.npcs.length > 0 && candidate.illustrations.length > 0,
    )!
    const onPage = playerScreenOptionsForPage(options, `/dm/scenes/${scene.slug}`)
    expect(onPage[0]?.selection).toEqual({
      image: 'illustration',
      ref: { ref: 'scene', key },
      index: 0,
    })
    const keys = new Set(onPage.map((option) => option.selection.ref.key))
    const npcsWithArt = scene.npcs.filter((npc) =>
      npcOptions.some((option) => option.selection.ref.key === npc.key),
    )
    expect(npcsWithArt.filter((npc) => !keys.has(npc.key))).toEqual([])
  })

  it('offers the Now screen the fight first, then the rest of its scene', () => {
    const sceneKey = 'boarding_ride_the_lightning'
    const fighter = npcOptions.find((option) =>
      sceneMentions(scenes[sceneKey]!).some((ref) => ref.key === option.selection.ref.key),
    )!
    const sections = playerScreenOptionsForNow(options, {
      sceneKey,
      fighters: [{ ref: 'npc', key: fighter.selection.ref.key }],
    })
    expect(sections.map((section) => section.title)).toEqual(['In the fight', 'In the scene'])
    expect(sections[0]!.options[0]?.id).toBe(fighter.id)
    const ids = sections.flatMap((section) => section.options.map((option) => option.id))
    expect(new Set(ids).size).toBe(ids.length)
    expect(sections[1]!.options.some((option) => option.group === 'Maps')).toBe(true)
    expect(playerScreenOptionsForNow(options, { sceneKey: undefined, fighters: [] })).toEqual([])
  })

  it('offers both cruiser decks once and captions only visited maps', () => {
    const scene = scenes.boarding_ride_the_lightning!
    const onPage = playerScreenOptionsForPage(options, `/dm/scenes/${scene.slug}`)
    const maps = onPage.filter((option) => option.group === 'Maps')

    const keys = maps.map((option) => option.selection.ref.key)
    expect(keys).toEqual(
      expect.arrayContaining(['ride_the_lightning_main_deck', 'ride_the_lightning_gun_deck']),
    )
    expect(new Set(keys).size).toBe(keys.length)
    expect(
      maps.find((option) => option.selection.ref.key === 'ride_the_lightning_main_deck')
        ?.playerCaption,
    ).toBe('Ride the Lightning Main Deck')
    expect(
      maps.find((option) => option.selection.ref.key === 'ride_the_lightning_gun_deck')
        ?.playerCaption,
    ).toBeUndefined()
  })

  it('offers and resolves every scene image independently, including history and grids', () => {
    const key = 'boarding_ride_the_lightning'
    const scene = scenes[key]!
    const onPage = playerScreenOptionsForPage(options, `/dm/scenes/${scene.slug}`).filter(
      (option) => option.selection.ref.ref === 'scene',
    )
    expect(onPage.map((option) => option.src)).toEqual(scene.illustrations)
    expect(new Set(onPage.map((option) => option.id)).size).toBe(3)
    const selections = scene.illustrations.map((_, index): PlayerScreenImage => ({
      image: 'illustration',
      ref: { ref: 'scene', key },
      index,
    }))
    let state = EMPTY_PLAYER_SCREEN
    for (const selection of selections) {
      expect(resolvePlayerScreenImage(selection)?.src).toBe(
        scene.illustrations['index' in selection ? selection.index : -1],
      )
      expect(resolvePlayerScreenImage(selection)?.playerCaption).toBeUndefined()
      state = showOnPlayerScreen(state, selection)
    }
    expect(state.history).toEqual([null, ...selections])
    expect(new Set(selections.map(playerScreenImageId)).size).toBe(3)
    expect(playerScreenShowing(stepPlayerScreen(state, -1))).toEqual(selections[1])
    expect(parsePlayerScreenState(JSON.stringify(state))).toEqual(state)
    expect(
      resolvePlayerScreenImage({ image: 'illustration', ref: { ref: 'scene', key }, index: 99 }),
    ).toBeUndefined()
    expect(
      parsePlayerScreenState(
        JSON.stringify({ ...state, history: [{ ...selections[0], index: -1 }], index: 0 }),
      ),
    ).toEqual(EMPTY_PLAYER_SCREEN)
  })

  it('finds pictures by name', () => {
    const first = npcOptions[0]!
    expect(filterPlayerScreenOptions(options, first.name)).toContainEqual(first)
  })

  it('ignores stored state it cannot read', () => {
    expect(parsePlayerScreenState('not json')).toEqual(EMPTY_PLAYER_SCREEN)
    expect(parsePlayerScreenState('{"showing":{"image":"avatar","url":"/x.png"}}')).toEqual(
      EMPTY_PLAYER_SCREEN,
    )
    expect(parsePlayerScreenState('{"history":[null],"index":3,"captions":true}')).toEqual(
      EMPTY_PLAYER_SCREEN,
    )
  })
})

const borris: PlayerScreenImage = { image: 'avatar', ref: { ref: 'npc', key: 'borris' } }
const map: PlayerScreenImage = { image: 'map', ref: { ref: 'location', key: 'nimbus' } }
const scene: PlayerScreenImage = {
  image: 'illustration',
  ref: { ref: 'scene', key: 'borris_shutters_the_casino' },
  index: 0,
}

describe('player screen event pictures and extra portraits', () => {
  const extras = options.filter(
    (option) =>
      option.group === 'Events' ||
      option.selection.image === 'previous-portrait' ||
      option.selection.image === 'additional-portrait',
  )

  it('names an event or a portrait owner only when the party has met the record', () => {
    expect(extras.some((option) => option.group === 'Events')).toBe(true)
    for (const option of extras) {
      const { ref, key } = option.selection.ref as {
        ref: 'pc' | 'npc' | 'beast' | 'location' | 'event'
        key: string
      }
      expect(option.met).toBe(PLAYER_VISIBLE_KEYS[ref].has(key))
      const registry: Readonly<Record<string, { name: string }>> = SOURCE_REGISTRIES[ref]
      expect(option.playerCaption).toBe(option.met ? registry[key]?.name : undefined)
    }
  })

  it('resolves each of an event’s illustrations by its place in the list', () => {
    const [key, event] = Object.entries(SOURCE_REGISTRIES.event).find(
      ([, candidate]) => candidate.illustrations.length > 1,
    )!
    const selections = event.illustrations.map((_, index) =>
      eventIllustrationOnPlayerScreen({ ref: 'event', key }, index),
    )
    expect(selections.map((selection) => resolvePlayerScreenImage(selection)?.src)).toEqual(
      event.illustrations,
    )
    expect(new Set(selections.map(playerScreenImageId)).size).toBe(selections.length)
    expect(
      playerScreenOptionsForPage(options, `/events/detail/${event.slug}`).map(
        (option) => option.selection,
      ),
    ).toEqual(selections)
    expect(
      resolvePlayerScreenImage(
        eventIllustrationOnPlayerScreen({ ref: 'event', key }, event.illustrations.length),
      ),
    ).toBeUndefined()
  })

  it('puts the exact earlier portrait on screen, apart from the current one', () => {
    const jim = SOURCE_REGISTRIES.pc.jim!
    const previous = jim.previousPortraits!.map((_, index) =>
      portraitOnPlayerScreen({ ref: 'pc', key: 'jim' }, 'previous', index),
    )
    expect(previous.map((selection) => resolvePlayerScreenImage(selection)?.src)).toEqual(
      jim.previousPortraits!.map((portrait) => portrait.url),
    )
    expect(resolvePlayerScreenImage(previous[0]!)).toMatchObject({
      group: 'Characters',
      playerCaption: jim.name,
    })
    const onPage = playerScreenOptionsForPage(options, `/pcs/detail/${jim.slug}`)
    expect(onPage.map((option) => option.selection)).toEqual(
      expect.arrayContaining([{ image: 'avatar', ref: { ref: 'pc', key: 'jim' } }, ...previous]),
    )
    expect(new Set(onPage.map((option) => option.src)).size).toBe(onPage.length)
  })

  it('keeps previous and additional portraits apart', () => {
    const owner = { ref: 'beast', key: 'any' } as const
    expect(playerScreenImageId(portraitOnPlayerScreen(owner, 'previous', 0))).not.toBe(
      playerScreenImageId(portraitOnPlayerScreen(owner, 'additional', 0)),
    )
    expect(
      resolvePlayerScreenImage(portraitOnPlayerScreen({ ref: 'pc', key: 'jim' }, 'additional', 0)),
    ).toBeUndefined()
  })
})

describe('player screen history', () => {
  it('steps back and forward through what was shown', () => {
    const shown = showOnPlayerScreen(showOnPlayerScreen(EMPTY_PLAYER_SCREEN, map), borris)
    expect(playerScreenShowing(shown)).toEqual(borris)
    const back = stepPlayerScreen(shown, -1)
    expect(playerScreenShowing(back)).toEqual(map)
    expect(playerScreenShowing(stepPlayerScreen(back, -1))).toBeNull()
    expect(playerScreenShowing(stepPlayerScreen(back, 1))).toEqual(borris)
    expect(canStepPlayerScreen(shown, 1)).toBe(false)
    expect(stepPlayerScreen(shown, 1)).toBe(shown)
  })

  it('drops the pictures stepped back from when a new one is shown', () => {
    const back = stepPlayerScreen(
      showOnPlayerScreen(showOnPlayerScreen(EMPTY_PLAYER_SCREEN, map), borris),
      -1,
    )
    const next = showOnPlayerScreen(back, scene)
    expect(next.history).toEqual([null, map, scene])
    expect(canStepPlayerScreen(next, 1)).toBe(false)
  })

  it('does not record the picture already on screen twice', () => {
    const shown = showOnPlayerScreen(EMPTY_PLAYER_SCREEN, map)
    expect(showOnPlayerScreen(shown, map)).toBe(shown)
    expect(showOnPlayerScreen(EMPTY_PLAYER_SCREEN, null)).toBe(EMPTY_PLAYER_SCREEN)
  })

  it('puts back what was showing when a show button is pressed again', () => {
    const withBorris = togglePlayerScreen(showOnPlayerScreen(EMPTY_PLAYER_SCREEN, map), borris)
    expect(playerScreenShowing(withBorris)).toEqual(borris)
    expect(playerScreenShowing(togglePlayerScreen(withBorris, borris))).toEqual(map)
    const onlyBorris = togglePlayerScreen({ ...EMPTY_PLAYER_SCREEN, history: [borris] }, borris)
    expect(playerScreenShowing(onlyBorris)).toBeNull()
  })

  it('keeps a bounded history', () => {
    let state = EMPTY_PLAYER_SCREEN
    for (let index = 0; index < PLAYER_SCREEN_HISTORY_LIMIT + 5; index += 1) {
      state = showOnPlayerScreen(state, index % 2 ? map : borris)
    }
    expect(state.history).toHaveLength(PLAYER_SCREEN_HISTORY_LIMIT)
    expect(state.index).toBe(PLAYER_SCREEN_HISTORY_LIMIT - 1)
    expect(parsePlayerScreenState(JSON.stringify(state))).toEqual(state)
  })

  it('jumps to any entry in the history', () => {
    const shown = showOnPlayerScreen(showOnPlayerScreen(EMPTY_PLAYER_SCREEN, map), borris)
    expect(playerScreenShowing(jumpPlayerScreen(shown, 0))).toBeNull()
    expect(jumpPlayerScreen(shown, 9)).toBe(shown)
  })
})

describe('player screen rotation', () => {
  it('reads a stored screen saved before rotation existed as upright', () => {
    expect(parsePlayerScreenState('{"history":[null],"index":0,"captions":true}').rotation).toBe(0)
  })

  it('rejects angles other than a quarter turn', () => {
    expect(
      parsePlayerScreenState('{"history":[null],"index":0,"captions":true,"rotation":45}'),
    ).toEqual(EMPTY_PLAYER_SCREEN)
  })
})

describe('player screen handouts', () => {
  it('offers the handouts first, by key, without naming them on screen', () => {
    const handouts = options.filter((option) => option.group === 'Handouts')
    expect(handouts.map((option) => option.selection.ref.key).toSorted()).toEqual([
      'book_of_gruumsh_page_4',
      'jims_letter',
      'still_alive',
    ])
    expect(options[0]?.group).toBe('Handouts')
    for (const handout of handouts) expect(handout.playerCaption).toBeUndefined()
  })

  it('rejects a handout key that is not registered', () => {
    expect(
      parsePlayerScreenState(
        '{"history":[{"image":"handout","ref":{"ref":"handout","key":"nope"}}],"index":0,"captions":true}',
      ),
    ).toEqual(EMPTY_PLAYER_SCREEN)
  })
})

describe('player screen on a scene page', () => {
  it('offers the scene’s unmet NPCs and the characters it mentions', () => {
    const scene = Object.values(scenes).find(
      (candidate) => candidate.slug === 'the-hand-comes-for-jim',
    )!
    const keys = new Set(
      playerScreenOptionsForPage(options, `/dm/scenes/${scene.slug}`).map(
        (option) => `${option.selection.ref.ref}:${option.selection.ref.key}`,
      ),
    )
    expect(keys.has('npc:silas_wren')).toBe(true)
    expect(keys.has('pc:jim')).toBe(true)
  })
})

describe('clearing the player screen history', () => {
  it('keeps only what is on screen now', () => {
    const a: PlayerScreenImage = { image: 'map', ref: { ref: 'location', key: 'a' } }
    const b: PlayerScreenImage = { image: 'map', ref: { ref: 'location', key: 'b' } }
    const shown = stepPlayerScreen(
      showOnPlayerScreen(showOnPlayerScreen(EMPTY_PLAYER_SCREEN, a), b),
      -1,
    )
    const cleared = clearPlayerScreenHistory(shown)
    expect(cleared.history).toEqual([a])
    expect(cleared.index).toBe(0)
    expect(clearPlayerScreenHistory(EMPTY_PLAYER_SCREEN)).toBe(EMPTY_PLAYER_SCREEN)
  })
})
