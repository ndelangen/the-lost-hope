import { Avatar } from '#/components/ui/avatar'
import type { SiteGroupKey } from '#/lib/search/site-search'
import { cn } from '#/lib/utils'

import { siteGroupVisual } from './site-group-visual'

/** A search hit's picture, or failing that the icon of its kind. */
export function SiteHitThumb({
  group,
  picture,
  className,
}: {
  group: SiteGroupKey
  picture?: string
  className?: string
}) {
  if (picture)
    return (
      <Avatar src={picture} sizes="48px" maxWidth={128} className={cn('rounded-md', className)} />
    )
  const { icon: Icon, accentClassName, surfaceClassName } = siteGroupVisual(group)
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center rounded-md',
        surfaceClassName,
        accentClassName,
        className,
      )}
    >
      <Icon aria-hidden className="size-[55%]" />
    </span>
  )
}
