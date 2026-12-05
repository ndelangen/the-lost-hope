import { HandHelping, HeartPlus, Sword, type LucideIcon } from 'lucide-react'

import type { ActionGroup } from '#/lib/play-prototype-actions'

import type { Tone } from './tones'

/**
 * The look of the three groups everything you can do belongs to: one icon and one colour each,
 * carried by the icon and a row's left edge, the same wherever a group shows on the sheet.
 */
export const GROUP_LOOK: Record<ActionGroup, { Icon: LucideIcon; tone: Tone; edge: string }> = {
  damage: { Icon: Sword, tone: 'hurt', edge: 'border-l-red-500' },
  healing: { Icon: HeartPlus, tone: 'heal', edge: 'border-l-emerald-500' },
  utility: { Icon: HandHelping, tone: 'utility', edge: 'border-l-blue-500' },
}
