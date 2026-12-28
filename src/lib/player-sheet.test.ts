import { describe, expect, it } from 'vitest'

import {
  addCondition,
  adjustExhaustion,
  addSpellEffect,
  adjustTokens,
  gainInspiration,
  countOf,
  moveItem,
  moveTargets,
  stackId,
  ON_YOU,
  addEffect,
  addItem,
  adjustItem,
  adjustSlot,
  cast,
  canToggle,
  castOptions,
  companionNow,
  changeCoins,
  curePoison,
  deathSave,
  dropToOneInstead,
  endEffect,
  endConcentration,
  dismissCompanion,
  freshState,
  healCompanion,
  hitDiceLeft,
  hitDieHealing,
  hurtCompanion,
  regain,
  spendDmToken,
  spendInspiration,
  useItem,
  heal,
  hpAfterDamage,
  keepConcentration,
  longRest,
  recoverSlots,
  removeItem,
  setTemp,
  shortRest,
  slotRecoveries,
  slotsLeft,
  spendHitDie,
  spendPool,
  spendUse,
  suggestedCast,
  takeDamage,
  toggleAttunement,
  togglePrepared,
  undoDeath,
  usesLeft,
  type PlayRules,
  type PlayState,
} from './player-sheet'

const rules: PlayRules = {
  maxHp: 60,
  slots: [4, 2],
  limited: {
    sense: { key: 'sense', name: 'Divine Sense', max: 2, shortRest: 'one' },
    relentless: { key: 'relentless', name: 'Relentless Endurance', max: 1, shortRest: 'none' },
    'free:smite': { key: 'free:smite', name: 'Free Divine Smite', max: 1, shortRest: 'none' },
  },
  pools: { hands: { key: 'hands', name: 'Lay on Hands', max: 25 } },
  hitDice: [
    { count: 5, die: 10 },
    { count: 2, die: 8 },
  ],
  conModifier: 2,
  companion: { spell: 'steed', name: 'Your steed' },
  preparing: [{ limit: 2, spells: ['bless', 'faith', 'aid', 'detect'], swapsOne: true }],
  spells: {
    smite: {
      key: 'smite',
      name: 'Divine Smite',
      level: 1,
      concentration: false,
      freeCast: 'free:smite',
    },
    bless: { key: 'bless', name: 'Bless', level: 1, concentration: true },
    faith: { key: 'faith', name: 'Shield of Faith', level: 1, concentration: true },
    aid: { key: 'aid', name: 'Aid', level: 2, concentration: false },
    detect: { key: 'detect', name: 'Detect Magic', level: 1, concentration: true, ritual: true },
    steed: { key: 'steed', name: 'Find Steed', level: 2, concentration: false },
  },
}

const fresh = (changes: Partial<PlayState> = {}): PlayState => ({
  ...freshState(rules),
  ...changes,
})
const blessed = () => cast(fresh(), rules, 'bless', 'slot', 1).state

describe('damage', () => {
  it('eats temp HP first and says how much they took', () => {
    const { state, said } = takeDamage(fresh({ temp: 5 }), rules, 12)
    expect(state).toMatchObject({ hp: 53, temp: 0 })
    expect(said).toBe('You took 12 damage. Temp HP took 5 of it.')
    expect(hpAfterDamage(fresh({ temp: 5 }), 12)).toBe(53)
  })

  it('asks for a Constitution save while concentrating: half the damage, at least 10', () => {
    expect(takeDamage(blessed(), rules, 8).state.concentrationChecks).toEqual([
      { damage: 8, dc: 10 },
    ])
    expect(takeDamage(blessed(), rules, 30).state.concentrationChecks).toEqual([
      { damage: 30, dc: 15 },
    ])
    expect(takeDamage(fresh(), rules, 8).state.concentrationChecks).toBeUndefined()
  })

  it('starts death saves at 0 HP and ends concentration', () => {
    const { state, said } = takeDamage(blessed(), rules, 99)
    expect(state).toMatchObject({ hp: 0, dying: { successes: 0, failures: 0 }, dead: false })
    expect(state.concentration).toBeUndefined()
    expect(state.lostConcentration).toEqual({ spell: 'bless', level: 1 })
    expect(said).toBe('You took 99 damage. You’re at 0 HP. Your concentration on Bless ended.')
  })

  it('is a failed death save at 0 HP, unless temp HP take all of it', () => {
    const down = takeDamage(fresh(), rules, 60).state
    expect(takeDamage(down, rules, 3).state.dying).toEqual({ successes: 0, failures: 1 })
    expect(takeDamage({ ...down, temp: 5 }, rules, 3).state.dying).toEqual({
      successes: 0,
      failures: 0,
    })
  })

  it('restarts death saves with one failure when stable, and kills on the third failure', () => {
    const stable = fresh({ hp: 0, stable: true })
    expect(takeDamage(stable, rules, 1).state).toMatchObject({
      stable: false,
      dying: { successes: 0, failures: 1 },
    })
    const nearly = fresh({ hp: 0, dying: { successes: 1, failures: 2 } })
    expect(takeDamage(nearly, rules, 1).state.dead).toBe(true)
  })

  it('does nothing to the dead', () => {
    const dead = fresh({ hp: 0, dead: true })
    expect(takeDamage(dead, rules, 5).state).toBe(dead)
    expect(heal(dead, rules, 5).state).toBe(dead)
  })
})

