import { useNavigate } from '@tanstack/react-router'
import type { ComponentPropsWithoutRef } from 'react'

/**
 * A link to a search hit's page. Hits carry plain paths because they span every kind of page;
 * a plain click still navigates inside the app, and a modified click opens a new tab.
 */
export function SiteHitLink({
  href,
  onOpen,
  children,
  ...props
}: Omit<ComponentPropsWithoutRef<'a'>, 'onClick'> & {
  href: string
  /** Runs when a plain click opens the hit here, not in a new tab. */
  onOpen?: () => void
}) {
  const navigate = useNavigate()
  return (
    <a
      {...props}
      href={href}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return
        event.preventDefault()
        void navigate({ href })
        onOpen?.()
      }}
    >
      {children}
    </a>
  )
}
