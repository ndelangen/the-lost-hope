import { Check, Sparkle } from 'lucide-react'

import { contentToText } from '#/lib/campaign'
import { adjustSlot, cast, castOptions, slotsLeft, togglePrepared } from '#/lib/play-prototype'
import type { SheetSpell } from '#/lib/play-prototype-sheet'
import { signed } from '#/lib/stat-block'
import { cn } from '#/lib/utils'

import { Pips, PlayButton } from './controls'
import { Hint, Inline, RowList, SheetSection } from './layout'
import { SpellRow } from './spell-row'
import { COLUMN, type TabProps } from './tab-props'
import { Term, TermNote } from './terms'
import { TONE_TEXT } from './tones'

const byLevel = (left: SheetSpell, right: SheetSpell) =>
  left.level - right.level || left.name.localeCompare(right.name)

/**
 * The Spells tab: slots as dots, the spells that are always prepared, today's prepared spells
 * with a Cast button each, and the ones known but not prepared. After a long rest it opens on
 * choosing the prepared spells.
 */
export function SpellsTab({
  sheet,
  state,
  open,
  onOpen,
  act,
  quiet,
  choosing,
  afterRest,
  onChoosing,
}: TabProps & {
  /** The prepared-spells checklist is open. */
  choosing: boolean
  /** It opened by itself because a long rest just finished. */
  afterRest: boolean
  onChoosing: (choosing: boolean) => void
}) {
  const known = sheet.known.map((key) => sheet.sheetSpells[key]!).toSorted(byLevel)
  const prepared = known.filter((spell) => state.prepared.includes(spell.key))
  const others = known.filter((spell) => !state.prepared.includes(spell.key))
  const full = state.prepared.length >= sheet.preparedLimit
  const concentratingOn = state.concentration
    ? sheet.sheetSpells[state.concentration.spell]?.name
    : undefined
  const castable = (spell: SheetSpell, place: string) => (
    <SpellRow
      key={spell.key}
      id={`${place}:${spell.key}`}
      spell={spell}
      open={open}
      onOpen={onOpen}
      options={castOptions(state, sheet, spell.key)}
      concentratingOn={concentratingOn}
      onCast={(kind, level) => act((current) => cast(current, sheet, spell.key, kind, level))}
    />
  )

  const slotsColumn = (
    <div className={COLUMN}>
      <SheetSection
        title={
          <Term at="slots" term="slot">
            Spell slots
          </Term>
        }
      >
        <TermNote at="slots" />
        <RowList>
          {sheet.slots.map((max, index) => {
            const level = index + 1
            const left = slotsLeft(state, sheet, level)
            return (
              // oxlint-disable-next-line react/no-array-index-key -- slot levels are positional
              <li key={index} className="flex min-h-[60px] items-center gap-2.5 py-1 pr-2 pl-3">
                <span className="grid w-7 shrink-0 place-items-center">
                  <Sparkle aria-hidden className={cn('size-5', TONE_TEXT.slot)} />
                </span>
                <span className="min-w-0 flex-1">
                  <b className="block leading-tight">Level {level} slots</b>
                  <small className="text-muted-foreground block text-[13px] tabular-nums">
                    {left} of {max} left
                  </small>
                </span>
                <Pips
                  tone="slot"
                  max={max}
                  left={left}
                  label={`Level ${level} slot`}
                  onChange={(by) => quiet((current) => adjustSlot(current, sheet, level, by))}
                />
              </li>
            )
          })}
        </RowList>
        <Hint>
          Casting spends a slot for you. Tap a dot only to fix a mistake.
          {sheet.spellSaveDc !== undefined && sheet.spellAttack !== undefined ? (
            <>
              {' '}
              <Term at="dc" term="dc">
                Spell save DC
              </Term>{' '}
              <b className="text-foreground tabular-nums">{sheet.spellSaveDc}</b> · spell attack{' '}
              <b className="text-foreground tabular-nums">{signed(sheet.spellAttack)}</b>
            </>
          ) : null}
        </Hint>
        <TermNote at="dc" />
      </SheetSection>
      <SheetSection title="Always prepared">
        <RowList>
          {sheet.alwaysPrepared.map((key) => castable(sheet.sheetSpells[key]!, 'always'))}
        </RowList>
      </SheetSection>
    </div>
  )

  const preparedColumn = (
    <div className={COLUMN}>
      <SheetSection
        title={
          <Term at="prepared" term="prepared">
            Prepared
          </Term>
        }
        count={
          <span className="tabular-nums">
            {state.prepared.length} of {sheet.preparedLimit}
          </span>
        }
      >
        <TermNote at="prepared" />
        <PlayButton block aria-expanded={choosing} onClick={() => onChoosing(!choosing)}>
          <Check aria-hidden /> {choosing ? 'Close' : 'Change prepared spells'}
        </PlayButton>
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
                return (
                  <button
                    key={spell.key}
                    type="button"
                    aria-pressed={on}
                    disabled={!on && full}
                    onClick={() => quiet((current) => togglePrepared(current, sheet, spell.key))}
                    className="flex min-h-[54px] w-full cursor-pointer items-center gap-3 px-3 py-1.5 text-left disabled:cursor-default disabled:opacity-40"
                  >
                    <span
                      className={cn(
                        'border-input grid size-7 shrink-0 place-items-center rounded-lg border-2',
                        on && 'border-indigo-400 bg-indigo-400 text-indigo-950',
                      )}
                    >
                      <Check
                        aria-hidden
                        strokeWidth={3}
                        className={cn('size-[18px]', !on && 'invisible')}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <b className="block leading-tight">{spell.name}</b>
                      <small className="text-muted-foreground line-clamp-2 text-[13px]">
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
          <RowList>
            {prepared.length ? (
              prepared.map((spell) => castable(spell, 'prepared'))
            ) : (
              <li className="bg-muted/60 p-3 text-[15px]">No spells prepared.</li>
            )}
          </RowList>
        )}
      </SheetSection>
      {choosing || !others.length ? null : (
        <SheetSection title="Known, not prepared today">
          <RowList>
            {others.map((spell) => (
              <SpellRow
                key={spell.key}
                id={`known:${spell.key}`}
                spell={spell}
                open={open}
                onOpen={onOpen}
              />
            ))}
          </RowList>
        </SheetSection>
      )}
      <Hint>
        Prototype note: this spell list is a sample. Your real list comes from your build.
      </Hint>
    </div>
  )

  return afterRest ? (
    <>
      {preparedColumn}
      {slotsColumn}
    </>
  ) : (
    <>
      {slotsColumn}
      {preparedColumn}
    </>
  )
}
