import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '#/lib/utils'

/** A titled part of a tab. `count` sits at the end of the title: "3 of 6". */
export function SheetSection({
  title,
  count,
  children,
}: {
  title: ReactNode
  count?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="grid min-w-0 gap-2">
      <h2 className="text-muted-foreground flex min-h-5 items-center gap-2 text-xs font-bold tracking-wider uppercase [&_svg]:size-4">
        {title}
        {count ? (
          <span className="text-foreground ml-auto text-[13px] tracking-normal normal-case">
            {count}
          </span>
        ) : null}
      </h2>
      {children}
    </section>
  )
}

/** A bordered list of rows. */
export function RowList({ children }: { children: ReactNode }) {
  return (
    <ul className="bg-card divide-border m-0 list-none divide-y overflow-hidden rounded-2xl border p-0">
      {children}
    </ul>
  )
}

/**
 * A list row whose details open right under it when tapped, with an optional control on the
 * right that stays tappable by itself.
 */
export function DetailRow({
  icon,
  name,
  sub,
  open,
  onToggle,
  right,
  children,
}: {
  icon?: ReactNode
  name: ReactNode
  sub?: ReactNode
  open: boolean
  onToggle: () => void
  right?: ReactNode
  /** Panels under the row, such as its details or a picker its control opened. */
  children?: ReactNode
}) {
  return (
    <li>
      <div className="flex min-h-[60px] items-center gap-1.5 py-1 pr-2">
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className="flex min-h-[52px] min-w-0 flex-1 cursor-pointer items-center gap-2.5 py-2 pr-1 pl-3 text-left"
        >
          {icon ? (
            <span className="text-muted-foreground grid w-7 shrink-0 place-items-center [&_svg]:size-5">
              {icon}
            </span>
          ) : null}
          <span className="min-w-0 flex-1">
            <b className="block leading-tight">{name}</b>
            {sub ? (
              <small className="text-muted-foreground mt-px block text-[13px] leading-snug">
                {sub}
              </small>
            ) : null}
          </span>
          <ChevronDown
            aria-hidden
            className={cn(
              'text-muted-foreground size-4 shrink-0 transition-transform',
              open && 'rotate-180',
            )}
          />
        </button>
        {right}
      </div>
      {children}
    </li>
  )
}

/** What opens under a row or button: details, a picker, a small form. */
export function Inline({
  children,
  boxed,
  className,
}: {
  children: ReactNode
  /** Standing by itself under a button instead of inside a list. */
  boxed?: boolean
  className?: string
}) {
  return (
    <div
      className={cn(
        'bg-muted/60 grid gap-2.5 p-3 text-[15px]',
        boxed ? 'rounded-2xl border' : 'border-t border-dashed',
        className,
      )}
    >
      {children}
    </div>
  )
}

/** A quiet line of help under a control. */
export function Hint({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('text-muted-foreground text-[13px]', className)}>{children}</p>
}
