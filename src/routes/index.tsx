import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight, CalendarDays, ChevronRight, CircleHelp, Dices, MapPin } from 'lucide-react'
import { useState } from 'react'

import { SiteSearch } from '#/components/campaign-shell/site-search'
import { ContentRenderer } from '#/components/content-renderer'
import { EntityKindPill } from '#/components/entity-kind-pill'
import { LocationReference } from '#/components/location-reference'
import { PcReference } from '#/components/pc-reference'
import { useDeviceStore } from '#/components/player-sheet/use-device-store'
import { QuestReference } from '#/components/quest-reference'
import { ResponsiveImage } from '#/components/responsive-image'
import { Avatar } from '#/components/ui/avatar'
import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card'
import { Grid, Inline, Stack } from '#/components/ui/layout'
import pcRecords from '#/data/pcs/_index'
import type { PC } from '#/definitions/pc'
import {
  INDEXED_COLLECTIONS,
  COLLECTION_LABELS,
  activePcs,
  allEntities,
  campaign,
  collectionTo,
  entityLink,
  eventLocation,
  openQuests,
  questProgress,
  sessionEvents,
  sessionNumber,
  sortedEvents,
  sortedSessions,
} from '#/lib/campaign'
import { ENTITY_KIND_VISUALS } from '#/lib/entity-kind-visuals'
import { publicPageHeadForPath } from '#/lib/public-page-metadata'
import { questProgressText } from '#/lib/quest-catalogue-data'
import { formatSessionDate } from '#/lib/session-date'
import { cn } from '#/lib/utils'

export const Route = createFileRoute('/')({
  head: () => publicPageHeadForPath('/'),
  component: HomePage,
})

const quietLinkClass = 'text-primary font-medium hover:underline'

/**
 * The home page, ordered by who comes most: a player opening their sheet at the table, a player
 * catching up between sessions, a player looking one thing up, then a newcomer and the DM.
 */
