import { EntityKindPill } from '#/components/entity-kind-pill'
import { Pill } from '#/components/ui/pill'
import { siteGroup, type SiteGroupKey } from '#/lib/search/site-search'

/** What kind of thing a search hit is: a campaign kind's coloured pill, or a plain one. */
export function SiteHitPill({ group: key }: { group: SiteGroupKey }) {
  const group = siteGroup(key)
  return group.kind ? (
    <EntityKindPill kind={group.kind} className="shrink-0">
      {group.noun}
    </EntityKindPill>
  ) : (
    <Pill variant="outline" className="shrink-0">
      {group.noun}
    </Pill>
  )
}
