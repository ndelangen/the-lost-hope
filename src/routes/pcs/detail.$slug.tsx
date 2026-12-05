import { createFileRoute, Link, notFound } from '@tanstack/react-router'

import { CharacterItems } from '#/components/character-items'
import { CharacterMemberships } from '#/components/character-memberships'
import { ContentRenderer } from '#/components/content-renderer'
import { DmFields } from '#/components/dm/dm-fields'
import { EffectList } from '#/components/effect-list'
import { EntityContext } from '#/components/entity-context'
import { EntityCorrectionSubmission } from '#/components/entity-correction-submission'
import { EntityDetail } from '#/components/entity-page'
import { ImageViewer } from '#/components/image-viewer'
import { PortraitGallery } from '#/components/portrait-gallery'
import { Inline, Stack } from '#/components/ui/layout'
import { Pill } from '#/components/ui/pill'
import { CLASS_NAMES } from '#/definitions/character-class'
import { DEFAULT_AVATAR } from '#/definitions/media'
import {
  effectsOn,
  entityRefForSlug,
  getEntity,
  itemsCarriedBy,
  itemsOwnedBy,
  pcStatusLabel,
} from '#/lib/campaign'
import { entityContextData } from '#/lib/entity-context-data'
import { characterMemberships } from '#/lib/entity-page-data'
import { pcLevel, subclassesOf } from '#/lib/pc-build'
import { avatarOnPlayerScreen } from '#/lib/player-screen-state'
import { publicEntityPageHead } from '#/lib/public-page-metadata'

export const Route = createFileRoute('/pcs/detail/$slug')({
  loader: ({ params }) => {
    const entity = getEntity('pc', params.slug)
    if (!entity) throw notFound()
    return entity
  },
  head: ({ params }) => publicEntityPageHead('pc', params.slug),
  component: PcPage,
})

function PcPage() {
  const { slug } = Route.useParams()
  const entity = Route.useLoaderData()

  const pc = entity.data
  const level = pcLevel(pc)
  const memberships = characterMemberships(pc)
  const ownedItems = itemsOwnedBy('pc', slug)
  const carriedItems = itemsCarriedBy('pc', slug)

  return (
    <EntityDetail
      kind="pc"
      title={pc.name}
      visual={{
        variant: 'avatar',
        content: (
          <ImageViewer
            priority
            src={pc.avatar}
            fallbackSrc={DEFAULT_AVATAR}
            alt={pc.name}
            title={pc.name}
            eyebrow="Player character portrait"
            accessibleLabel={`portrait of ${pc.name}`}
            playerScreen={avatarOnPlayerScreen('pc', entity.slug)}
          />
        ),
      }}
      headerContent={
        <Stack gap="md">
          <Inline gap="sm" wrap>
            <Pill variant={pc.status === 'active' ? 'success' : 'outline'}>
              {pcStatusLabel(pc.status)}
            </Pill>
            {pc.species ? <Pill variant="secondary">{pc.species}</Pill> : null}
            {pc.height ? <Pill variant="outline">{pc.height} m tall</Pill> : null}
            {pc.classes?.map((entry, _, classes) => (
              <Pill key={entry.class} variant="outline">
                {/* A multiclass shows each class's levels; one class's are the character level. */}
                {[CLASS_NAMES[entry.class], classes.length > 1 ? entry.level : undefined]
                  .filter(Boolean)
                  .join(' ')}
              </Pill>
            ))}
            {subclassesOf(pc).map((subclass) => (
              <Pill key={subclass} variant="outline">
                {subclass}
              </Pill>
            ))}
            {level ? <Pill variant="outline">Level {level}</Pill> : null}
          </Inline>
          <p className="text-muted-foreground text-sm">Played by {pc.player}</p>
          {pc.previousPortraits?.length ? (
            <PortraitGallery
              owner={entityRefForSlug('pc', entity.slug)}
              kind="previous"
              subject={pc.name}
              portraits={pc.previousPortraits}
            />
          ) : null}
          {pc.languages?.length ? (
            <p className="text-muted-foreground text-sm">
              <span className="font-medium">Languages:</span> {pc.languages.join(', ')}
            </p>
          ) : null}
          {slug === 'jim' ? (
            <Link
              to="/pcs/detail/jim/connections"
              className="text-primary text-sm font-medium hover:underline"
            >
              Jim's connections →
            </Link>
          ) : null}
          {pc.url ? (
            <a
              href={pc.url}
              target="_blank"
              rel="noreferrer"
              className="text-primary text-sm hover:underline"
            >
              Character sheet →
            </a>
          ) : null}
        </Stack>
      }
      dm={<DmFields kind="pc" slug={entity.slug} />}
      correction={<EntityCorrectionSubmission entity={entity} />}
      context={
        <EntityContext key={`${entity.kind}:${entity.slug}`} data={entityContextData(entity)} />
      }
    >
      <Stack gap="2xl">
        <CharacterMemberships items={memberships} />
        <EffectList entries={effectsOn('pc', entity.slug)} />
        <CharacterItems owned={ownedItems} carried={carriedItems} />
        {pc.notes ? <ContentRenderer content={pc.notes} /> : null}
      </Stack>
    </EntityDetail>
  )
}
