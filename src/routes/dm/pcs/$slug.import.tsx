import { createFileRoute, notFound } from '@tanstack/react-router'
import { lazy, Suspense } from 'react'

import { SOURCE_REGISTRIES } from '#/lib/campaign-registries'

/**
 * The DM reviews a PC's D&D Beyond import and saves it, in local dev only: the draft and the save
 * both go through the dev server. The public site never ships the review screen.
 */
const DdbImportReview = import.meta.env.DEV
  ? lazy(() =>
      import('#/components/dm/ddb-import-review').then((module) => ({
        default: module.DdbImportReview,
      })),
    )
  : undefined

const pcs: Readonly<Record<string, { slug: string; name: string }>> = SOURCE_REGISTRIES.pc

export const Route = createFileRoute('/dm/pcs/$slug/import')({
  ssr: false,
  loader: ({ params }) => {
    if (!import.meta.env.DEV) throw notFound()
    const key = Object.keys(pcs).find((candidate) => pcs[candidate]?.slug === params.slug)
    if (!key) throw notFound()
    return { key, name: pcs[key]!.name }
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `Import ${loaderData?.name ?? 'PC'} from D&D Beyond | DM` }],
  }),
  component: DdbImportRoute,
})

function DdbImportRoute() {
  const { key, name } = Route.useLoaderData()
  if (!DdbImportReview) return null
  return (
    <Suspense fallback={null}>
      <DdbImportReview pcKey={key} name={name} />
    </Suspense>
  )
}
