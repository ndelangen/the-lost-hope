import { useContext, type ReactNode } from 'react'

import { DmReferenceContext } from '#/components/dm-reference-context'
import { EntityReference } from '#/components/entity-reference'
import { ResponsiveImage } from '#/components/responsive-image'
import { RuleTerm } from '#/components/rule-term'
import { Stack } from '#/components/ui/layout'
import type { Content, DmContent } from '#/definitions/content.ts'
import {
  isEntityRef,
  isLibraryRef,
  isSceneRef,
  type EntityRef,
  type LinkedLibraryKind,
} from '#/definitions/kind.ts'
import type { Reference } from '#/definitions/reference.ts'
import { refLink } from '#/lib/campaign'
import { isRuleRef, ruleOf, termLabel } from '#/lib/rules'
import { cn } from '#/lib/utils'

/** Player content, or DM content that may also point at prepared scenes. */
type AnyContent = Content | DmContent
type ContentParagraph = DmContent[number]
type ContentAtom = ContentParagraph[number]
type ExternalLink = Extract<ContentAtom, { type: 'link' }>
type Media = Extract<ContentAtom, { type: 'image' | 'video' | 'audio' | 'map' }>

type RenderText = (text: string) => ReactNode
const asIs: RenderText = (text) => text

export function ContentRenderer({
  content,
  className,
  renderText = asIs,
}: {
  content: AnyContent
  className?: string
  /** How plain words show, for a page that marks something in them. */
  renderText?: RenderText
}) {
  return (
    <Stack gap="md" className={cn('text-sm leading-relaxed', className)}>
      {content.map((item, index) => (
        // oxlint-disable-next-line react/no-array-index-key -- content parts lack stable ids
        <ContentPart key={index} part={item} renderText={renderText} />
      ))}
    </Stack>
  )
}

function ContentPart({
  part,
  renderText,
}: {
  part: ContentParagraph | ContentAtom
  renderText: RenderText
}) {
  if (typeof part === 'string') {
    return <p>{renderText(part)}</p>
  }

  if (Array.isArray(part)) {
    if (isInlineRun(part)) {
      return <InlineRun items={part} renderText={renderText} />
    }
    return (
      <>
        {part.map((child, index) => (
          // oxlint-disable-next-line react/no-array-index-key -- content parts lack stable ids
          <ContentPart key={index} part={child} renderText={renderText} />
        ))}
      </>
    )
  }

  if (isExternalLink(part)) {
    return <ContentExternalLink link={part} />
  }

  if (isMedia(part)) {
    if (part.type === 'image' || part.type === 'map') {
      return (
        <ResponsiveImage
          src={part.url}
          alt=""
          sizes="(min-width: 1024px) 960px, calc(100vw - 2rem)"
          className="border-border max-w-full rounded-lg border"
          loading="lazy"
        />
      )
    }
    if (part.type === 'video') {
      return (
        <video src={part.url} controls className="border-border max-w-full rounded-lg border" />
      )
    }
    if (part.type === 'audio') {
      return <audio src={part.url} controls className="w-full" />
    }
  }

  if (isReference(part)) {
    return <ContentReference reference={part} />
  }

  if (isSceneRef(part)) {
    return <DmOnlyReference reference={part} />
  }

  if (isLibraryRef(part)) {
    return <DmOnlyReference reference={part} />
  }

  if (isRuleRef(part)) {
    return <RuleTerm rule={part} />
  }

  return null
}

/**
 * Renders a flat array of plain-text segments and entity references as one
 * paragraph — text flows together with references as inline links.
 */
function InlineRun({ items, renderText }: { items: ContentParagraph; renderText: RenderText }) {
  let before = ''
  return (
    <p className="leading-relaxed">
      {items.map((item, index) => {
        if (isRuleRef(item)) {
          const label = termLabel(ruleOf(item), before)
          before += label
          return (
            // oxlint-disable-next-line react/no-array-index-key -- content runs lack stable ids
            <RuleTerm key={index} rule={item}>
              {label}
            </RuleTerm>
          )
        }
        before += typeof item === 'string' ? item : 'x'
        if (typeof item === 'string') {
          // oxlint-disable-next-line react/no-array-index-key -- content runs lack stable ids
          return <span key={index}>{renderText(item)}</span>
        }
        if (isReference(item)) {
          return (
            // oxlint-disable-next-line react/no-array-index-key -- content runs lack stable ids
            <ContentReference key={index} reference={item} />
          )
        }
        if (isSceneRef(item)) {
          return (
            // oxlint-disable-next-line react/no-array-index-key -- content runs lack stable ids
            <DmOnlyReference key={index} reference={item} />
          )
        }
        if (isLibraryRef(item)) {
          return (
            // oxlint-disable-next-line react/no-array-index-key -- content runs lack stable ids
            <DmOnlyReference key={index} reference={item} />
          )
        }
        if (isExternalLink(item)) {
          return (
            // oxlint-disable-next-line react/no-array-index-key -- content runs lack stable ids
            <ContentExternalLink key={index} link={item} />
          )
        }
        return null
      })}
    </p>
  )
}

function ContentExternalLink({ link }: { link: ExternalLink }) {
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noreferrer"
      className="text-primary font-medium underline-offset-4 hover:underline"
    >
      {link.label}
    </a>
  )
}

function ContentReference({ reference }: { reference: Reference }) {
  const Dm = useContext(DmReferenceContext)
  // On DM pages, characters and creatures always render the DM's way, met or not.
  if (Dm && (reference.ref === 'npc' || reference.ref === 'beast'))
    return <Dm reference={reference} />
  const link = refLink(reference)
  if (!link) return Dm ? <Dm reference={reference} /> : null
  return <EntityReference kind={link.kind} slug={link.slug} label={link.name} />
}

/** Scenes and library links live only in DM prose, so only a DM page's renderer can show them. */
function DmOnlyReference({
  reference,
}: {
  reference: EntityRef<'scene'> | EntityRef<LinkedLibraryKind>
}) {
  const Dm = useContext(DmReferenceContext)
  return Dm ? <Dm reference={reference} /> : null
}

function isReference(value: unknown): value is Reference {
  return isEntityRef(value)
}

/** True when every element is a plain-text/ref atom, i.e. the array is one paragraph. */
function isInlineRun(items: ContentParagraph): boolean {
  return items.every(
    (item) =>
      typeof item === 'string' ||
      isReference(item) ||
      isSceneRef(item) ||
      isLibraryRef(item) ||
      isRuleRef(item) ||
      isExternalLink(item),
  )
}

function isMedia(value: unknown): value is Media {
  return (
    !!value &&
    typeof value === 'object' &&
    'type' in value &&
    ['image', 'video', 'audio', 'map'].includes(String(value.type)) &&
    'url' in value
  )
}

function isExternalLink(value: unknown): value is ExternalLink {
  return (
    !!value &&
    typeof value === 'object' &&
    'type' in value &&
    value.type === 'link' &&
    'label' in value &&
    'url' in value
  )
}
