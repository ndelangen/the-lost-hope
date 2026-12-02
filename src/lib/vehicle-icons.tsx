import { Ship, ShipCargo } from 'lucide-react'
import type { ComponentType } from 'react'
import {
  GiBeastEye,
  GiBleedingWound,
  GiBull,
  GiBullseye,
  GiCaravel,
  GiCargoShip,
  GiEclipse,
  GiExplodingPlanet,
  GiFallingStar,
  GiGalleon,
  GiGrimReaper,
  GiHeavenGate,
  GiLanternFlame,
  GiLightningStorm,
  GiMusicalScore,
  GiPirateFlag,
  GiPublicSpeaker,
  GiPuppet,
  GiSailboat,
  GiScreaming,
  GiShipBow,
  GiSkullCrossedBones,
  GiSteamBlast,
  GiSubmarine,
  GiTornado,
  GiUprising,
  GiYinYang,
} from 'react-icons/gi'

import { cn } from '#/lib/utils'

type VehicleGlyph = ComponentType<{ className?: string; 'aria-hidden'?: boolean }>

export const VEHICLE_ICONS = {
  'gi/GiShipBow': GiShipBow,
  'gi/GiGalleon': GiGalleon,
  'gi/GiPuppet': GiPuppet,
  'gi/GiSubmarine': GiSubmarine,
  'gi/GiGrimReaper': GiGrimReaper,
  'gi/GiBullseye': GiBullseye,
  'gi/GiEclipse': GiEclipse,
  'gi/GiExplodingPlanet': GiExplodingPlanet,
  'gi/GiUprising': GiUprising,
  'gi/GiFallingStar': GiFallingStar,
  'gi/GiTornado': GiTornado,
  'gi/GiLightningStorm': GiLightningStorm,
  'gi/GiBull': GiBull,
  'gi/GiSteamBlast': GiSteamBlast,
  'gi/GiBleedingWound': GiBleedingWound,
  'gi/GiMusicalScore': GiMusicalScore,
  'gi/GiLanternFlame': GiLanternFlame,
  'gi/GiBeastEye': GiBeastEye,
  'gi/GiSkullCrossedBones': GiSkullCrossedBones,
  'gi/GiYinYang': GiYinYang,
  'gi/GiPublicSpeaker': GiPublicSpeaker,
  'gi/GiHeavenGate': GiHeavenGate,
  'gi/GiScreaming': GiScreaming,
  'gi/GiCargoShip': GiCargoShip,
  'gi/GiCaravel': GiCaravel,
  'gi/GiSailboat': GiSailboat,
  'gi/GiPirateFlag': GiPirateFlag,
  'lucide/Ship': Ship,
  'lucide/ShipCargo': ShipCargo,
} as const satisfies Record<string, VehicleGlyph>

export function resolveVehicleIcon(icon: string): VehicleGlyph {
  return VEHICLE_ICONS[icon as keyof typeof VEHICLE_ICONS] ?? GiGalleon
}

export function VehicleIcon({ icon, className }: { icon: string; className?: string }) {
  const Icon = resolveVehicleIcon(icon)
  return <Icon className={cn('size-3.5 shrink-0', className)} aria-hidden />
}