describe('healing and temp HP', () => {
  it('stops at the maximum and says what was really healed', () => {
    const { state, said } = heal(fresh({ hp: 55 }), rules, 20)
    expect(state.hp).toBe(60)
    expect(said).toBe('You healed 5.')
  })

  it('gets a dying character back up and clears the death saves', () => {
    const down = takeDamage(fresh(), rules, 60).state
    const { state, said } = heal(deathSave(down, 'failure').state, rules, 4)
    expect(state).toMatchObject({ hp: 4, stable: false })
    expect(state.dying).toBeUndefined()
    expect(said).toBe('You healed 4. You’re back up.')
  })

  it('replaces temp HP instead of stacking them', () => {
    expect(setTemp(fresh({ temp: 8 }), 5).state.temp).toBe(5)
  })
})

describe('death saves', () => {
  const down = () => takeDamage(fresh(), rules, 60).state

  it('makes you stable after three successes', () => {
    let state = down()
    for (let roll = 0; roll < 3; roll++) state = deathSave(state, 'success').state
    expect(state).toMatchObject({ hp: 0, stable: true, dead: false })
    expect(state.dying).toBeUndefined()
  })

  it('counts a 1 as two failures and kills on three', () => {
    const one = deathSave(down(), 'one').state
    expect(one.dying).toEqual({ successes: 0, failures: 2 })
    expect(deathSave(one, 'failure').state.dead).toBe(true)
  })

  it('counts a secret roll the same without saying how it went', () => {
    for (const roll of ['success', 'failure', 'one'] as const) {
      const secret = deathSave(down(), roll, true)
      expect(secret.state).toEqual(deathSave(down(), roll).state)
      expect(secret.said).toBe('Death save noted.')
    }
  })

  it('gets you up with 1 HP on a 20', () => {
    const { state } = deathSave(down(), 'twenty')
    expect(state.hp).toBe(1)
    expect(state.dying).toBeUndefined()
  })

  it('takes a mis-tapped death back to two failures', () => {
    const dead = deathSave(deathSave(down(), 'one').state, 'one').state
    expect(dead.dead).toBe(true)
    expect(undoDeath(dead).state).toMatchObject({
      dead: false,
      dying: { successes: 0, failures: 2 },
    })
  })

  it('lets Relentless Endurance keep you at 1 HP and gives the concentration back', () => {
    const { state, said } = dropToOneInstead(
      takeDamage(blessed(), rules, 99).state,
      rules,
      'relentless',
    )
    expect(state).toMatchObject({ hp: 1, concentration: { spell: 'bless', level: 1 } })
    expect(state.dying).toBeUndefined()
    expect(usesLeft(state, rules, 'relentless')).toBe(0)
    expect(said).toContain('you’re still concentrating on Bless')
    const again = takeDamage(state, rules, 5).state
    expect(dropToOneInstead(again, rules, 'relentless').state).toBe(again)
  })
})

