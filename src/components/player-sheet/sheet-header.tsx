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
import { useLayoutEffect, useRef, type ReactNode } from 'react'

import { Avatar } from '#/components/ui/avatar'
import { DEFAULT_AVATAR } from '#/definitions/media'
import type { PlayEffect } from '#/lib/player-sheet'
import type { AcPart } from '#/lib/player-sheet-rolls'
import { signed } from '#/lib/stat-block'
import { cn } from '#/lib/utils'

import { PlayButton } from './controls'
import { TONE_TEXT } from './tones'

/** How much of the top of the screen the pinned header takes, as a CSS variable. */
const HEADER_HEIGHT = '--sheet-header'

const ICON_BUTTON =
  'text-muted-foreground active:bg-muted grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl'

/**
 * The top of the sheet, always in reach: who you are, whether your changes are saved, your undo
 * history and settings, your hit points as one big button, and your AC, which opens what makes it up. The HP pad opens right
 * under it.
 */
export function SheetHeader({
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
  children,
}: {
  name: string
  line: string
  avatar?: string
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
  const share = (hp / maxHp) * 100
  const tempShare = Math.min(100 - share, (temp / maxHp) * 100)
  const HpBox = onTogglePad ? 'button' : 'div'
  const header = useRef<HTMLElement>(null)
  // What sticks below the header (the spell slots) needs to know where it ends.
  useLayoutEffect(() => {
    const root = document.documentElement
    const measure = () =>
      root.style.setProperty(HEADER_HEIGHT, `${loose ? 0 : (header.current?.offsetHeight ?? 0)}px`)
    measure()
    const observer = new ResizeObserver(measure)
    if (header.current) observer.observe(header.current)
    return () => {
      observer.disconnect()
      root.style.removeProperty(HEADER_HEIGHT)
    }
  }, [loose])
  return (
    <header
      ref={header}
      className={cn(
        'bg-background/95 z-20 border-b pt-2 pb-2.5 backdrop-blur',
        loose ? 'static' : 'sticky top-[env(safe-area-inset-top)]',
      )}
    >
      <div className="mx-auto grid max-w-[560px] gap-2 px-3 md:max-w-[880px] md:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <Avatar
            src={avatar ?? DEFAULT_AVATAR}
            sizes="38px"
            maxWidth={128}
            loading="eager"
            className="size-[38px] border"
          />
          <div className="min-w-0 flex-1 leading-tight">
            <b className="text-[17px]">{name}</b>
            <div className="text-muted-foreground truncate text-[13px]">{line}</div>
            <div
              aria-live="polite"
              className={cn(
                'flex items-center gap-1 text-xs font-semibold',
                unsaved ? 'text-amber-600 dark:text-amber-400' : 'text-muted-foreground',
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
            <Undo2 aria-hidden className="size-5" />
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
            className={cn(
              'bg-card grid min-h-[60px] min-w-0 flex-1 gap-[5px] rounded-2xl border-2 px-3 py-2 text-left',
              onTogglePad && 'cursor-pointer',
              padOpen && 'border-emerald-400',
            )}
          >
            <span className="flex items-baseline gap-2">
              <Heart
                aria-hidden
                className={cn('size-5 shrink-0 self-center', TONE_TEXT[low ? 'hurt' : 'heal'])}
              />
              <span
                className={cn(
                  'text-[26px] leading-none font-extrabold tabular-nums',
                  low && TONE_TEXT.hurt,
                )}
              >
                {hp}
              </span>
              <span className="text-muted-foreground tabular-nums">/ {maxHp} HP</span>
              {temp ? (
                <span
                  className={cn(
                    'inline-flex items-center gap-[3px] text-sm font-bold tabular-nums',
                    TONE_TEXT.temp,
                  )}
                >
                  <ShieldPlus aria-hidden className="size-[15px]" />+{temp} temp
                </span>
              ) : null}
              {onTogglePad ? (
                <span className="text-muted-foreground ml-auto text-[13px]">
                  {padOpen ? 'Close' : 'Tap to change'}
                </span>
              ) : null}
            </span>
            <span className="bg-muted flex h-1.5 overflow-hidden rounded-full">
              <i
                className={cn('block h-full', low ? 'bg-red-400' : 'bg-emerald-400')}
                style={{ width: `${share}%` }}
              />
              <i className="block h-full bg-sky-400" style={{ width: `${tempShare}%` }} />
            </span>
          </HpBox>
          <button
            type="button"
            aria-label={`Armour Class ${ac}${ac === normalAc ? '' : `, normally ${normalAc}`}. Tap for what makes it up.`}
            onClick={onAc}
            className={cn(
              'bg-card grid min-w-[58px] cursor-pointer place-items-center content-center rounded-2xl border-2 px-2 py-1',
              ac !== normalAc && 'border-amber-400',
            )}
          >
            <span className="text-muted-foreground text-[11px] font-bold tracking-wider uppercase">
              AC
            </span>
            <b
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
}
