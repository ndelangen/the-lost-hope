import { Link } from '@tanstack/react-router'
import { ArrowLeft, Clock3 } from 'lucide-react'
import { useId, type ComponentType, type ReactNode } from 'react'

import { EntityReference } from '#/components/entity-reference'
import { Highlighted } from '#/components/search/highlighted'
import { Avatar } from '#/components/ui/avatar'
import { Card, CardDescription, CardHeader, CardTitle } from '#/components/ui/card'
import { Grid, Inline, Stack, SwitchLayout } from '#/components/ui/layout'
import { ListFind, ListSort, ListStatus, ListToolbar } from '#/components/ui/list-toolbar'
import { COLLECTION_LABELS, collectionTo, entityLink, type EntityKind } from '#/lib/campaign'
import { COLLECTION_ORDERS, type CollectionOrder } from '#/lib/collection-order'
import { ENTITY_KIND_VISUALS } from '#/lib/entity-kind-visuals'
import type { EntityCardItem } from '#/lib/entity-page-data'
import { highlightRanges } from '#/lib/search/engine'
import { cn } from '#/lib/utils'

type CollectionIcon = ComponentType<{ className?: string; 'aria-hidden'?: boolean }>

type EntityDetailVisual = {
  variant: 'avatar' | 'icon'
  content: ReactNode
}

/**
 * A campaign list: its cards, a box that narrows them, and the shared "Sort by" menu. The route
 * owns the list's state (see `useCollectionList`).
 */
export function EntityCollection({
  label,
  items,
  matchedTerms,
  total,
  query,
  onQueryChange,
  order,
  onOrderChange,
  iconForItem,
}: {
  label: string
  items: EntityCardItem[]
  /** Where a search matched each item's name, for highlighting. */
  matchedTerms?: ReadonlyMap<EntityCardItem, readonly string[]>
  /** Entries in the list before any search. */
  total: number
  query: string
  onQueryChange: (query: string) => void
  order: CollectionOrder
  onOrderChange: (order: CollectionOrder) => void
  iconForItem?: (item: EntityCardItem) => CollectionIcon
}) {
  const searching = Boolean(query.trim())
  const descriptionId = useId()
  return (
    <Stack gap="xl">
      <Stack as="header" gap="sm">
        <p className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
          {label}
        </p>
        <h1 className="text-3xl font-bold tracking-tight">{label}</h1>
        <p className="text-muted-foreground">{total} entries in the campaign log.</p>
        <Stack gap="xs" className="pt-3">
          <ListToolbar>
            <ListFind
              label={`Find in ${label}`}
              placeholder={`Find in ${lowerLabel(label)}…`}
              value={query}
              onChange={onQueryChange}
              describedBy={descriptionId}
            />
            <ListSort
              value={order}
              options={COLLECTION_ORDERS}
              onChange={onOrderChange}
              searching={searching}
              describedBy={descriptionId}
            />
          </ListToolbar>
          <ListStatus id={descriptionId}>
            {searching
              ? `${items.length} of ${total}, best match first.`
              : order === 'appearance'
                ? 'In order of first mention in session events; those never mentioned come last.'
                : 'In alphabetical order.'}
          </ListStatus>
        </Stack>
      </Stack>

      {items.length ? (
        <EntityCardGrid
          items={items}
          query={query}
          matchedTerms={matchedTerms}
          iconForItem={iconForItem}
        />
      ) : (
        <p className="text-muted-foreground">Nothing here matches “{query.trim()}”.</p>
      )}
    </Stack>
  )
}

/** A list's name inside a sentence: "Events" reads "events", but "NPCs" stays "NPCs". */
function lowerLabel(label: string) {
  return /^[A-Z][a-z]/.test(label) ? label.charAt(0).toLowerCase() + label.slice(1) : label
}

