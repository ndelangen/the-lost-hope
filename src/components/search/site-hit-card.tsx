import type { SiteHit } from '#/lib/search/site-search'
import { siteGroup } from '#/lib/search/site-search'
import { cn } from '#/lib/utils'

import { Highlighted } from './highlighted'
import { siteGroupVisual } from './site-group-visual'
import { SiteHitLink } from './site-hit-link'
import { SiteHitMeta } from './site-hit-meta'
import { SiteHitThumb } from './site-hit-thumb'

/**
 * One search hit as a card: its picture or kind icon, its name and teaser with the matched words
 * in bold, its day, and for the DM whether the party has met it. `featured` is the top hit.
 */
export function SiteHitCard({
  hit,
  featured = false,
  onOpen,
  onKeyDown,
}: {
  hit: SiteHit
  featured?: boolean
  onOpen?: () => void
  onKeyDown?: (event: React.KeyboardEvent<HTMLAnchorElement>) => void
}) {
  return (
    <SiteHitLink
      href={hit.href}
      onOpen={onOpen}
      onKeyDown={onKeyDown}
      data-hit
      className={cn(
        'border-border bg-card hover:bg-muted focus-visible:ring-ring/50 flex h-full min-w-0 gap-3 rounded-lg border p-2.5 outline-none focus-visible:ring-2',
        featured && 'items-center p-3.5',
      )}
    >
      <SiteHitThumb
        group={hit.group}
        picture={hit.picture}
        className={featured ? 'size-16' : 'size-10'}
      />
      <span className="grid min-w-0 flex-1 content-start gap-0.5">
        <span className="flex min-w-0 items-baseline gap-2">
          <span className={cn('truncate font-medium', featured && 'text-lg font-semibold')}>
            <Highlighted text={hit.name} ranges={hit.matched.name} />
          </span>
          {featured ? (
            <span
              className={cn(
                'shrink-0 text-[11px] font-semibold tracking-wide uppercase',
                siteGroupVisual(hit.group).accentClassName,
              )}
            >
              {siteGroup(hit.group).noun}
            </span>
          ) : null}
          <span className="ml-auto">
            <SiteHitMeta when={hit.when} unmet={hit.unmet} />
          </span>
        </span>
        {hit.detail ? (
          <span className="text-muted-foreground line-clamp-2 text-sm">
            <Highlighted text={hit.detail} ranges={hit.matched.detail} />
          </span>
        ) : null}
      </span>
    </SiteHitLink>
  )
}