describe('casting', () => {
  it('offers the free cast first and suggests it while it lasts', () => {
    const options = castOptions(fresh(), rules, 'smite')
    expect(options.map(({ kind, level, left }) => [kind, level, left])).toEqual([
      ['free', 1, 1],
      ['slot', 1, 4],
      ['slot', 2, 2],
    ])
    expect(suggestedCast(options)?.kind).toBe('free')
    const used = cast(fresh(), rules, 'smite', 'free', 1)
    expect(used.said).toBe('You cast Divine Smite for free. That free cast is spent.')
    expect(slotsLeft(used.state, rules, 1)).toBe(4)
    expect(suggestedCast(castOptions(used.state, rules, 'smite'))).toMatchObject({
      kind: 'slot',
      level: 1,
    })
  })

  it('suggests the lowest slot left, and only offers slots the spell fits', () => {
    const spent = fresh({ spentSlots: { 1: 4 } })
    expect(suggestedCast(castOptions(spent, rules, 'bless'))).toMatchObject({ level: 2 })
    expect(castOptions(fresh(), rules, 'aid').map(({ level }) => level)).toEqual([2])
    expect(
      suggestedCast(castOptions(fresh({ spentSlots: { 2: 2 } }), rules, 'aid')),
    ).toBeUndefined()
  })

  it('spends the slot and starts concentration, naming the spell', () => {
    const { state, said } = cast(fresh(), rules, 'bless', 'slot', 2)
    expect(slotsLeft(state, rules, 2)).toBe(1)
    expect(state.concentration).toEqual({ spell: 'bless', level: 2 })
    expect(said).toBe(
      'You cast Bless with a level 2 slot: 1 of 2 left. You’re concentrating on Bless.',
    )
  })

  it('says what is left of the slot level it spent, and when that was the last', () => {
    const one = fresh({ spentSlots: { 2: 1 } })
    expect(cast(one, rules, 'aid', 'slot', 2).said).toBe(
      'You cast Aid with your last level 2 slot.',
    )
  })

  it('ends the first concentration when a second concentration spell is cast', () => {
    const { state, said } = cast(blessed(), rules, 'faith', 'slot', 1)
    expect(state.concentration?.spell).toBe('faith')
    expect(said).toContain('Your concentration on Bless ended')
  })

  it('refuses a slot that is used up', () => {
    const spent = fresh({ spentSlots: { 1: 4 } })
    expect(cast(spent, rules, 'bless', 'slot', 1).state).toBe(spent)
  })

  it('ends concentration by choice or by a failed save', () => {
    expect(endConcentration(blessed(), rules, false).said).toBe(
      'You stopped concentrating on Bless.',
    )
    const lost = endConcentration(takeDamage(blessed(), rules, 5).state, rules, true)
    expect(lost.state.concentration).toBeUndefined()
    expect(lost.state.concentrationChecks).toBeUndefined()
  })

  it('fixes a slot count by hand within its limits', () => {
    expect(slotsLeft(adjustSlot(fresh(), rules, 1, 1), rules, 1)).toBe(3)
    expect(slotsLeft(adjustSlot(fresh(), rules, 1, -1), rules, 1)).toBe(4)
  })
})

describe('abilities, pools and effects', () => {
  it('spends a use and leaves a lingering ability on you', () => {
    const { state } = spendUse(fresh(), rules, 'sense', undefined, {
      id: 'sensing',
      duration: '10 minutes',
      about: { kind: 'ability', key: 'sense' },
    })
    expect(usesLeft(state, rules, 'sense')).toBe(1)
    expect(state.effects).toMatchObject([{ name: 'Divine Sense', by: 'you' }])
  })

  it('heals yourself from a pool, never past what is left', () => {
    const { state, said } = spendPool(
      fresh({ hp: 10, spentPools: { hands: 22 } }),
      rules,
      'hands',
      5,
      'self',
    )
    expect(state).toMatchObject({ hp: 13, spentPools: { hands: 25 } })
    expect(said).toBe('Lay on Hands: you healed yourself 3.')
  })

  it('ends your own Poisoned for 5 points', () => {
    const poisoned = addCondition(fresh(), rules, 'p1', 'poisoned', 'Poisoned').state
    const { state, said } = curePoison(poisoned, rules, 'hands')
    expect(state.effects).toEqual([])
    expect(state.spentPools.hands).toBe(5)
    expect(said).toContain('You’re no longer Poisoned.')
  })

  it('ends one effect by its id and leaves the others', () => {
    const both = addEffect(addCondition(fresh(), rules, 'p1', 'prone', 'Prone').state, {
      id: 'b1',
      name: 'Bless',
      duration: '1 minute',
      by: 'dm',
      about: { kind: 'spell', key: 'bless' },
    })
    const { state, said } = endEffect(both, 'b1')
    expect(state.effects.map((effect) => effect.name)).toEqual(['Prone'])
    expect(said).toBe('Bless ended.')
    expect(endEffect(state, 'b1').state).toBe(state)
  })
})

describe('prepared spells', () => {
  it('ticks up to the limit and no further', () => {
    const two = togglePrepared(togglePrepared(fresh(), rules, 'bless'), rules, 'aid')
    expect(togglePrepared(two, rules, 'faith')).toBe(two)
    expect(togglePrepared(two, rules, 'bless').prepared).toEqual(['aid'])
  })
})

