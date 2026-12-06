import pcRecords from '#/data/pcs/_index'
import type { PC } from '#/definitions/pc'

import { pcStatLine } from './campaign'
import { playablePc } from './pc-build'

export type PickablePc = {
  key: string
  name: string
  line: string
  avatar?: string
  /** Whether the campaign data holds a build to make a sheet from. */
  playable: boolean
}

/**
 * The characters a player can pick: everyone still at the table (active or occasional), by name.
 * One without a build in the data is listed, but has no sheet to open yet.
 */
export function pickablePcs(all: Readonly<Record<string, PC>>): PickablePc[] {
  return Object.entries(all)
    .filter(([, pc]) => pc.status !== 'retired')
    .map(([key, pc]) => ({
      key,
      name: pc.name,
      line: pcStatLine(pc),
      avatar: pc.avatar,
      playable: Boolean(playablePc(pc)),
    }))
    .toSorted((left, right) => left.name.localeCompare(right.name))
}

/** The campaign's own characters for the picker, read from the data with their builds. */
export const campaignPickablePcs = () => pickablePcs(pcRecords)
