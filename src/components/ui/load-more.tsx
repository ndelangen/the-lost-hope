import { useEffect, useRef } from 'react'

/**
 * The end of a growing list: it asks for more as soon as it nears the screen, and offers a button
 * for anyone who reaches it by keyboard.
 */
export function LoadMore({
  label,
  shown,
  onMore,
}: {
  label: string
  /** How many items the list shows; when it grows, check again whether the end is still near. */
  shown: number
  onMore: () => void
}) {
  const marker = useRef<HTMLDivElement>(null)
  const more = useRef(onMore)
  more.current = onMore

  useEffect(() => {
    const element = marker.current
    if (!element) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) more.current()
      },
      // Start loading well before the reader reaches the end.
      { rootMargin: '0px 0px 800px 0px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [shown])

  return (
    <div ref={marker} className="flex justify-center">
      <button
        type="button"
        onClick={onMore}
        className="border-border bg-background hover:bg-muted inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm"
      >
        {label}
      </button>
    </div>
  )
}