describe('bag', () => {
  it('won’t spend more coins than you have', () => {
    const state = fresh({ coins: { pp: 0, gp: 40, sp: 0, cp: 0 } })
    const refused = changeCoins(state, 'gp', -50)
    expect(refused.state).toBe(state)
    expect(refused.said).toBe('You only have 40 gold.')
    expect(changeCoins(state, 'gp', -15).state.coins.gp).toBe(25)
  })

  const here = { id: ON_YOU, name: 'you' }
  const plain = (newId = 'x') => ({ newId })
  const where = (container: string) => (container === ON_YOU ? 'on you' : `in ${container}`)

  it('stacks an item you already have in a container and puts a new one on top', () => {
    const one = addItem(fresh(), 'equipment:torch', 'Torch', here, plain(), where).state
    const two = addItem(one, 'equipment:torch', 'Torch', here, plain(), where).state
    const torches = stackId('equipment:torch', ON_YOU)
    expect(two.bag).toEqual([{ id: torches, item: 'equipment:torch', in: ON_YOU, count: 2 }])
    expect(addItem(two, 'equipment:rope', 'Rope', here, plain(), where).state.bag[0]?.item).toBe(
      'equipment:rope',
    )
    expect(adjustItem(two, torches, -5).bag[0]?.count).toBe(1)
    expect(removeItem(two, torches, 'Torch').state.bag).toEqual([])
  })

  it('holds a unique item once, wherever it is', () => {
    const packed = addItem(
      fresh(),
      'pack',
      'Backpack',
      here,
      { container: true, newId: 'p1' },
      where,
    )
    const into = { id: 'p1', name: 'Backpack' }
    const one = addItem(
      packed.state,
      'item:steve',
      'Steve',
      into,
      { unique: true, newId: 'x' },
      where,
    )
    expect(one.said).toBe('Added Steve to Backpack.')
    const again = addItem(
      one.state,
      'item:steve',
      'Steve',
      here,
      { unique: true, newId: 'x' },
      where,
    )
    expect(again.state).toBe(one.state)
    expect(again.said).toBe('You already have Steve, in p1.')
  })

  it('makes each container its own entry, nests them, and moves things with their attunement', () => {
    const container = (newId: string) => ({ container: true, newId })
    let state = addItem(fresh(), 'pack', 'Backpack', here, container('p1'), where).state
    state = addItem(state, 'pack', 'Backpack', here, container('p2'), where).state
    state = addItem(state, 'holding', 'Bag of Holding', here, container('h1'), where).state
    expect(state.bag.map((entry) => entry.id)).toEqual(['h1', 'p2', 'p1'])
    const pack = { id: 'p1', name: 'Backpack' }
    state = addItem(state, 'torch', 'Torch', here, plain(), where).state
    state = addItem(state, 'torch', 'Torch', pack, plain(), where).state
    state = addItem(state, 'torch', 'Torch', pack, plain(), where).state
    expect(countOf(state, 'torch')).toBe(3)
    state = addItem(state, 'ring', 'Ring', here, plain(), where).state
    state = toggleAttunement(state, stackId('ring', ON_YOU), 'Ring').state
    const moved = moveItem(state, stackId('ring', ON_YOU), pack, 'Ring', false)
    expect(moved.said).toBe('Moved Ring to Backpack.')
    expect(moved.state.bag[0]).toEqual({
      id: stackId('ring', 'p1'),
      item: 'ring',
      in: 'p1',
      count: 1,
      attuned: true,
    })
    const joined = moveItem(moved.state, stackId('torch', ON_YOU), pack, 'Torch', false).state
    expect(joined.bag.filter((entry) => entry.item === 'torch')).toEqual([
      { id: stackId('torch', 'p1'), item: 'torch', in: 'p1', count: 3 },
    ])
    // The backpack goes into the Bag of Holding, with what is in it; the bag can't go in the pack.
    const holding = { id: 'h1', name: 'Bag of Holding' }
    const nested = moveItem(joined, 'p1', holding, 'Backpack', true).state
    expect(nested.bag.find((entry) => entry.id === 'p1')?.in).toBe('h1')
    expect(countOf(nested, 'torch')).toBe(3)
    expect(moveTargets(nested, 'h1', ['p1', 'p2', 'h1'])).toEqual(['p2'])
    expect(moveItem(nested, 'h1', pack, 'Bag of Holding', true).state).toBe(nested)
    expect(removeItem(nested, 'p1', 'Backpack').said).toBe('Empty Backpack first.')
    expect(removeItem(nested, 'p2', 'Backpack').state.bag.some((entry) => entry.id === 'p2')).toBe(
      false,
    )
  })

  it('attunes to three items at most', () => {
    const bag = ['a', 'b', 'c', 'd'].map((item) => ({ id: item, item, in: ON_YOU, count: 1 }))
    let state = fresh({ bag })
    for (const item of ['a', 'b', 'c']) state = toggleAttunement(state, item, item).state
    expect(toggleAttunement(state, 'd', 'd').state).toBe(state)
    const ended = toggleAttunement(state, 'a', 'a')
    expect(ended.said).toBe('You ended your attunement to a.')
    expect(toggleAttunement(ended.state, 'd', 'd').state.bag[3]).toEqual({
      id: 'd',
      item: 'd',
      in: ON_YOU,
      count: 1,
      attuned: true,
    })
  })
})

