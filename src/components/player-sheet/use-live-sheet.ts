/* oxlint-disable no-underscore-dangle -- Convex names every document's own fields `_id` and `_creationTime` */
import { useConvexConnectionState, useMutation, useQuery } from 'convex/react'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { isShip, vehicleOf } from '#/lib/bag-owners'
import type { Coin } from '#/lib/player-sheet'
import { countedAt, UNRECORDED_MAX_HP } from '#/lib/player-sheet-store'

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
  const stored = useQuery(api.sheets.get, { pc })
  const create = useMutation(api.sheets.create)
  const change = useMutation(api.sheets.change).withOptimisticUpdate((local, args) => {
    const current = local.getQuery(api.sheets.get, { pc: args.pc })
    if (!current) return
    const { _id, _creationTime, pc: key, updatedAt: _updatedAt, ...fields } = current
    const now = Date.now()
    try {
      const next = args.changes.reduce((sheet, entry) => applyChange(sheet, entry, now), fields)
      local.setQuery(
        api.sheets.get,
        { pc: args.pc },
        { _id, _creationTime, pc: key, ...next, updatedAt: now },
      )
    } catch {
      // The store will refuse it too, and say why.
    }
  })
  const matchMaxHp = useMutation(api.sheets.matchMaxHp).withOptimisticUpdate((local, args) => {
    const current = local.getQuery(api.sheets.get, { pc: args.pc })
    if (!current) return
    const { hp, maxHp: max } = atMaxHp(current, args.maxHp, args.unrecorded)
    local.setQuery(api.sheets.get, { pc: args.pc }, { ...current, hp, maxHp: max })
  })
  const sendGift = useMutation(api.sheets.give).withOptimisticUpdate((local, args) => {
    const current = local.getQuery(api.sheets.get, { pc: args.from })
    if (!current) return
    try {
      const { rest } = takeOut(current.inventory, args.id, args.count)
      local.setQuery(api.sheets.get, { pc: args.from }, { ...current, inventory: rest })
    } catch {
      // The store will refuse it too, and say why.
    }
  })
  const sendAboard = useMutation(api.holds.stow).withOptimisticUpdate((local, args) => {
    const current = local.getQuery(api.sheets.get, { pc: args.pc })
    if (!current) return
    try {
      const { rest } = takeOut(current.inventory, args.id, args.count)
      local.setQuery(api.sheets.get, { pc: args.pc }, { ...current, inventory: rest })
    } catch {
      // The store will refuse it too, and say why.
    }
  })
  const sendCoins = useMutation(api.sheets.giveCoins).withOptimisticUpdate((local, args) => {
    const current = local.getQuery(api.sheets.get, { pc: args.from })
    if (!current || current.coins[args.coin] < args.amount) return
    const coins = { ...current.coins, [args.coin]: current.coins[args.coin] - args.amount }
    local.setQuery(api.sheets.get, { pc: args.from }, { ...current, coins })
  })
  const withSheets = useQuery(api.sheets.pcs)
  const connection = useConvexConnectionState()
  const [pending, setPending] = useState(0)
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

  useEffect(() => {
    if (pending === 0) {
      setSlow(false)
      return
    }
    const timer = setTimeout(() => setSlow(true), SLOW_MS)
    return () => clearTimeout(timer)
  }, [pending])

  const wait = useCallback(<Result>(write: Promise<Result>) => {
    setPending((count) => count + 1)
    return write.finally(() => setPending((count) => count - 1))
  }, [])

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

  const fields = useMemo((): SheetFields | undefined => {
    if (!stored) return undefined
    const { _id, _creationTime, pc: _pc, updatedAt: _updatedAt, ...rest } = stored
    return countedAt(pc, rest, maxHp)
  }, [stored, pc, maxHp])
  const offline = !connection.isWebSocketConnected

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
    unsaved: offline || slow ? pending : 0,
    /** Connected before and not now: the first connection still being made is not "offline". */
    offline: offline && connection.hasEverConnected,
    /** How many changes the store refused; each one was taken back on screen. */
    refused,
  }
}
