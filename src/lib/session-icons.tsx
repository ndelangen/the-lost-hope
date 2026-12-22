import type { IconType } from 'react-icons'
import {
  GiGhostAlly,
  GiBlast,
  GiBoltShield,
  GiShipWheel,
  GiCardRandom,
  GiCastleRuins,
  GiCargoShip,
  GiCrossedSwords,
  GiExitDoor,
  GiGavel,
  GiGalleon,
  GiJourney,
  GiMountainRoad,
  GiOpenGate,
  GiPawPrint,
  GiPartyFlags,
  GiSailboat,
  GiShadowFollower,
  GiSnakeTotem,
  GiSeaSerpent,
  GiFloatingCrystal,
} from 'react-icons/gi'

import { cn } from '#/lib/utils'

const SESSION_ICON_PLACEHOLDER = 'gi/GiJourney'

export const SESSION_ICONS = {
  'gi/GiBlast': GiBlast,
  'gi/GiBoltShield': GiBoltShield,
  'gi/GiGhostAlly': GiGhostAlly,

  'gi/GiShipWheel': GiShipWheel,
  'gi/GiFloatingCrystal': GiFloatingCrystal,
  'gi/GiCardRandom': GiCardRandom,
  'gi/GiOpenGate': GiOpenGate,
  'gi/GiPawPrint': GiPawPrint,
  'gi/GiPartyFlags': GiPartyFlags,
  'gi/GiSailboat': GiSailboat,
  'gi/GiShadowFollower': GiShadowFollower,
  'gi/GiSnakeTotem': GiSnakeTotem,
  'gi/GiSeaSerpent': GiSeaSerpent,
  'gi/GiGavel': GiGavel,
  'gi/GiGalleon': GiGalleon,
  'gi/GiCrossedSwords': GiCrossedSwords,
  'gi/GiCastleRuins': GiCastleRuins,
  'gi/GiMountainRoad': GiMountainRoad,
  'gi/GiExitDoor': GiExitDoor,
  'gi/GiCargoShip': GiCargoShip,
  [SESSION_ICON_PLACEHOLDER]: GiJourney,
} as const satisfies Record<string, IconType>

function resolveSessionIcon(icon?: string): IconType {
  return (
    (icon ? SESSION_ICONS[icon as keyof typeof SESSION_ICONS] : undefined) ??
    SESSION_ICONS[SESSION_ICON_PLACEHOLDER]
  )
}

export function SessionIcon({ icon, className }: { icon?: string; className?: string }) {
  const Icon = resolveSessionIcon(icon)
  return <Icon className={cn('size-3.5 shrink-0', className)} aria-hidden />
}
