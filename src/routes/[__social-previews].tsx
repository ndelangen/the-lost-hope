import { createFileRoute, notFound } from '@tanstack/react-router'
import { lazy, Suspense } from 'react'

/** A local-dev look at the link previews of the public pages. The public site never ships it. */
const SocialPreviewsScreen = import.meta.env.DEV
  ? lazy(() =>
      import('#/components/dev/social-previews-screen').then((module) => ({
        default: module.SocialPreviewsScreen,
      })),
    )
  : undefined

export const Route = createFileRoute('/__social-previews')({
  ssr: false,
  loader: () => {
    if (!import.meta.env.DEV) throw notFound()
  },
  head: () => ({ meta: [{ title: 'Link previews | The Lost Hope' }] }),
  component: SocialPreviewsPage,
})

function SocialPreviewsPage() {
  if (!SocialPreviewsScreen) return null
  return (
    <Suspense fallback={null}>
      <SocialPreviewsScreen />
    </Suspense>
  )
}
