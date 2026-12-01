import {
  BookOpenText,
  Clapperboard,
  Dna,
  Gem,
  Lightbulb,
  UserRound,
  WandSparkles,
  Waypoints,
} from 'lucide-react'
import type { ComponentType } from 'react'
import { GiSpikedDragonHead } from 'react-icons/gi'

import { ENTITY_KIND_VISUALS } from '#/lib/entity-kind-visuals'
import type { LibraryType } from '#/lib/published-library-routing'
import { siteGroup, type SiteGroupKey } from '#/lib/search/site-search'

type GroupIcon = ComponentType<{ className?: string; 'aria-hidden'?: boolean }>

export type SiteGroupVisual = {
  icon: GroupIcon
  /** The colour of its icon and kind label. */
  accentClassName: string
  /** The tile behind its icon. */
  surfaceClassName: string
}

const LIBRARY_ICONS: Record<LibraryType | 'spells', GroupIcon> = {
  monsters: GiSpikedDragonHead,
  spells: WandSparkles,
  items: Gem,
  species: Dna,
  npcs: UserRound,
  rules: BookOpenText,
  ideas: Lightbulb,
}

const PLAIN = { accentClassName: 'text-muted-foreground', surfaceClassName: 'bg-muted' }

/** The icon and colours of one kind of search hit: a campaign kind's own, or the library's. */
export function siteGroupVisual(key: SiteGroupKey): SiteGroupVisual {
  if (key === 'scene') return { icon: Clapperboard, ...PLAIN }
  if (key === 'arc') return { icon: Waypoints, ...PLAIN }
  if (key.startsWith('library:'))
    return { icon: LIBRARY_ICONS[key.slice('library:'.length) as LibraryType | 'spells'], ...PLAIN }
  const { kind } = siteGroup(key)
  const visual = ENTITY_KIND_VISUALS[kind!]
  return {
    icon: visual.icon,
    accentClassName: visual.accentClassName,
    surfaceClassName: visual.surfaceClassName,
  }
}