/** A grid of entity cards that link to their pages, each with its kind's icon or its own. */
function EntityCardGrid({
  items,
  query,
  matchedTerms,
  iconForItem,
}: {
  items: EntityCardItem[]
  query: string
  matchedTerms?: ReadonlyMap<EntityCardItem, readonly string[]>
  iconForItem?: (item: EntityCardItem) => CollectionIcon
}) {
  return (
    <Grid gap="lg" smTemplate={2}>
      {items.map((item) => {
        const visual = ENTITY_KIND_VISUALS[item.kind]
        const Icon = iconForItem?.(item) ?? visual.icon
        return (
          <EntityReference
            key={`${item.kind}-${item.slug}`}
            kind={item.kind}
            slug={item.slug}
            unstyled
            wrapperClassName="block h-full"
            className="group block h-full rounded-xl focus-visible:ring-2 focus-visible:outline-none"
          >
            {() => (
              <Card
                className={cn(
                  'relative h-full overflow-hidden transition-colors',
                  visual.hoverClassName,
                )}
              >
                <Icon
                  className={cn(
                    'pointer-events-none absolute -right-4 -bottom-5 size-24 rotate-[-8deg] opacity-[0.06] transition-all group-hover:scale-110 group-hover:opacity-[0.16]',
                    visual.accentClassName,
                  )}
                  aria-hidden
                />
                <CardHeader className="relative z-10 pb-6">
                  <Inline gap="md" align="start">
                    {item.avatar ? (
                      <Avatar
                        src={item.avatar}
                        sizes="20px"
                        maxWidth={64}
                        className="size-5 translate-y-0.5"
                      />
                    ) : (
                      <Icon
                        className={cn('size-5 shrink-0 translate-y-0.5', visual.accentClassName)}
                      />
                    )}
                    <Stack gap="xs" className="min-w-0">
                      {/* Lighter while searching, so the bold matched words stand out. */}
                      <CardTitle className={cn('text-base', query.trim() && 'font-normal')}>
                        <Highlighted
                          text={item.name}
                          ranges={highlightRanges(item.name, matchedTerms?.get(item) ?? [])}
                        />
                      </CardTitle>
                      {item.meta ? (
                        <Inline as="p" gap="xs" className="text-muted-foreground text-xs">
                          <Clock3 className="size-3.5" />
                          {item.meta}
                        </Inline>
                      ) : null}
                      {item.description ? (
                        <CardDescription className="line-clamp-2">
                          <Highlighted
                            text={item.description}
                            ranges={highlightRanges(
                              item.description,
                              matchedTerms?.get(item) ?? [],
                            )}
                          />
                        </CardDescription>
                      ) : null}
                    </Stack>
                  </Inline>
                </CardHeader>
              </Card>
            )}
          </EntityReference>
        )
      })}
    </Grid>
  )
}

export function EntityDetail({
  kind,
  title,
  typeLabel,
  visual,
  headerContext,
  headerAside,
  headerContent,
  dm,
  correction,
  context,
  back,
  compact = false,
  children,
}: {
  kind: EntityKind
  title: string
  typeLabel?: ReactNode
  visual?: EntityDetailVisual | false
  headerContext?: ReactNode
  headerAside?: ReactNode
  headerContent?: ReactNode
  /** DM-only fields, shown under the header in DM mode. */
  dm?: ReactNode
  correction: ReactNode
  context: ReactNode
  /** Where the back link goes when the kind has no index page of its own, such as a card. */
  back?: { kind: EntityKind; slug: string; name: string }
  /**
   * A two-line header for pages that need the room: the back link and `headerContext` share the
   * first line, the title and `headerContent` the second, without the kind label or a visual.
   */
  compact?: boolean
  children?: ReactNode
}) {
  if (compact)
    return (
      <Stack as="article" gap="xl">
        <Stack as="header" gap="xs">
          <Inline gap="sm" wrap align="center" className="text-sm">
            <EntityBackLink kind={kind} back={back} />
            {headerContext ? (
              <>
                <span className="text-muted-foreground opacity-50" aria-hidden>
                  |
                </span>
                {headerContext}
              </>
            ) : null}
          </Inline>
          <Inline gap="md" wrap align="center">
            <h1 className="text-3xl font-bold tracking-tight text-balance">{title}</h1>
            {headerContent}
          </Inline>
        </Stack>
        {dm}
        {children}
        {context}
        {correction}
      </Stack>
    )
  return (
    <Stack as="article" gap="2xl">
      <EntityBackLink kind={kind} back={back} />
      <EntityDetailHeader
        kind={kind}
        title={title}
        typeLabel={typeLabel}
        visual={visual}
        context={headerContext}
        aside={headerAside}
      >
        {headerContent}
      </EntityDetailHeader>
      {dm}
      {children}
      {context}
      {correction}
    </Stack>
  )
}

