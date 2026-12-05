import { HandHelping, HeartPlus, Sword, type LucideIcon } from 'lucide-react'
import { createContext, useContext } from 'react'

import type { ActionGroup } from '#/lib/play-prototype-actions'
import type { DesignOptions } from '#/lib/play-prototype-options'

import type { Tone } from './tones'

/**
 * The look of the three groups everything you can do belongs to: one icon and one colour each,
 * the same wherever a group shows on the sheet.
 */
export const GROUP_LOOK: Record<
  ActionGroup,
  { Icon: LucideIcon; tone: Tone; edge: string; tint: string }
> = {
  damage: { Icon: Sword, tone: 'hurt', edge: 'border-l-red-500', tint: 'bg-red-500/10' },
  healing: {
    Icon: HeartPlus,
    tone: 'heal',
    edge: 'border-l-emerald-500',
    tint: 'bg-emerald-500/10',
  },
  utility: {
    Icon: HandHelping,
    tone: 'utility',
    edge: 'border-l-blue-500',
    tint: 'bg-blue-500/10',
  },
}

/** The design option: how loudly a row shows its group's colour. */
const GroupColourContext = createContext<DesignOptions['colour']>('edge')

export const GroupColour = GroupColourContext.Provider

export function useGroupColour() {
  return useContext(GroupColourContext)
}
