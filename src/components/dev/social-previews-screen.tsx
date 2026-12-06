import { PUBLIC_PAGE_DESCRIPTORS, type PublicPageDescriptor } from '#/lib/public-page-descriptors'
import { publicPageHead, socialImagePath } from '#/lib/public-page-metadata'

/** The pages to look at: every session, then one of each other kind that has a picture. */
function pagesToPreview(): PublicPageDescriptor[] {
  const sessions = PUBLIC_PAGE_DESCRIPTORS.filter((page) => page.entity?.kind === 'session')
  const others = ['event', 'npc', 'pc', 'location', 'item', 'vehicle'].flatMap((kind) => {
    const page = PUBLIC_PAGE_DESCRIPTORS.find(
      (candidate) => candidate.entity?.kind === kind && candidate.imageCandidate,
    )
    return page ? [page] : []
  })
  return [...sessions, ...others]
}

type MetaTag = { key: string; value: string }

function metaTags(page: PublicPageDescriptor): MetaTag[] {
  return publicPageHead(page).meta.flatMap((tag): MetaTag[] => {
    const record = tag as Record<string, unknown>
    const key = record.title === undefined ? (record.property ?? record.name) : 'title'
    const value = record.title ?? record.content
    return typeof key === 'string' && typeof value === 'string' ? [{ key, value }] : []
  })
}

/**
 * A dev-only look at the link previews of the public pages: the card a chat app shows when one is
 * shared, and the tags that make it. Cards appear once drawn with
 * `bun scripts/generate-social-images.tsx --only=<paths>`.
 */
export function SocialPreviewsScreen() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 p-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Link previews</h1>
        <p className="text-muted-foreground text-sm">
          What a chat app shows when a page of the public site is shared. Every session, then one
          page of each other kind with a picture.
        </p>
      </header>
      {pagesToPreview().map((page) => (
        <PreviewCard key={page.path} page={page} />
      ))}
    </main>
  )
}

function PreviewCard({ page }: { page: PublicPageDescriptor }) {
  const tags = metaTags(page)
  const title = tags.find((tag) => tag.key === 'og:title')?.value
  return (
    <section className="flex flex-col gap-3">
      <a className="text-sm font-medium underline" href={page.path}>
        {page.path}
      </a>
      <div className="border-border bg-card max-w-lg overflow-hidden rounded-xl border">
        <img
          src={socialImagePath(page)}
          alt={tags.find((tag) => tag.key === 'og:image:alt')?.value ?? ''}
          width={1200}
          height={630}
          className="bg-muted aspect-[1200/630] w-full"
        />
        <div className="flex flex-col gap-1 p-3">
          <span className="text-muted-foreground text-xs">the-lost-hope.netlify.app</span>
          <span className="font-semibold">{title}</span>
          <span className="text-muted-foreground text-sm">{page.description}</span>
        </div>
      </div>
      <details className="text-sm">
        <summary className="cursor-pointer">Tags</summary>
        <dl className="mt-2 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1">
          {tags.map((tag) => (
            <div key={tag.key} className="contents">
              <dt className="text-muted-foreground font-mono">{tag.key}</dt>
              <dd className="font-mono break-all">{tag.value}</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  )
}