function HomePage() {
  const [query, setQuery] = useState('')
  const [device] = useDeviceStore()
  const pcs: Readonly<Record<string, PC>> = pcRecords
  const player = device?.pc ? pcs[device.pc] : undefined

  const latestSession = sortedSessions()[0]
  const latestEvent = sortedEvents()[0]
  const currentLocation = latestEvent ? eventLocation(latestEvent.data) : undefined
  const events = latestSession ? sessionEvents(latestSession.data) : []
  const opening = events[0]?.notes.slice(0, 1)
  const picture = events.flatMap((event) => event.illustrations)[0]

  const quests = openQuests()
  const shownQuests = quests.slice(0, 4).map((quest) => ({
    quest,
    progress: questProgressText(questProgress(quest.data)),
  }))
  // A line that reads the same on every quest tells the reader nothing.
  const progressDiffers = new Set(shownQuests.map((shown) => shown.progress)).size > 1

  return (
    <Stack gap="lg">
      <h1 className="sr-only">{campaign.name}</h1>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(17rem,1fr)] lg:gap-6">
        {/* First on a phone, where it is used; beside the story on a wide screen. */}
        <Stack gap="md" className="lg:order-2">
          <Link
            to="/play"
            // The sheet's code holds the live store's client, so it loads on a tap, not a hover.
            preload={false}
            className="group border-primary bg-primary text-primary-foreground focus-visible:ring-ring/50 flex min-h-18 items-center gap-3 rounded-xl border px-4 py-3 shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            {player ? (
              <Avatar
                src={player.avatar}
                sizes="44px"
                maxWidth={128}
                loading="eager"
                className="border-primary-foreground/40 size-11 border-2"
              />
            ) : (
              <span className="bg-primary-foreground/15 flex size-11 shrink-0 items-center justify-center rounded-full">
                <Dices className="size-5" aria-hidden />
              </span>
            )}
            <span className="grid min-w-0 flex-1">
              <span className="truncate text-lg font-semibold">
                {player ? `Play as ${player.name}` : 'Play'}
              </span>
              <span className="text-primary-foreground/70 text-sm">Open your character sheet</span>
            </span>
            <ArrowRight
              className="size-5 shrink-0 transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
          <p className="text-muted-foreground hidden text-sm lg:block">
            New here?{' '}
            <Link to="/intro" className={quietLinkClass}>
              Read the campaign intro
            </Link>{' '}
            or{' '}
            <Link to="/novel" className={quietLinkClass}>
              the novel
            </Link>
            .
          </p>
          {/* A wide screen has room for faces; a phone reaches the party through its chip below. */}
          <Card className="hidden lg:block">
            <CardHeader>
              <CardTitle>The party</CardTitle>
            </CardHeader>
            <CardContent className="px-3 pb-3">
              <Stack gap="none">
                {activePcs().map((pc) => (
                  <PcReference
                    key={pc.slug}
                    slug={pc.slug}
                    label={pc.data.name}
                    unstyled
                    wrapperClassName="block"
                    className="hover:bg-accent focus-visible:bg-accent block rounded-lg px-3 py-1.5 text-sm transition-colors focus-visible:outline-none"
                  >
                    {() => (
                      <Inline as="span" gap="md">
                        <Avatar
                          src={pc.data.avatar}
                          sizes="32px"
                          maxWidth={64}
                          className="size-8"
                        />
                        <span className="font-medium">{pc.data.name}</span>
                      </Inline>
                    )}
                  </PcReference>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Stack>

        <Stack gap="md" className="lg:order-1 lg:gap-6">
          {latestSession ? (
            <Card className="overflow-hidden">
              {picture ? (
                <ResponsiveImage
                  src={picture}
                  alt=""
                  sizes="(min-width: 1024px) 640px, 100vw"
                  maxWidth={1280}
                  loading="eager"
                  className="hidden aspect-[21/9] w-full object-cover lg:block"
                />
              ) : null}
              <CardContent className="p-5">
                <Stack gap="md">
                  <Stack gap="2xs">
                    <Inline gap="sm" wrap className="text-muted-foreground text-xs">
                      <span className="font-semibold tracking-wide uppercase">Latest session</span>
                      <Inline as="span" inline gap="xs">
                        <CalendarDays className="size-3.5" aria-hidden />
                        {formatSessionDate(latestSession.data.date, 'long')}
                      </Inline>
                    </Inline>
                    <h2 className="text-xl font-semibold tracking-tight text-balance sm:text-2xl">
                      <Link
                        {...entityLink('session', latestSession.slug)}
                        className="hover:underline"
                      >
                        {sessionNumber(latestSession.slug)} · {latestSession.data.name}
                      </Link>
                    </h2>
                  </Stack>
                  {opening?.length ? (
                    <ContentRenderer
                      content={opening}
                      className="text-muted-foreground hidden lg:block"
                    />
                  ) : null}
                  {currentLocation ? (
                    <Inline gap="xs" wrap className="text-sm">
                      <MapPin className="text-muted-foreground size-4 shrink-0" aria-hidden />
                      <span className="text-muted-foreground">The party is at</span>
                      <LocationReference slug={currentLocation.slug} />
                    </Inline>
                  ) : null}
                  <Inline gap="lg" wrap className="text-sm">
                    <Link
                      {...entityLink('session', latestSession.slug)}
                      className={cn(quietLinkClass, 'group inline-flex items-center gap-1')}
                    >
                      Read the recap
                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </Link>
                    <Link to="/sessions" className="text-muted-foreground hover:underline">
                      All {sortedSessions().length} sessions
                    </Link>
                  </Inline>
                </Stack>
              </CardContent>
            </Card>
          ) : null}
          <Card>
            <CardHeader>
              <Inline justify="between" gap="sm">
                <Inline gap="sm">
                  <CircleHelp className="text-primary size-5" aria-hidden />
                  <CardTitle>Open quests</CardTitle>
                </Inline>
                <EntityKindPill kind="quest">{quests.length}</EntityKindPill>
              </Inline>
            </CardHeader>
            <CardContent className="px-3 pb-3">
              <Stack gap="none">
                {shownQuests.map(({ quest, progress }) => (
                  <QuestReference
                    key={quest.slug}
                    slug={quest.slug}
                    label={quest.data.name}
                    unstyled
                    wrapperClassName="block"
                    className="group hover:bg-accent focus-visible:bg-accent block rounded-lg px-3 py-2 text-sm transition-colors focus-visible:outline-none"
                  >
                    {() => (
                      <Inline as="span" justify="between" gap="md">
                        <Stack as="span" gap="2xs" className="min-w-0">
                          <span className="block font-medium">{quest.data.name}</span>
                          {progressDiffers ? (
                            <span className="text-muted-foreground text-xs">{progress}</span>
                          ) : null}
                        </Stack>
                        <ChevronRight
                          className="text-muted-foreground group-hover:text-foreground size-4 shrink-0"
                          aria-hidden
                        />
                      </Inline>
                    )}
                  </QuestReference>
                ))}
                <Link to="/quests" className={cn(quietLinkClass, 'px-3 py-2 text-sm')}>
                  All quests →
                </Link>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </div>

      {/* A wide screen looks things up in the header's search and the sidebar's collections. */}
      <Stack as="section" gap="md" className="lg:hidden">
        <h2 className="text-lg font-semibold tracking-tight">Look something up</h2>
        <SiteSearch
          query={query}
          onQueryChange={setQuery}
          className="w-full sm:hidden"
          inputClassName="h-11 bg-card"
        />
        <Grid gap="sm" template={2} smTemplate={3}>
          {INDEXED_COLLECTIONS.map((kind) => {
            const visual = ENTITY_KIND_VISUALS[kind]
            const Icon = visual.icon
            return (
              <Link
                key={kind}
                to={collectionTo(kind)}
                className={cn(
                  'border-border bg-card flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none',
                  visual.hoverClassName,
                )}
              >
                <Icon className={cn('size-4 shrink-0', visual.accentClassName)} aria-hidden />
                <span className="min-w-0 flex-1 truncate">{COLLECTION_LABELS[kind]}</span>
                <span className="text-muted-foreground text-xs tabular-nums">
                  {allEntities(kind).length}
                </span>
              </Link>
            )
          })}
        </Grid>
      </Stack>

      <footer className="border-border text-muted-foreground flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t pt-4 text-sm">
        <p className="lg:hidden">
          New here?{' '}
          <Link to="/intro" className={quietLinkClass}>
            Read the campaign intro
          </Link>{' '}
          or{' '}
          <Link to="/novel" className={quietLinkClass}>
            the novel
          </Link>
          .
        </p>
        <Link to="/dm" preload={false} className="hover:text-foreground hover:underline lg:ml-auto">
          DM tools
        </Link>
      </footer>
    </Stack>
  )
}
