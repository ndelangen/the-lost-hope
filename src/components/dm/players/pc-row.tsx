import { Link } from '@tanstack/react-router'
import { Backpack, EyeOff, Focus, Gamepad2, Minus, Plus, Star } from 'lucide-react'
import type { ReactNode } from 'react'
import { GiCursedStar, GiToken } from 'react-icons/gi'

import { TONE_TEXT, TONES } from '#/components/player-sheet/tones'
import { Avatar } from '#/components/ui/avatar'
import { Button } from '#/components/ui/button'
import { playAsPath, type DmPcView } from '#/lib/dm-party'
import { cn } from '#/lib/utils'

/**
 * The party list's columns, shared by its heading and every row once the list (a `@container`) is
 * wide enough for them; the DM pages keep a sidebar, so the window's width says little.
 */
export const PARTY_COLUMNS =
  '@xl:grid @xl:grid-cols-[9.5rem_7.5rem_minmax(0,1.2fr)_minmax(0,1fr)] @xl:gap-x-4 @4xl:grid-cols-[11rem_10rem_minmax(0,1fr)_minmax(0,1fr)] @4xl:gap-x-6'

const label = 'text-muted-foreground text-xs font-semibold tracking-wider uppercase'

/** Names a region of a row where the columns have stacked and the heading row is gone. */
function Region({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-1">
      <h4 className={cn(label, '@xl:sr-only')}>{name}</h4>
      {children}
    </div>
  )
}

/** A PC's name, portrait and the link that opens their own sheet in a new tab. */
export function PcWho({ pc, name, avatar }: { pc: string; name: string; avatar?: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      {avatar ? <Avatar src={avatar} sizes="40px" maxWidth={128} className="size-10" /> : null}
      <div className="min-w-0">
        <h3 className="truncate leading-tight font-semibold">{name}</h3>
        <a
          href={playAsPath(pc)}
          target="_blank"
          rel="noreferrer"
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs underline-offset-2 hover:underline"
        >
          <Gamepad2 aria-hidden className="size-3.5" /> Play as
        </a>
      </div>
    </div>
  )
}

const HP_BAR = { fine: 'bg-emerald-500', hurt: 'bg-amber-500', critical: 'bg-red-500' } as const

/** A PC's hit points, read only: they are the player's to change. */
export function PcHitPoints({ view }: { view: DmPcView }) {
  return (
    <div className="grid gap-1">
      <p className="flex flex-wrap items-baseline gap-x-1.5">
        <b className="text-2xl leading-none tabular-nums">{view.hp}</b>
        <span className="text-muted-foreground text-sm tabular-nums">/ {view.maxHp}</span>
        {view.temp ? (
          <span className={cn('text-sm font-semibold tabular-nums', TONE_TEXT.temp)}>
            +{view.temp} temp
          </span>
        ) : null}
      </p>
      <div aria-hidden className="bg-muted h-1.5 overflow-hidden rounded-full">
        <div
          className={cn('h-full rounded-full', HP_BAR[view.hpLevel])}
          style={{ width: `${view.hpPercent}%` }}
        />
      </div>
      {view.down ? (
        <span className={cn('w-fit rounded-md border px-1.5 py-0.5 text-xs font-bold', TONES.hurt)}>
          {view.down === 'dying'
            ? `Dying · saves ${view.deathSaves.successes}✓ ${view.deathSaves.failures}✗`
            : view.down === 'stable'
              ? 'Stable at 0'
              : 'Dead'}
        </span>
      ) : null}
    </div>
  )
}

const chip =
  'inline-flex max-w-full flex-wrap items-center gap-x-1 rounded-md border px-1.5 py-0.5 text-left text-xs leading-snug'

const TOKEN_TONE = {
  dm: 'text-amber-600 dark:text-amber-300',
  curse: 'text-violet-600 dark:text-violet-300',
} as const

