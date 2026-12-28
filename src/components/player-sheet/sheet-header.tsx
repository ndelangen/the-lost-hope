import {
  ArrowLeftRight,
  Cloud,
  CloudOff,
  Heart,
  Settings,
  ShieldPlus,
  Undo2,
  X,
} from 'lucide-react'
import { memo, useLayoutEffect, useMemo, useRef, useSyncExternalStore, type ReactNode } from 'react'

import { Avatar } from '#/components/ui/avatar'
import { DEFAULT_AVATAR } from '#/definitions/media'
import type { PlayEffect } from '#/lib/player-sheet'
import { DURATION, vitalsChange } from '#/lib/player-sheet-motion'
import type { AcPart } from '#/lib/player-sheet-rolls'
import { signed } from '#/lib/stat-block'
import { cn } from '#/lib/utils'

import { PlayButton } from './controls'
import { relight, turnBack, vitalsMoment } from './moments'
import { flagFor, tick, useChange } from './motion'
import { TONE_TEXT } from './tones'

/** How much of the top of the screen the pinned header takes, as a CSS variable. */
const HEADER_HEIGHT = '--sheet-header'

/** The same height for whoever has to work with it in script: it tells them when it changes. */
let pinnedHeight = 0
const heightWatchers = new Set<() => void>()
function setPinnedHeight(height: number) {
  if (height === pinnedHeight) return
  pinnedHeight = height
  for (const tell of heightWatchers) tell()
}
function watchHeight(tell: () => void) {
  heightWatchers.add(tell)
  return () => heightWatchers.delete(tell)
}

/** How tall the pinned header is right now, 0 while it scrolls with the page. */
export function useSheetHeaderHeight() {
  return useSyncExternalStore(
    watchHeight,
    () => pinnedHeight,
    () => 0,
  )
}

const ICON_BUTTON =
  'text-muted-foreground active:bg-muted grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl'

/**
 * The top of the sheet, always in reach: who you are, whether your changes are saved, your undo
 * history and settings, your hit points as one big button, and your AC, which opens what makes it up. The HP pad opens right
 * under it.
 */
