/* oxlint-disable no-underscore-dangle -- Convex names every document's own fields `_id` and `_creationTime` */
import { useConvexConnectionState } from 'convex/react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import {
  liveStore,
  useStoreMutation,
  useStoreQuery,
} from '#/components/live-store/live-store-provider'
import { isShip, vehicleOf } from '#/lib/bag-owners'
import type { Coin } from '#/lib/player-sheet'
import { countedAt, UNRECORDED_MAX_HP } from '#/lib/player-sheet-store'
import { same } from '#/lib/same'

import { api } from '../../../convex/_generated/api'
import {
  applyChange,
  atMaxHp,
  takeOut,
  type SheetChange,
  type SheetFields,
} from '../../../convex/model'

/** A change that has been waiting this long shows as not saved yet, even while connected. */
const SLOW_MS = 1500

/** How long a sheet asked for ahead of its screen is kept waiting for that screen. */
const WARM_MS = 20_000

/**
 * Ask the live store for a PC's sheet before the screen that shows it is drawn: the connection is
 * made and the answer is there by the time the screen asks. A page that never shows the sheet
 * lets go of it again.
 */
export function warmLiveSheet(pc: string, code: string) {
  const store = liveStore()
  store.prewarmQuery({ query: api.sheets.get, args: { pc, code }, extendSubscriptionFor: WARM_MS })
  store.prewarmQuery({ query: api.sheets.pcs, args: { code }, extendSubscriptionFor: WARM_MS })
}

/**
 * The PCs whose hit points this page has matched to its own maximum. Once is enough: two pages
 * open from different releases would otherwise keep changing it back and forth.
 */
const matched = new Set<string>()

/**
 * One PC's sheet in the live store: what it holds now, and how to change it. The sheet is created
 * rested, at the build's maximum hit points and with the build's prepared spells, the first time
 * anyone opens it. A change shows at
 * once and is sent along; while it has not reached the store it counts as not saved.
 */