/** A count the DM steps: its name, how many, and a button each way. */
function Counter({
  name,
  short,
  icon,
  count,
  lit,
  less,
  more,
  children,
}: {
  name: string
  /** The name where the row is narrow. */
  short: string
  icon?: ReactNode
  count: number
  /** Drawn in the conditions colour while it counts something. */
  lit?: boolean
  less: { label: string; text?: string; disabled: boolean; onClick: () => void }
  more: { label: string; disabled?: boolean; onClick: () => void }
  /** One more thing to do with the count, after its steppers. */
  children?: ReactNode
}) {
  return (
    <fieldset
      aria-label={name}
      className={cn(
        'flex h-8 items-center rounded-lg border pr-0.5 pl-2 text-xs whitespace-nowrap',
        lit && count ? TONES.cond : 'border-border',
        !count && 'text-muted-foreground',
      )}
    >
      {icon}
      <span className={cn(icon && 'ml-1')}>
        <span className="@4xl:hidden">{short}</span>
        <span className="hidden @4xl:inline">{name}</span>
      </span>
      <b className={cn('mx-1 text-sm tabular-nums', count > 0 && 'text-foreground')}>{count}</b>
      <Button
        size={less.text ? 'sm' : 'icon'}
        variant="ghost"
        className={less.text ? 'h-6 px-1.5' : 'size-6'}
        aria-label={less.label}
        title={less.label}
        disabled={less.disabled}
        onClick={less.onClick}
      >
        {less.text ?? <Minus aria-hidden className="size-3.5" />}
      </Button>
      <Button
        size="icon"
        variant="ghost"
        className="size-6"
        aria-label={more.label}
        title={more.label}
        disabled={more.disabled}
        onClick={more.onClick}
      >
        <Plus aria-hidden className="size-3.5" />
      </Button>
      {children}
    </fieldset>
  )
}

export type PcPanel = 'effects' | 'buy'

/**
 * One PC on the DM's party list: on top what state they are in, read only; under it what the DM
 * hands out and takes. `children` is the panel open under the row.
 */
