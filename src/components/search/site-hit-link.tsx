import { useNavigate } from '@tanstack/react-router'
import type { ReactNode } from 'react'

/**
 * A link to a search hit's page. Hits carry plain paths because they span every kind of page;
 * a plain click still navigates inside the app, and a modified click opens a new tab.
 */
export function SiteHitLink({
  href,
  className,
  children,
}: {
  href: string
  className?: string
  children: ReactNode
}) {
  const navigate = useNavigate()
  return (
    <a
      href={href}
      className={className}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return
        event.preventDefault()
        void navigate({ href })
      }}
    >
      {children}
    </a>
  )
}