export function useLiveSheet(pc: string, maxHp: number, prepared: readonly string[]) {
  const stored = useStoreQuery(api.sheets.get, { pc })
  const create = useStoreMutation(api.sheets.create)
  const change = useStoreMutation(api.sheets.change, (local, args) => {
    const current = local.getQuery(api.sheets.get, { pc: args.pc, code: args.code })
    if (!current) return
    const { _id, _creationTime, pc: key, updatedAt: _updatedAt, ...fields } = current
    const now = Date.now()
    try {
      const next = args.changes.reduce((sheet, entry) => applyChange(sheet, entry, now), fields)
      local.setQuery(
        api.sheets.get,
        { pc: args.pc, code: args.code },
        { _id, _creationTime, pc: key, ...next, updatedAt: now },
      )
    } catch {
      // The store will refuse it too, and say why.
    }
  })
  const matchMaxHp = useStoreMutation(api.sheets.matchMaxHp, (local, args) => {
    const current = local.getQuery(api.sheets.get, { pc: args.pc, code: args.code })
    if (!current) return
    const { hp, maxHp: max } = atMaxHp(current, args.maxHp, args.unrecorded)
    local.setQuery(api.sheets.get, { pc: args.pc, code: args.code }, { ...current, hp, maxHp: max })
  })
  const sendGift = useStoreMutation(api.sheets.give, (local, args) => {
    const current = local.getQuery(api.sheets.get, { pc: args.from, code: args.code })
    if (!current) return
    try {
      const { rest } = takeOut(current.inventory, args.id, args.count)
      local.setQuery(
        api.sheets.get,
        { pc: args.from, code: args.code },
        { ...current, inventory: rest },
      )
    } catch {
      // The store will refuse it too, and say why.
    }
  })
  const sendAboard = useStoreMutation(api.holds.stow, (local, args) => {
    const current = local.getQuery(api.sheets.get, { pc: args.pc, code: args.code })
    if (!current) return
    try {
      const { rest } = takeOut(current.inventory, args.id, args.count)
      local.setQuery(
        api.sheets.get,
        { pc: args.pc, code: args.code },
        { ...current, inventory: rest },
      )
    } catch {
      // The store will refuse it too, and say why.
    }
  })
  const sendCoins = useStoreMutation(api.sheets.giveCoins, (local, args) => {
    const current = local.getQuery(api.sheets.get, { pc: args.from, code: args.code })
    if (!current || current.coins[args.coin] < args.amount) return
    const coins = { ...current.coins, [args.coin]: current.coins[args.coin] - args.amount }
    local.setQuery(api.sheets.get, { pc: args.from, code: args.code }, { ...current, coins })
  })
  const withSheets = useStoreQuery(api.sheets.pcs, {})
  const connection = useConvexConnectionState()
  // How many changes are on their way is counted outside of what is drawn: nearly every one is
  // saved within a moment, and the sheet has nothing to show for it. Only once changes wait
  // (offline, or for longer than SLOW_MS) is their number put on screen.
  const pending = useRef(0)
  const slowTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const showsWaiting = useRef(false)
  const [waiting, setWaiting] = useState(0)
  const [slow, setSlow] = useState(false)
  const [refused, setRefused] = useState(0)

  useEffect(() => {
    if (stored === null)
      void create({
        pc,
        hp: maxHp,
        prepared: prepared.map((key) => ({ ref: 'spell' as const, key })),
      })
  }, [stored, create, pc, maxHp, prepared])

  useEffect(() => {
    if (!stored || stored.maxHp === maxHp || matched.has(pc)) return
    matched.add(pc)
    // Without it the sheet still counts right on screen, so a failure is not the player's to see.
    matchMaxHp({ pc, maxHp, unrecorded: UNRECORDED_MAX_HP[pc] }).catch(() => undefined)
  }, [stored, matchMaxHp, pc, maxHp])

  const offline = !connection.isWebSocketConnected
  useEffect(() => {
    showsWaiting.current = offline || slow
    if (showsWaiting.current) setWaiting(pending.current)
  }, [offline, slow])
  useEffect(() => () => clearTimeout(slowTimer.current), [])

  /** One change more or less is on its way. Whenever the number moves, the wait starts again. */
  const tally = useCallback((by: 1 | -1) => {
    pending.current += by
    clearTimeout(slowTimer.current)
    if (pending.current === 0) {
      setSlow(false)
      setWaiting(0)
      return
    }
    if (showsWaiting.current) setWaiting(pending.current)
    slowTimer.current = setTimeout(() => {
      setSlow(true)
      setWaiting(pending.current)
    }, SLOW_MS)
  }, [])

  const wait = useCallback(
    <Result>(write: Promise<Result>) => {
      tally(1)
      return write.finally(() => tally(-1))
    },
    [tally],
  )

  const track = useCallback(
    (write: Promise<unknown>) => {
      wait(write).catch(() => setRefused((count) => count + 1))
    },
    [wait],
  )

  const apply = useCallback(
    (changes: readonly SheetChange[]) => {
      if (changes.length) track(change({ pc, changes: [...changes] }))
    },
    [change, pc, track],
  )

  const give = useCallback(
    (to: string, id: string, count: number, unique: boolean) =>
      wait<unknown>(
        isShip(to)
          ? sendAboard({ vehicle: vehicleOf(to), pc, id, count, unique })
          : sendGift({ from: pc, to, id, count, unique }),
      ),
    [sendGift, sendAboard, pc, wait],
  )

  const giveCoins = useCallback(
    (to: string, coin: Coin, amount: number) => wait(sendCoins({ from: pc, to, coin, amount })),
    [sendCoins, pc, wait],
  )

  // The store confirms every change by sending the sheet again. When that says what the screen
  // already shows, the sheet keeps the object it has, so nothing is drawn a second time.
  const kept = useRef<SheetFields>(undefined)
  const fields = useMemo((): SheetFields | undefined => {
    if (!stored) return undefined
    const { _id, _creationTime, pc: _pc, updatedAt: _updatedAt, ...rest } = stored
    const next = countedAt(pc, rest, maxHp)
    if (!kept.current || !same(kept.current, next)) kept.current = next
    return kept.current
  }, [stored, pc, maxHp])

  return {
    /** The stored sheet, undefined while it loads or is being created. */
    fields,
    apply,
    /** Counts another write among the ones not saved yet, and says so when it is refused. */
    track,
    /** Counts another write among the ones not saved yet; the caller says when it is refused. */
    wait,
    /** Hand some of an entry to another PC, or put it in a ship's hold; it fails when the store refuses. */
    give,
    /** Hand coins of one kind to another PC; it fails when the store refuses. */
    giveCoins,
    /** The PCs with a live sheet, who can be handed things; undefined while it loads. */
    withSheets,
    /** Changes that have not reached the store: shown once offline or slow, not on every tap. */
    unsaved: offline || slow ? waiting : 0,
    /** Connected before and not now: the first connection still being made is not "offline". */
    offline: offline && connection.hasEverConnected,
    /** How many changes the store refused; each one was taken back on screen. */
    refused,
  }
}
