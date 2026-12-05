import { Sparkle } from 'lucide-react'

import { ContentRenderer } from '#/components/content-renderer'
import { ABILITY_ICONS } from '#/lib/ability-icons'
import { suggestedCast, type CastOption } from '#/lib/play-prototype'
import type { SheetSpell } from '#/lib/play-prototype-sheet'
import { cn } from '#/lib/utils'

import { PlayButton } from './controls'
import { DetailRow, Hint, Inline } from './layout'
import { Term, TermNote } from './terms'
import { TONE_TEXT } from './tones'

/**
 * One spell in a list. Tapping the row opens its text; Cast opens the slot picker right under
 * it, with the cheapest way that works suggested.
 */
export function SpellRow({
  id,
  spell,
  open,
  onOpen,
  options,
  concentratingOn,
  onCast,
}: {
  /** Unique among the rows on screen; also names where its rule words explain themselves. */
  id: string
  spell: SheetSpell
  open: string | undefined
  onOpen: (id: string) => void
  /** The ways to pay for it now. Leave out for a spell that can't be cast today. */
  options?: readonly CastOption[]
  /** The spell being concentrated on, which casting a concentration spell would end. */
  concentratingOn?: string
  onCast?: (kind: CastOption['kind'], level: number) => void
}) {
  const Icon = (spell.icon ? ABILITY_ICONS[spell.icon] : undefined) ?? Sparkle
  const free = options?.find((option) => option.kind === 'free')
  const castId = `${id}:cast`
  const infoId = `${id}:info`
  return (
    <DetailRow
      icon={<Icon aria-hidden />}
      name={options ? spell.name : <span className="text-muted-foreground">{spell.name}</span>}
      sub={
        options
          ? [
              `Level ${spell.level}`,
              spell.time,
              spell.concentration ? 'Concentration' : '',
              free ? `free cast ${free.left} of ${free.max}` : '',
            ]
              .filter(Boolean)
              .join(' · ')
          : `Level ${spell.level} · can’t be cast today`
      }
      open={open === infoId}
      onToggle={() => onOpen(infoId)}
      right={
        options ? (
          <PlayButton
            size="sm"
            tone="slot"
            aria-expanded={open === castId}
            onClick={() => onOpen(castId)}
          >
            <Sparkle aria-hidden /> Cast
          </PlayButton>
        ) : undefined
      }
    >
      {options && onCast && open === castId ? (
        <CastPanel
          id={id}
          spell={spell}
          options={options}
          concentratingOn={concentratingOn}
          onCast={onCast}
        />
      ) : null}
      {open === infoId ? <SpellInfo spell={spell} /> : null}
    </DetailRow>
  )
}

/** Which slot to spend: every level that fits, what a bigger one adds, and what is left of each. */
function CastPanel({
  id,
  spell,
  options,
  concentratingOn,
  onCast,
}: {
  id: string
  spell: SheetSpell
  options: readonly CastOption[]
  concentratingOn?: string
  onCast: (kind: CastOption['kind'], level: number) => void
}) {
  const best = suggestedCast(options)
  return (
    <Inline>
      <h3 className="text-[15px] font-extrabold">
        <Sparkle aria-hidden className={cn('mr-1 inline size-5 align-[-4px]', TONE_TEXT.slot)} />
        Cast {spell.name}: which{' '}
        <Term at={id} term="slot">
          slot
        </Term>
        ?
      </h3>
      <TermNote at={id} />
      {spell.concentration && concentratingOn ? (
        <p className="rounded-[10px] border border-purple-400/50 bg-purple-400/10 px-2.5 py-2 text-sm">
          You’re concentrating on <b>{concentratingOn}</b>. Casting {spell.name} ends that.
        </p>
      ) : spell.concentration ? (
        <>
          <Hint>
            This starts{' '}
            <Term at={`${id}-conc`} term="conc">
              concentration
            </Term>
            .
          </Hint>
          <TermNote at={`${id}-conc`} />
        </>
      ) : null}
      {best ? null : <p>You have no slot left for this. Slots come back after a long rest.</p>}
      {options.map((option) => {
        const bigger = option.kind === 'slot' && option.level > spell.level
        return (
          <button
            key={`${option.kind}:${option.level}`}
            type="button"
            disabled={option.left <= 0}
            onClick={() => onCast(option.kind, option.level)}
            className={cn(
              'bg-card flex min-h-[58px] w-full cursor-pointer items-center gap-2.5 rounded-xl border-2 px-3 py-2 text-left disabled:cursor-default disabled:opacity-40',
              option === best && 'border-indigo-400 bg-indigo-400/15',
            )}
          >
            <span className="min-w-0 flex-1">
              <b className="block leading-tight">
                {option.kind === 'free' ? 'Free cast, no slot' : `Level ${option.level} slot`}
              </b>
              <small
                className={cn(
                  'block text-[13px]',
                  option === best
                    ? 'text-indigo-700 dark:text-indigo-200'
                    : 'text-muted-foreground',
                )}
              >
                {bigger
                  ? spell.higherLevels
                    ? `Stronger: ${spell.higherLevels}`
                    : 'Nothing extra for the bigger slot'
                  : 'The spell as written'}
              </small>
            </span>
            <span className="shrink-0 text-right">
              {option === best ? (
                <span
                  className={cn(
                    'block text-[11px] font-bold tracking-wider uppercase',
                    TONE_TEXT.slot,
                  )}
                >
                  Suggested
                </span>
              ) : null}
              <span className="text-muted-foreground text-[13px] tabular-nums">
                {option.left} of {option.max} left
              </span>
            </span>
          </button>
        )
      })}
    </Inline>
  )
}

/** The spell as the library prints it, with the facts a player checks first as chips. */
function SpellInfo({ spell }: { spell: SheetSpell }) {
  const facts = [
    `Level ${spell.level}`,
    spell.entry.castingTime,
    `Range: ${spell.entry.range}`,
    `Lasts: ${spell.entry.duration}`,
  ]
  return (
    <Inline>
      <ContentRenderer content={spell.entry.text} className="text-[15px]" />
      <div className="flex flex-wrap gap-1.5">
        {facts.map((fact) => (
          <span
            key={fact}
            className="bg-muted text-muted-foreground rounded-full border px-2 py-[3px] text-xs font-semibold"
          >
            {fact}
          </span>
        ))}
        {spell.concentration ? (
          <span
            className={cn(
              'bg-muted rounded-full border border-purple-400/50 px-2 py-[3px] text-xs font-semibold',
              TONE_TEXT.conc,
            )}
          >
            Concentration
          </span>
        ) : null}
      </div>
    </Inline>
  )
}