describe('rests', () => {
  it('spends a hit die of one size and adds Constitution to what the die showed', () => {
    const { state, said } = spendHitDie(fresh({ hp: 40 }), rules, 10, 7)
    expect(state).toMatchObject({ hp: 49, spentHitDice: { 10: 1 } })
    expect(said).toBe('You spent a d10 and healed 9.')
    expect(hitDiceLeft(state, rules, 10)).toBe(4)
    expect(hitDiceLeft(state, rules, 8)).toBe(2)
    expect(hitDieHealing({ ...rules, conModifier: -3 }, 1)).toBe(1)
  })

  it('refuses a roll the die can’t show, and a die size that is spent', () => {
    expect(spendHitDie(fresh({ hp: 40 }), rules, 8, 9).state.hp).toBe(40)
    const spent = fresh({ hp: 40, spentHitDice: { 8: 2 } })
    expect(spendHitDie(spent, rules, 8, 4).state).toBe(spent)
  })

  it('gives one use back on a short rest where the feature says so', () => {
    const spent = fresh({ spentUses: { sense: 2, relentless: 1 }, spentSlots: { 1: 2 } })
    const { state, said } = shortRest(spent, rules)
    expect(state.spentUses).toEqual({ sense: 1, relentless: 1 })
    expect(state.spentSlots).toEqual({ 1: 2 })
    expect(said).toBe('Short rest done. 1 use of Divine Sense is back.')
  })

  it('restores everything on a long rest, keeps conditions, and moves on to preparing spells', () => {
    const worn = addCondition(
      {
        ...takeDamage(blessed(), rules, 20).state,
        temp: 4,
        spentUses: { sense: 2 },
        spentPools: { hands: 10 },
        spentHitDice: { 10: 3 },
        exhaustion: 2,
      },
      rules,
      'p1',
      'poisoned',
      'Poisoned',
    ).state
    const { state, said } = longRest(worn, rules)
    expect(said).toContain('Exhaustion is down to 1.')
    expect(state).toMatchObject({
      exhaustion: 1,
      hp: 60,
      temp: 0,
      spentSlots: {},
      spentUses: {},
      spentPools: {},
      spentHitDice: {},
    })
    expect(state.concentration).toBeUndefined()
    expect(state.concentrationChecks).toBeUndefined()
    expect(state.effects).toHaveLength(1)
  })
})

describe('rituals and the companion', () => {
  it('offers a ritual beside the slots, never suggests it, and spends nothing for it', () => {
    const options = castOptions(fresh(), rules, 'detect')
    expect(options.map((option) => option.kind)).toEqual(['ritual', 'slot', 'slot'])
    expect(suggestedCast(options)).toMatchObject({ kind: 'slot', level: 1 })
    const { state, said } = cast(fresh(), rules, 'detect', 'ritual', 1)
    expect(state.spentSlots).toEqual({})
    expect(state.concentration).toEqual({ spell: 'detect', level: 1 })
    expect(said).toContain('as a ritual')
  })

  it('summons the companion with the slot the spell was cast with', () => {
    const { state, said } = cast(fresh(), rules, 'steed', 'slot', 2)
    expect(state.companion).toEqual({ level: 2, damage: 0, spent: {} })
    expect(said).toBe(
      'You cast Find Steed with a level 2 slot: 1 of 2 left. Your steed is at your side.',
    )
  })

  it('tracks the companion’s own damage until it drops and disappears', () => {
    const summoned = cast(fresh(), rules, 'steed', 'slot', 2).state
    const hurt = hurtCompanion(summoned, rules, 10, 25).state
    expect(hurt.companion?.damage).toBe(10)
    expect(healCompanion(hurt, rules, 30).state.companion?.damage).toBe(0)
    const gone = hurtCompanion(hurt, rules, 15, 25)
    expect(gone.state.companion).toBeUndefined()
    expect(gone.said).toContain('disappeared')
    expect(dismissCompanion(summoned, rules).state.companion).toBeUndefined()
  })
})

