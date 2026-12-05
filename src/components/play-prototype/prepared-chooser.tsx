import { Check, ListChecks } from 'lucide-react'

import { contentToText } from '#/lib/campaign'
import { togglePrepared } from '#/lib/play-prototype'
import type { SheetSpell } from '#/lib/play-prototype-sheet'
import { cn } from '#/lib/utils'

import { PlayButton } from './controls'
import { GROUP_LOOK } from './groups'
import { Hint, Inline, SheetSection } from './layout'
import type { TabProps } from './tab-props'
import { Term, TermNote } from './terms'
import { TONE_TEXT } from './tones'

const byLevel = (left: SheetSpell, right: SheetSpell) =>
  left.level - right.level || left.name.localeCompare(right.name)

/**
 * Today's prepared spells: the list as it stands, and the checklist to change it, which opens by
 * itself after a long rest. Each spell carries the icon of its group.
 */
export function PreparedChooser({
  sheet,
  state,
  quiet,
  choosing,
  afterRest,
  onChoosing,
}: Pick<TabProps, 'sheet' | 'state' | 'quiet'> & {
  /** The checklist is open. */
  choosing: boolean
  /** It opened by itself because a long rest just finished. */
  afterRest: boolean
  onChoosing: (choosing: boolean) => void
}) {
  const known = sheet.known.map((key) => sheet.sheetSpells[key]!).toSorted(byLevel)
  const prepared = known.filter((spell) => state.prepared.includes(spell.key))
  const full = state.prepared.length >= sheet.preparedLimit
  const always = sheet.alwaysPrepared.map((key) => sheet.sheetSpells[key]!.name)
  return (
    <SheetSection
      id="prepared"
      title={
        <>
          <ListChecks aria-hidden />
          <Term at="prepared" term="prepared">
            Prepared spells
          </Term>
        </>
      }
      count={
        <span className="tabular-nums">
          {state.prepared.length} of {sheet.preparedLimit}
        </span>
      }
    >
      <TermNote at="prepared" />
      {choosing ? (
        <div className="bg-card overflow-hidden rounded-2xl border">
          <Inline className="border-t-0">
            <h3 className="text-[15px] font-extrabold">
              {afterRest
                ? 'You finished a long rest. Choose your prepared spells.'
                : 'Choose your prepared spells'}
            </h3>
            <Hint>
              Tick up to {sheet.preparedLimit}. You choose again after your next long rest.
              {full ? ' You’re at your limit: untick one to swap.' : ''}
            </Hint>
          </Inline>
          <div className="divide-border divide-y border-t">
            {known.map((spell) => {
              const on = state.prepared.includes(spell.key)
              const { Icon, tone } = GROUP_LOOK[spell.group]
              return (
                <button
                  key={spell.key}
                  type="button"
                  aria-pressed={on}
                  disabled={!on && full}
                  onClick={() => quiet((current) => togglePrepared(current, sheet, spell.key))}
                  className="flex min-h-[50px] w-full cursor-pointer items-center gap-2.5 px-3 py-1.5 text-left disabled:cursor-default disabled:opacity-40"
                >
                  <span
                    className={cn(
                      'border-input grid size-7 shrink-0 place-items-center rounded-lg border-2',
                      on && 'border-foreground bg-foreground text-background',
                    )}
                  >
                    <Check
                      aria-hidden
                      strokeWidth={3}
                      className={cn('size-[18px]', !on && 'invisible')}
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <b className="block leading-tight">
                      <Icon
                        aria-hidden
                        className={cn('mr-1 inline size-4 align-[-3px]', TONE_TEXT[tone])}
                      />
                      {spell.name}
                    </b>
                    <small className="text-muted-foreground line-clamp-1 text-[13px]">
                      Level {spell.level} · {contentToText(spell.entry.text[0])}
                    </small>
                  </span>
                </button>
              )
            })}
          </div>
          <Inline>
            <PlayButton block variant="primary" onClick={() => onChoosing(false)}>
              Done: {state.prepared.length} of {sheet.preparedLimit} prepared
            </PlayButton>
          </Inline>
        </div>
      ) : (
        <>
          <p className="bg-card rounded-2xl border px-3 py-2 text-[15px]">
            {prepared.length
              ? prepared.map((spell) => spell.name).join(', ')
              : 'No spells prepared.'}
            {always.length ? (
              <span className="text-muted-foreground"> · always: {always.join(', ')}</span>
            ) : null}
          </p>
          <PlayButton block size="sm" onClick={() => onChoosing(true)}>
            <Check aria-hidden /> Change prepared spells
          </PlayButton>
        </>
      )}
      {known.length ? null : (
        <Hint>
          Your build lists no spells to prepare yet. The D&amp;D Beyond import fills them.
        </Hint>
      )}
    </SheetSection>
  )
}
