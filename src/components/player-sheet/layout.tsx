import { ChevronDown } from 'lucide-react'
import type { ReactNode, Ref } from 'react'

import { cn } from '#/lib/utils'

import { useHelp } from './help'
import { ENTER } from './motion'

/**
 * Marks what stands at the top of a panel: those parts come in from the side when the panel is
 * switched to, and the rest of the panel is simply there.
 */
export const PANEL_PART = 'sheet-part'

/** A titled part of a tab. `count` sits at the end of the title: "3 of 6". */
export function SheetSection({
  title,
  count,
  id,
  className,
  lead,
  children,
}: {
  title: ReactNode
  count?: ReactNode
  /** An anchor other parts of the sheet point at. */
  id?: string
  /** The colour of the heading, for a group that has one. */
  className?: string
  /** It starts on the first screen of its panel, so it comes in with the panel. */
  lead?: boolean
  children: ReactNode
}) {
  return (
    <section id={id} className={cn('grid min-w-0 scroll-mt-52 gap-2', lead && PANEL_PART)}>
      <h2
        className={cn(
          'sheet-heading flex min-h-5 min-w-0 items-center gap-2 text-xs font-bold uppercase [&_svg]:size-4',
          className ?? 'text-muted-foreground',
        )}
      >
        {title}
        <i aria-hidden className="sheet-hairline" />
        {count ? (
          <span className="text-muted-foreground font-sans text-[13px] font-semibold tracking-normal normal-case">
            {count}
          </span>
        ) : null}
      </h2>
      {children}
    </section>
  )
}

/** The title of a group inside a sheet that opens over the page, set as a panel's headings are. */
export function GroupTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="sheet-heading text-muted-foreground flex min-h-5 items-center gap-2 text-xs font-bold uppercase">
      {children}
      <i aria-hidden className="sheet-hairline" />
    </h3>
  )
}

/** A bordered list of rows. */
export function RowList({ children, ref }: { children: ReactNode; ref?: Ref<HTMLUListElement> }) {
  return (
    <ul
      ref={ref}
      className="bg-card divide-border m-0 list-none divide-y overflow-hidden rounded-2xl border p-0"
    >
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
    <li data-row className="relative">
      <div className="flex min-h-[60px] items-center gap-1.5 py-1 pr-2">
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className="sheet-row flex min-h-[52px] min-w-0 flex-1 cursor-pointer items-center gap-2.5 py-2 pr-1 pl-3 text-left"
        >
          {icon ? (
            <span className="text-muted-foreground grid w-7 shrink-0 place-items-center [&_svg]:size-5">
              {icon}
            </span>
          ) : null}
          <span className="min-w-0 flex-1">
            <b className="sheet-story block leading-tight">{name}</b>
            {sub ? (
              <small className="text-muted-foreground mt-px block text-[13px] leading-snug">
                {sub}
              </small>
            ) : null}
          </span>
          <ChevronDown
            aria-hidden
            className={cn('sheet-turn text-muted-foreground size-4 shrink-0', open && 'rotate-180')}
          />
        </button>
        {right}
      </div>
      {children}
    </li>
  )
}

/**
 * A one-line list row that opens what belongs to it right under it when tapped, the way the DM's
 * encounter tool opens an ability: the line is for finding, the explanation and buttons come on
 * demand. `below` stays visible under the line whether it is open or not.
 */
export function CompactRow({
  lead,
  name,
  right,
  struck,
  open,
  onToggle,
  below,
  className,
  children,
}: {
  /** The icon at the start of the line. */
  lead?: ReactNode
  name: ReactNode
  /** What sits at the end of the line: a number, a count, a badge. */
  right?: ReactNode
  /** The name is crossed out: it can't be done right now. */
  struck?: boolean
  open: boolean
  onToggle: () => void
  /** A standing line that shows without opening the row. */
  below?: ReactNode
  className?: string
  children?: ReactNode
}) {
  return (
    // `data-row` names the row: for keeping its place when it opens and closes, and for what
    // plays on it, such as the moment of a cast.
    <li data-row className={cn('relative', className)}>
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className={cn(
          'sheet-row flex min-h-11 w-full cursor-pointer items-center gap-2 px-2 py-1 text-left',
          open && 'bg-muted/60',
        )}
      >
        {lead}
        <b
          className={cn(
            'sheet-story min-w-0 flex-1 truncate text-base leading-tight',
            struck && 'text-muted-foreground line-through decoration-1',
          )}
        >
          {name}
        </b>
        {right}
      </button>
      {below}
      {open ? children : null}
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
      // It settles in under what opened it; when it closes it is gone at once.
      ref={ENTER.open}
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

/** A quiet line of help under a control. It goes away when the player turns help off. */
export function Hint({ children, className }: { children: ReactNode; className?: string }) {
  if (!useHelp()) return null
  return <p className={cn('text-muted-foreground text-[13px]', className)}>{children}</p>
}