describe('counts, inspiration and exhaustion', () => {
  it('gives one slot or use back out loud, and nothing when none is spent', () => {
    const spent = fresh({ spentSlots: { 1: 2 }, spentUses: { sense: 1 } })
    expect(regain(spent, rules, { slot: 1 })).toMatchObject({
      state: { spentSlots: { 1: 1 } },
      said: 'One level 1 slot is back.',
    })
    expect(regain(spent, rules, { use: 'sense' }).said).toBe('One use of Divine Sense is back.')
    expect(regain(spent, rules, { slot: 2 }).state).toBe(spent)
  })

  it('notes Heroic Inspiration when the DM awards it, and spends it', () => {
    expect(gainInspiration(fresh())).toMatchObject({
      state: { inspiration: true },
      said: 'You have Heroic Inspiration.',
    })
    const spent = spendInspiration(fresh({ inspiration: true }))
    expect(spent.state.inspiration).toBe(false)
    expect(spent.said).toBe('You used your Heroic Inspiration.')
    expect(spendInspiration(fresh()).state.inspiration).toBe(false)
  })

  it('counts tokens one at a time, never below 0', () => {
    expect(adjustTokens(fresh(), 'dmTokens', 1)).toMatchObject({
      state: { dmTokens: 1 },
      said: 'You have 1 DM token.',
    })
    expect(adjustTokens(fresh({ curseTokens: 1 }), 'curseTokens', -1).state.curseTokens).toBe(0)
    const none = fresh()
    expect(adjustTokens(none, 'curseTokens', -1).state).toBe(none)
  })

  it('spends a DM token for Advantage, and has none to spend at 0', () => {
    const spent = spendDmToken(fresh({ dmTokens: 2 }))
    expect(spent.state.dmTokens).toBe(1)
    expect(spent.said).toBe('You spent a DM token: roll with Advantage. 1 left.')
    expect(spendDmToken(fresh()).state.dmTokens).toBe(0)
    expect(spendDmToken(fresh({ curseTokens: 2 })).state.curseTokens).toBe(2)
  })

  it('uses an item up, healing what was rolled for it', () => {
    const bag = [
      { id: 'pack/potion', item: 'potion', in: 'pack', count: 1 },
      { id: 'on-you/potion', item: 'potion', in: ON_YOU, count: 1 },
    ]
    const drunk = useItem(fresh({ hp: 30, bag }), rules, 'potion', 'Potion', 12)
    // One on you goes first.
    expect(drunk.state).toMatchObject({ hp: 42, bag: [{ item: 'potion', in: 'pack', count: 1 }] })
    expect(useItem(drunk.state, rules, 'potion', 'Potion').state.bag).toEqual([])
  })
})

describe('Pact Magic', () => {
  const warlock: PlayRules = {
    ...rules,
    slots: [],
    pact: { level: 3, count: 2 },
    spells: {
      hex: { key: 'hex', name: 'Hex', level: 1, concentration: true },
      blast: { key: 'blast', name: 'Eldritch Blast', level: 0, concentration: false },
    },
  }

  it('casts with a pact slot at the pact’s level, and a cantrip without one', () => {
    expect(castOptions(freshState(warlock), warlock, 'hex')).toEqual([
      { kind: 'pact', level: 3, left: 2, max: 2 },
    ])
    expect(castOptions(freshState(warlock), warlock, 'blast')).toEqual([
      { kind: 'free', level: 0, left: 1, max: 1 },
    ])
    const { state, said } = cast(freshState(warlock), warlock, 'hex', 'pact', 3)
    expect(state).toMatchObject({ spentPact: 1, concentration: { spell: 'hex', level: 3 } })
    expect(said).toContain('with a level 3 Pact Magic slot: 1 of 2 left.')
  })

  it('gets its slots back on a short rest, and one back by hand', () => {
    const spent = { ...freshState(warlock), spentPact: 2 }
    expect(castOptions(spent, warlock, 'hex')[0]).toMatchObject({ left: 0 })
    expect(regain(spent, warlock, { pact: true }).state.spentPact).toBe(1)
    const rested = shortRest(spent, warlock)
    expect(rested.state.spentPact).toBe(0)
    expect(rested.said).toContain('Your Pact Magic slots are back.')
    expect(longRest(spent, warlock).state.spentPact).toBe(0)
  })
})