export const SheetHeader = memo(function SheetHeader({
  name,
  line,
  avatar,
  hp,
  maxHp,
  temp,
  ac,
  normalAc,
  onAc,
  padOpen,
  loose,
  unsaved,
  offline,
  changes,
  settingsOpen,
  onHistory,
  onSettings,
  brief,
  onEnd,
  onTogglePad,
  onSwitch,
  life,
  children,
}: {
  name: string
  line: string
  avatar?: string
  /** Standing, down at 0 HP, or dead: the ring around the portrait shows it. */
  life: 'up' | 'down' | 'dead'
  hp: number
  maxHp: number
  temp: number
  /** Your AC right now, and without the spells on you. */
  ac: number
  normalAc: number
  onAc: () => void
  padOpen: boolean
  /** Something taller than a phone is open under the header: scroll with the page, don't pin. */
  loose: boolean
  /** Changes that have not reached the server yet. */
  unsaved: number
  offline: boolean
  /** How many changes the undo history holds. */
  changes: number
  settingsOpen: boolean
  onHistory: () => void
  onSettings: () => void
  /** What changes your AC for a round only, each with its own button to end it. */
  brief: readonly AcPart[]
  onEnd: (effect: PlayEffect) => void
  /** Leave out when hit points are changed somewhere else: the box then only shows them. */
  onTogglePad?: () => void
  onSwitch: () => void
  children?: ReactNode
}) {
  const low = hp <= maxHp / 4
  const share = Math.min(1, hp / maxHp)
  const tempShare = Math.min(1 - share, temp / maxHp)
  const HpBox = onTogglePad ? 'button' : 'div'
  const header = useRef<HTMLElement>(null)
  const hpNumber = useRef<HTMLSpanElement>(null)
  const hpLost = useRef<HTMLElement>(null)
  const hpGained = useRef<HTMLElement>(null)
  const tempLift = useRef<HTMLElement>(null)
  const hpHint = useRef<HTMLSpanElement>(null)
  const acNumber = useRef<HTMLElement>(null)
  const undoIcon = useRef<SVGSVGElement>(null)
  // What happens to you shows where you look for it, whoever changed it: you or the DM. A change
  // you take back is no hit and no healing: the arrow turns back once and the numbers only tick.
  // A change added counts the history up and has its own moment.
  const shown = useMemo(() => ({ hp, temp, changes }), [hp, temp, changes])
  useChange(shown, (before, now) => {
    const undone = now.changes < before.changes
    if (undone) turnBack(undoIcon.current)
    if (now.hp === before.hp && now.temp === before.temp) return
    vitalsMoment(
      {
        number: hpNumber.current,
        lost: hpLost.current,
        gained: hpGained.current,
        temp: tempLift.current,
        hint: hpHint.current,
      },
      vitalsChange(before, now, maxHp),
      undone,
    )
  })
  // The ring turns shut and the vial fills once, as the sheet takes the place of its bones.
  useLayoutEffect(() => flagFor(header.current, 'arrive', '', DURATION.grand), [])
  useChange(life, (_, now) => {
    if (now === 'up') relight(header.current?.querySelector('[data-life]'))
  })
  useChange(ac, (before, now) => tick(acNumber.current, now > before ? 'up' : 'down'))
  // What sticks below the header (the spell slots) needs to know where it ends.
  useLayoutEffect(() => {
    const root = document.documentElement
    const measure = () => {
      const height = loose ? 0 : (header.current?.offsetHeight ?? 0)
      root.style.setProperty(HEADER_HEIGHT, `${height}px`)
      setPinnedHeight(height)
    }
    measure()
    const observer = new ResizeObserver(measure)
    if (header.current) observer.observe(header.current)
    return () => {
      observer.disconnect()
      root.style.removeProperty(HEADER_HEIGHT)
      setPinnedHeight(0)
    }
  }, [loose])
  return (
    <header
      ref={header}
      // While it stays at the top, rows brought back into view stop below it.
      data-sheet-bar={loose ? undefined : ''}
      className={cn(
        'sheet-plate sheet-plate-rule z-20 border-b pt-2 pb-2.5',
        loose ? 'relative' : 'sticky top-[env(safe-area-inset-top)]',
      )}
    >
      <div className="mx-auto grid max-w-[560px] gap-2 px-3 md:max-w-[880px] md:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span data-life={life} className="grid size-[38px] shrink-0">
            <Avatar
              src={avatar ?? DEFAULT_AVATAR}
              sizes="38px"
              maxWidth={128}
              loading="eager"
              className="size-[38px]"
            />
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <b className="sheet-story block truncate text-xl leading-tight">{name}</b>
            <div className="text-muted-foreground truncate text-[13px]">{line}</div>
            <div
              aria-live="polite"
              className={cn(
                'flex items-center gap-1 text-xs font-semibold',
                unsaved ? TONE_TEXT.cond : 'text-muted-foreground',
              )}
            >
              {offline ? (
                <CloudOff aria-hidden className="size-3.5" />
              ) : (
                <Cloud aria-hidden className="size-3.5" />
              )}
              {unsaved
                ? `${unsaved} change${unsaved === 1 ? '' : 's'} not saved yet`
                : offline
                  ? 'Offline'
                  : 'Saved'}
            </div>
          </div>
          <button
            type="button"
            aria-label={`Your last changes (${changes})`}
            onClick={onHistory}
            className={cn(ICON_BUTTON, 'relative')}
          >
            <Undo2 ref={undoIcon} aria-hidden className="size-5" />
            {changes ? (
              <span className="bg-foreground text-background absolute top-0.5 right-0 grid min-w-4 place-items-center rounded-full px-1 text-[10px] leading-4 font-bold tabular-nums">
                {changes}
              </span>
            ) : null}
          </button>
          <button type="button" aria-label="Switch PC" onClick={onSwitch} className={ICON_BUTTON}>
            <ArrowLeftRight aria-hidden className="size-5" />
          </button>
          <button
            type="button"
            aria-expanded={settingsOpen}
            aria-label="Settings"
            onClick={onSettings}
            className={ICON_BUTTON}
          >
            <Settings aria-hidden className="size-5" />
          </button>
        </div>
        <div className="flex items-stretch gap-2">
          <HpBox
            {...(onTogglePad
              ? {
                  type: 'button',
                  'aria-expanded': padOpen,
                  'aria-label': 'Change hit points',
                  onClick: onTogglePad,
                }
              : {})}
            // Where a hit, healing and temp HP show: see `vitalsMoment`.
            data-hp
            className={cn(
              // Its own width decides whether the hint fits on the line.
              '@container bg-card relative grid min-h-[62px] min-w-0 flex-1 gap-1.5 rounded-2xl border-2 px-3 py-2 text-left',
              onTogglePad && 'sheet-key cursor-pointer',
              padOpen && 'border-emerald-400',
            )}
          >
            {/* One line where there is room for it; on a narrow phone the temp HP goes below. */}
            <span className="relative flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <Heart
                aria-hidden
                className={cn('size-5 shrink-0 self-center', TONE_TEXT[low ? 'hurt' : 'heal'])}
              />
              <span
                ref={hpNumber}
                className={cn(
                  'inline-block text-[30px] leading-none font-extrabold tabular-nums',
                  low && TONE_TEXT.hurt,
                )}
              >
                {hp}
              </span>
              <span className="text-muted-foreground whitespace-nowrap tabular-nums">
                / {maxHp} HP
              </span>
              {temp ? (
                <span
                  data-temp
                  className={cn(
                    'inline-flex items-center gap-[3px] text-sm font-bold whitespace-nowrap tabular-nums',
                    TONE_TEXT.temp,
                  )}
                >
                  <ShieldPlus aria-hidden className="size-[15px]" />+{temp} temp
                </span>
              ) : null}
              {/* With temp HP on the line there is no room for the hint, and no need; nor is
                  there on a narrow phone, where the box only shows it when it fits. */}
              {onTogglePad && (padOpen || !temp) ? (
                <span
                  ref={hpHint}
                  className={cn(
                    'text-muted-foreground ml-auto text-[13px] whitespace-nowrap',
                    !padOpen && 'hidden @[15.5rem]:inline',
                  )}
                >
                  {padOpen ? 'Close' : 'Tap to change'}
                </span>
              ) : null}
              {/* What you lose and gain lifts at the end of the line and stays inside the box:
                  one mark for each colour, and the hint steps aside for them. */}
              <b ref={hpLost} aria-hidden className={cn('sheet-lift', TONE_TEXT.hurt)} />
              <b ref={hpGained} aria-hidden className={cn('sheet-lift', TONE_TEXT.heal)} />
              <b ref={tempLift} aria-hidden className={cn('sheet-lift', TONE_TEXT.temp)} />
            </span>
            {/* The vial: what you lost a moment ago, your temp HP on the end, and what you have. */}
            <span className="sheet-vial">
              <i className="ghost bg-red-400/50" style={{ transform: `scaleX(${share})` }} />
              <i
                className="temp bg-sky-400"
                style={{ transform: `translateX(${share * 100}%) scaleX(${tempShare})` }}
              />
              <i
                className={low ? 'bg-red-400' : 'bg-emerald-400'}
                style={{ transform: `scaleX(${share})` }}
              />
            </span>
            {/* The colour of what just happened to you washes over the box from here. */}
            <i aria-hidden className="sheet-wash" />
          </HpBox>
          <button
            type="button"
            aria-label={`Armour Class ${ac}${ac === normalAc ? '' : `, normally ${normalAc}`}. Tap for what makes it up.`}
            onClick={onAc}
            className={cn(
              'sheet-key sheet-shield bg-card grid min-w-[60px] cursor-pointer place-items-center content-center border-2 px-2 pt-1 pb-2',
              ac !== normalAc && 'border-amber-400',
            )}
          >
            <span className="text-muted-foreground text-[11px] font-bold tracking-wider uppercase">
              AC
            </span>
            <b
              ref={acNumber}
              className={cn(
                'text-[22px] leading-tight tabular-nums',
                ac !== normalAc && TONE_TEXT.cond,
              )}
            >
              {ac}
            </b>
          </button>
        </div>
        {brief.map(({ effect, by }) => (
          <div
            key={effect.id}
            className="flex min-h-11 items-center gap-2 rounded-xl border-2 border-amber-400 bg-amber-400/10 py-0.5 pr-1 pl-3 text-sm"
          >
            <span className="min-w-0 flex-1 truncate">
              <b>
                {effect.name} {signed(by)} AC
              </b>{' '}
              until your next turn
            </span>
            <PlayButton size="sm" aria-label={`${effect.name} ended`} onClick={() => onEnd(effect)}>
              <X aria-hidden /> Ended
            </PlayButton>
          </div>
        ))}
        {children}
      </div>
    </header>
  )
})