export function PcRow({
  view,
  open,
  onOpen,
  onInspire,
  onStep,
  children,
}: {
  view: DmPcView
  /** The panel open under this row. */
  open?: PcPanel
  /** Opens a panel under the row, or closes the one that is open. */
  onOpen: (panel: PcPanel) => void
  onInspire: (inspired: boolean) => void
  /** One more or one less of a count the DM keeps. */
  onStep: (count: 'exhaustion' | 'dmTokens' | 'curseTokens', by: 1 | -1) => void
  children?: ReactNode
}) {
  return (
    <li
      id={`pc-${view.pc}`}
      className={cn(
        'border-border bg-card scroll-mt-4 rounded-2xl border-2',
        open && 'border-primary/50',
        view.down && !open && 'border-red-400/60',
      )}
    >
      <div className={cn('grid gap-3 p-3 pb-2.5 @xl:items-start', PARTY_COLUMNS)}>
        <PcWho pc={view.pc} name={view.name} avatar={view.avatar} />

        <Region name="Hit points">
          <PcHitPoints view={view} />
        </Region>

        <Region name="On them">
          <ul className="flex flex-wrap items-center gap-1.5">
            {view.concentration ? (
              <li className={cn(chip, TONES.conc)}>
                <Focus aria-hidden className={cn('size-3.5 shrink-0', TONE_TEXT.conc)} />
                <span>{view.concentration}</span>
              </li>
            ) : null}
            {view.effects.map((effect) => (
              <li key={effect.id} className="max-w-full">
                <button
                  type="button"
                  title={effect.hidden ? 'The player can’t see this' : effect.detail}
                  onClick={() => open !== 'effects' && onOpen('effects')}
                  className={cn(
                    chip,
                    'cursor-pointer font-semibold',
                    effect.hidden
                      ? 'border-foreground/50 bg-foreground/5 border-dashed'
                      : TONES.cond,
                  )}
                >
                  {effect.hidden ? <EyeOff aria-hidden className="size-3.5 shrink-0" /> : null}
                  <span>{effect.name}</span>
                  {effect.hidden ? (
                    <span className="text-muted-foreground font-normal">hidden</span>
                  ) : null}
                </button>
              </li>
            ))}
            <li>
              <Button
                size="sm"
                variant={open === 'effects' ? 'primary' : 'ghost'}
                aria-expanded={open === 'effects'}
                aria-label={`Effects on ${view.name}`}
                className="h-6 gap-1 px-1.5"
                onClick={() => onOpen('effects')}
              >
                <Plus aria-hidden className="size-3.5" /> Effect
              </Button>
            </li>
          </ul>
        </Region>

        <Region name="Spent">
          {view.spent.length ? (
            <ul className="flex flex-wrap gap-x-3 gap-y-0.5 text-sm">
              {view.spent.map((limit) => (
                <li key={limit.name} className={cn(limit.left === 0 && TONE_TEXT.hurt)}>
                  {limit.name}{' '}
                  <b className="tabular-nums">
                    {limit.left}/{limit.max}
                  </b>
                </li>
              ))}
            </ul>
          ) : (
            <p className={cn('text-sm', TONE_TEXT.heal)}>Nothing spent</p>
          )}
        </Region>
      </div>

      <div className="bg-muted/40 border-border flex flex-wrap items-center gap-1.5 border-t px-3 py-1.5">
        <button
          type="button"
          aria-pressed={view.inspiration}
          title={view.inspiration ? 'Take Heroic Inspiration back' : 'Award Heroic Inspiration'}
          onClick={() => onInspire(!view.inspiration)}
          className={cn(
            'flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2 text-xs',
            view.inspiration
              ? 'text-foreground border-yellow-400 bg-yellow-400/20 font-semibold'
              : 'text-muted-foreground hover:bg-accent border-dashed',
          )}
        >
          <Star
            aria-hidden
            className={cn('size-4', view.inspiration && 'fill-yellow-400 text-yellow-500')}
          />
          <span className="sr-only @4xl:not-sr-only">
            {view.inspiration ? 'Inspired' : 'Inspiration'}
          </span>
        </button>
        <Counter
          name="DM tokens"
          short="DM"
          icon={<GiToken aria-hidden className={cn('size-4', TOKEN_TONE.dm)} />}
          count={view.dmTokens}
          less={{
            label: `Take a DM token from ${view.name}`,
            disabled: view.dmTokens === 0,
            onClick: () => onStep('dmTokens', -1),
          }}
          more={{
            label: `Award ${view.name} a DM token`,
            onClick: () => onStep('dmTokens', 1),
          }}
        >
          <Button
            size="sm"
            variant={open === 'buy' ? 'primary' : 'ghost'}
            aria-expanded={open === 'buy'}
            title={`${view.name} buys an item with DM tokens`}
            className="ml-0.5 h-6 px-1.5"
            disabled={view.dmTokens === 0 && open !== 'buy'}
            onClick={() => onOpen('buy')}
          >
            <span>
              Buy<span className="hidden @4xl:inline"> item</span>
            </span>
          </Button>
        </Counter>
        <Counter
          name="Curse tokens"
          short="Curse"
          icon={<GiCursedStar aria-hidden className={cn('size-4', TOKEN_TONE.curse)} />}
          count={view.curseTokens}
          less={{
            label: `Cash in one of ${view.name}’s curse tokens`,
            text: 'Cash in',
            disabled: view.curseTokens === 0,
            onClick: () => onStep('curseTokens', -1),
          }}
          more={{
            label: `Give ${view.name} a curse token`,
            onClick: () => onStep('curseTokens', 1),
          }}
        />
        <Counter
          name="Exhaustion"
          short="Exh."
          count={view.exhaustion}
          lit
          less={{
            label: `One level of exhaustion less for ${view.name}`,
            disabled: view.exhaustion === 0,
            onClick: () => onStep('exhaustion', -1),
          }}
          more={{
            label: `One level of exhaustion more for ${view.name}`,
            disabled: !view.canTire,
            onClick: () => onStep('exhaustion', 1),
          }}
        />
        <Link
          to="/dm/bags"
          search={{ owner: view.pc }}
          title={`${view.name}’s bag and purse: give, take, move and check what changed`}
          className="border-border bg-background hover:bg-accent ml-auto inline-flex h-8 items-center gap-2 rounded-lg border px-2.5 text-xs font-semibold"
        >
          <Backpack aria-hidden className="size-4" />
          <span>
            Bag<span className="hidden @4xl:inline"> and coins</span>
          </span>
        </Link>
      </div>
      {children ? <div className="border-border border-t p-3">{children}</div> : null}
    </li>
  )
}

/** The party list's column names, shown where the rows are laid out in columns. */
export function PartyHeading() {
  return (
    <div aria-hidden className={cn('hidden px-3.5', label, PARTY_COLUMNS)}>
      <span>Player</span>
      <span>Hit points</span>
      <span>On them</span>
      <span>Spent</span>
    </div>
  )
}

/** A PC with no live sheet to read yet. */
export function PcRowWithout({
  pc,
  name,
  avatar,
  children,
}: {
  pc: string
  name: string
  avatar?: string
  children: ReactNode
}) {
  return (
    <li className="border-border flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border-2 border-dashed p-3">
      <div className="@xl:w-[9.5rem] @4xl:w-[11rem]">
        <PcWho pc={pc} name={name} avatar={avatar} />
      </div>
      <p className="text-muted-foreground text-sm">{children}</p>
    </li>
  )
}