describe('a companion you keep', () => {
  const keeper: PlayRules = { ...rules, companion: { name: 'Wolfie' } }

  it('is at your side without being summoned, and stays down at 0 HP', () => {
    expect(companionNow(freshState(keeper), keeper)).toEqual({ level: 0, damage: 0, spent: {} })
    const hurt = hurtCompanion(freshState(keeper), keeper, 7, 30)
    expect(hurt.state.companion).toMatchObject({ damage: 7 })
    const down = hurtCompanion(hurt.state, keeper, 99, 30)
    expect(down.state.companion).toMatchObject({ damage: 30 })
    expect(down.said).toBe('Wolfie took 99 damage and is at 0 HP.')
    expect(healCompanion(down.state, keeper, 10).state.companion).toMatchObject({ damage: 20 })
  })

  it('is whole again after a long rest', () => {
    const hurt = hurtCompanion(freshState(keeper), keeper, 7, 30).state
    expect(longRest(hurt, keeper).state.companion).toBeUndefined()
  })
})

describe('a spell on yourself', () => {
  const how = { id: 'one', duration: 'Concentration, up to 10 minutes' }
  const shielded = () => cast(fresh(), rules, 'faith', 'slot', 1, how).state
  const onYou = (state: PlayState) => state.effects.map(({ about }) => about.key)

  it('goes on you when you cast it on yourself, once', () => {
    expect(onYou(shielded())).toEqual(['faith'])
    expect(onYou(cast(shielded(), rules, 'faith', 'slot', 1, how).state)).toEqual(['faith'])
    expect(onYou(cast(fresh(), rules, 'faith', 'slot', 1).state)).toEqual([])
  })

  it('ends with your concentration: stopped, replaced or slept off', () => {
    expect(onYou(endConcentration(shielded(), rules, true).state)).toEqual([])
    expect(onYou(cast(shielded(), rules, 'bless', 'slot', 1).state)).toEqual([])
    expect(onYou(longRest(shielded(), rules).state)).toEqual([])
  })

  it('ends when you get back up from 0 HP, unless you never hit 0', () => {
    const down = takeDamage(shielded(), rules, 99).state
    expect(onYou(heal(down, rules, 5).state)).toEqual([])
    expect(onYou(deathSave(down, 'twenty').state)).toEqual([])
    expect(onYou(dropToOneInstead(down, rules, 'relentless').state)).toEqual(['faith'])
    expect(onYou(longRest(deathSave(down, 'success').state, rules).state)).toEqual([])
  })

  it('stays when a friend holds it, whatever you concentrate on', () => {
    const noted = addSpellEffect(blessed(), 'faith', 'Shield of Faith', how).state
    expect(onYou(endConcentration(noted, rules, false).state)).toEqual(['faith'])
  })

  it('stays when a friend holds it, though you held the same spell', () => {
    const friends = { ...how, id: 'friend' }
    const forSomeoneElse = cast(fresh(), rules, 'faith', 'slot', 1).state
    const noted = addSpellEffect(forSomeoneElse, 'faith', 'Shield of Faith', friends).state
    expect(onYou(endConcentration(noted, rules, false).state)).toEqual(['faith'])
    const both = addSpellEffect(shielded(), 'faith', 'Shield of Faith', friends).state
    expect(endConcentration(both, rules, true).state.effects.map(({ id }) => id)).toEqual([
      'friend',
    ])
  })
})

describe('swapping prepared spells', () => {
  const list = rules.preparing[0]!
  const full = fresh({ prepared: ['bless', 'faith'] })

  it('picks freely until the list is full, then only with a swap', () => {
    expect(canToggle(fresh({ prepared: ['bless'] }), list, 'bless')).toBe(true)
    expect(canToggle(full, list, 'bless')).toBe(false)
    expect(canToggle(full, list, 'aid')).toBe(false)
    expect(canToggle(full, { ...list, swapsOne: false }, 'bless')).toBe(true)
  })

  it('swaps one spell and no second', () => {
    const before = full.prepared
    expect(canToggle(full, list, 'bless', before)).toBe(true)
    const out = togglePrepared(full, rules, 'bless')
    expect(canToggle(out, list, 'faith', before)).toBe(false)
    expect(canToggle(out, list, 'bless', before)).toBe(true)
    const swapped = togglePrepared(out, rules, 'aid')
    expect(canToggle(swapped, list, 'aid', before)).toBe(true)
    expect(canToggle(swapped, list, 'faith', before)).toBe(false)
  })

  it('counts each class against its own limit', () => {
    const two = {
      ...rules,
      preparing: [
        { limit: 1, spells: ['bless'], swapsOne: false },
        { limit: 1, spells: ['aid', 'faith'], swapsOne: false },
      ],
    }
    const one = togglePrepared(fresh(), two, 'aid')
    expect(togglePrepared(one, two, 'faith').prepared).toEqual(['aid'])
    expect(togglePrepared(one, two, 'bless').prepared).toEqual(['aid', 'bless'])
  })
})