const ENTITY_DETAIL_LABELS: Record<EntityKind, string> = {
  beast: 'Beast',
  pc: 'Player character',
  npc: 'NPC',
  location: 'Location',
  event: 'Event',
  session: 'Session',
  quest: 'Quest',
  organization: 'Organization',
  item: 'Item',
  effect: 'Effect',
  card: 'Card',
  game: 'Game',
  vehicle: 'Vehicle',
}

export function EntityDetailHeader({
  kind,
  title,
  typeLabel = ENTITY_DETAIL_LABELS[kind],
  visual,
  context,
  aside,
  children,
}: {
  kind: EntityKind
  title: string
  typeLabel?: ReactNode
  visual?: EntityDetailVisual | false
  context?: ReactNode
  aside?: ReactNode
  children?: ReactNode
}) {
  const kindVisual = ENTITY_KIND_VISUALS[kind]
  const KindIcon = kindVisual.icon
  const hasVisual = visual !== false
  const visualVariant = visual === false ? undefined : (visual?.variant ?? 'icon')
  const typeLabelContent = (
    <p className={cn('text-xs font-semibold tracking-wider uppercase', kindVisual.accentClassName)}>
      {typeLabel}
    </p>
  )

  return (
    <SwitchLayout
      as="header"
      gap="lg"
      rowAlign={visualVariant === 'avatar' || aside ? 'start' : 'center'}
      className={visualVariant === 'icon' ? 'flex-row' : undefined}
    >
      {hasVisual ? (
        <Inline
          gap="none"
          justify="center"
          className={cn(
            'shrink-0 overflow-hidden',
            visualVariant === 'avatar'
              ? 'size-40 rounded-2xl'
              : [
                  'size-16 rounded-xl border sm:size-24',
                  kindVisual.accentClassName,
                  kindVisual.borderClassName,
                  kindVisual.surfaceClassName,
                ],
          )}
        >
          {visual === undefined ? <KindIcon className="size-10" aria-hidden /> : visual.content}
        </Inline>
      ) : null}
      <Stack
        gap="sm"
        className={cn('min-w-0', visualVariant === 'icon' ? 'flex-1' : aside && 'w-full sm:flex-1')}
      >
        {aside ? (
          <Inline gap="sm" align="center" justify="between">
            {typeLabelContent}
            <Inline as="span" inline gap="none" className="shrink-0">
              {aside}
            </Inline>
          </Inline>
        ) : (
          typeLabelContent
        )}
        {context}
        <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</h1>
        {children}
      </Stack>
    </SwitchLayout>
  )
}

function EntityBackLink({
  kind,
  back,
}: {
  kind: EntityKind
  back?: { kind: EntityKind; slug: string; name: string }
}) {
  const className = 'text-muted-foreground hover:text-foreground text-sm'
  if (back)
    return (
      <Link {...entityLink(back.kind, back.slug)} className={className}>
        <Inline as="span" inline gap="2xs">
          <ArrowLeft className="size-3.5" />
          {back.name}
        </Inline>
      </Link>
    )
  if (kind === 'card') return null
  return (
    <Link to={collectionTo(kind)} className={className}>
      <Inline as="span" inline gap="2xs">
        <ArrowLeft className="size-3.5" />
        All {COLLECTION_LABELS[kind]}
      </Inline>
    </Link>
  )
}
