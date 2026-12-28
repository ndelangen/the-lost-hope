import { useEffect, type ReactNode } from 'react'

import { cn } from '#/lib/utils'

import { ENTER } from './motion'

/**
 * A panel that rises from the bottom of the screen, into thumb reach, over a dimmed page.
 * Tapping the page behind it, or Escape, closes it.
 */
export function BottomSheet({
  label,
  onClose,
  className,
  children,
}: {
  /** What the panel is, for screen readers. */
  label: string
  onClose: () => void
  className?: string
  children: ReactNode
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <section aria-label={label} className="fixed inset-0 z-50 flex flex-col justify-end">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        ref={ENTER.fade}
        className="absolute inset-0 cursor-default bg-black/55"
      />
      <div
        ref={ENTER.rise}
        className={cn(
          'bg-background relative mx-auto grid max-h-[92dvh] w-full max-w-[560px] gap-2.5 overflow-y-auto rounded-t-3xl border-x border-t-2 px-3 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] shadow-[0_-10px_40px_rgb(0_0_0/0.45)]',
          className,
        )}
      >
        {children}
      </div>
    </section>
  )
}