describe('what ends concentration', () => {
  const brief = {
    ...rules,
    spells: { ...rules.spells, bless: { ...rules.spells.bless!, brief: true as const } },
  }

  it('ends it when a condition leaves you unable to act, not for any other', () => {
    const stunned = addCondition(blessed(), rules, 'c', 'stunned', 'Stunned')
    expect(stunned.state.concentration).toBeUndefined()
    expect(stunned.said).toBe('You’re Stunned. Your concentration on Bless ended.')
    expect(addCondition(blessed(), rules, 'c', 'prone', 'Prone').state.concentration?.spell).toBe(
      'bless',
    )
  })

  it('ends a spell of minutes on a short rest, and leaves one of hours', () => {
    expect(shortRest(blessed(), brief).state.concentration).toBeUndefined()
    expect(shortRest(blessed(), rules).state.concentration?.spell).toBe('bless')
  })

  it('asks for a save per hit, and drops them all when one fails', () => {
    const twice = takeDamage(takeDamage(blessed(), rules, 8).state, rules, 30).state
    expect(twice.concentrationChecks).toEqual([
      { damage: 8, dc: 10 },
      { damage: 30, dc: 15 },
    ])
    expect(keepConcentration(twice).concentrationChecks).toEqual([{ damage: 30, dc: 15 }])
    expect(endConcentration(twice, rules, true).state.concentrationChecks).toBeUndefined()
  })
})

describe('damage that kills', () => {
  it('kills outright when what is left reaches the maximum, temp HP first', () => {
    const hurt = fresh({ hp: 16, temp: 4 })
    expect(takeDamage(hurt, rules, 79).state).toMatchObject({ hp: 0, dead: false })
    expect(takeDamage(hurt, rules, 80).state).toMatchObject({ hp: 0, dead: true })
    const down = takeDamage(fresh(), rules, 60).state
    expect(takeDamage(down, rules, 59).state.dead).toBe(false)
    expect(takeDamage(down, rules, 60).state.dead).toBe(true)
  })

  it('counts a critical hit at 0 HP as two failures', () => {
    const down = takeDamage(fresh(), rules, 60).state
    expect(takeDamage(down, rules, 5, true).state.dying?.failures).toBe(2)
    expect(takeDamage({ ...down, stable: true }, rules, 5, true).state.dying?.failures).toBe(2)
  })
})

describe('features at a rest', () => {
  const wizard = (levels: number) => ({
    ...rules,
    slots: [4, 3, 2],
    limited: {
      ...rules.limited,
      recovery: { key: 'recovery', name: 'Arcane Recovery', max: 1, shortRest: 'none' as const },
    },
    slotRecovery: { key: 'recovery', levels },
  })

  it('offers the ways to fill the recovered levels, once per long rest', () => {
    const spent = fresh({ spentSlots: { 1: 2, 2: 1 } })
    expect(slotRecoveries(spent, wizard(1))).toEqual([{ 1: 1 }])
    expect(slotRecoveries(spent, wizard(2))).toEqual([{ 2: 1 }, { 1: 2 }])
    expect(slotRecoveries(fresh(), wizard(2))).toEqual([])
    const { state, said } = recoverSlots(spent, wizard(2), { 1: 2 })
    expect(state.spentSlots).toEqual({ 1: 0, 2: 1 })
    expect(said).toBe('Arcane Recovery: you got 2 level 1 slots back.')
    expect(slotRecoveries(state, wizard(2))).toEqual([])
    expect(longRest(state, wizard(2)).state.spentUses).toEqual({})
  })

  it('gives Heroic Inspiration on a long rest only to those who have the trait', () => {
    expect(longRest(fresh(), { ...rules, inspiredByRest: true }).state.inspiration).toBe(true)
    expect(longRest(fresh(), rules).state.inspiration).toBe(false)
  })
})

describe('exhaustion by hand', () => {
  it('goes up and down between none and six, and says when it kills', () => {
    const one = adjustExhaustion(fresh(), 1)
    expect(one).toMatchObject({ state: { exhaustion: 1 }, said: 'Your exhaustion is 1.' })
    expect(adjustExhaustion(one.state, -1).said).toBe('Your exhaustion is gone.')
    expect(adjustExhaustion(fresh(), -1).said).toBe('')
    expect(adjustExhaustion(fresh({ exhaustion: 5 }), 1).said).toContain('you die')
    expect(adjustExhaustion(fresh({ exhaustion: 6 }), 1).state.exhaustion).toBe(6)
  })
})
