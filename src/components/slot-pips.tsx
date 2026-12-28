import { cn } from '#/lib/utils'

/** More dots than this can't be counted at a glance, so the count is written out. */
const MOST_DOTS = 5

/**
 * What is left of one kind of slot, the same wherever slots show: a filled dot for each one left,
 * a dashed ring for each one spent. The dots take the colour of the text around them.
 */
export function SlotPips({
  left,
  max,
  className,
}: {
  left: number
  max: number
  className?: string
}) {
  const said = `${left} of ${max} left`
  if (max > MOST_DOTS) return <span className={cn('tabular-nums', className)}>{said}</span>
  return (
    <span className={cn('inline-flex items-center gap-[3px]', className)}>
      {Array.from({ length: max }, (_, index) => (
        <i
          // oxlint-disable-next-line react/no-array-index-key -- dots are positional
          key={index}
          aria-hidden
          // The player sheet restyles and animates the dots through these two hooks.
          data-on={index < left ? '' : undefined}
          className={cn(
            'slot-pip block size-3 shrink-0 rounded-full border-[1.5px] border-current',
            index < left ? 'bg-current' : 'border-dashed opacity-70',
          )}
        />
      ))}
      <span className="sr-only">{said}</span>
    </span>
  )
}
