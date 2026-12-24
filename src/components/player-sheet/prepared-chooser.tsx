import { Check, ChevronDown, ListChecks, Repeat2 } from 'lucide-react'
import { useState } from 'react'

import { ContentRenderer } from '#/components/content-renderer'
import { contentToText } from '#/lib/campaign'
import { canToggle, preparedIn, togglePrepared } from '#/lib/player-sheet'
import type { SheetPreparing, SheetSpell } from '#/lib/player-sheet-build'
import { cn } from '#/lib/utils'

import { PlayButton } from './controls'
import { GROUP_LOOK } from './groups'
import { Hint, Inline, SheetSection } from './layout'
import type { TabProps } from './tab-props'
import { Term, TermNote } from './terms'
import { TONE_TEXT } from './tones'

const byLevel = (left: SheetSpell, right: SheetSpell) =>
  left.level - right.level || left.name.localeCompare(right.name)

/** When a class may change its prepared spells, in the player's voice. */
function changeRule({ change, name, spellbook }: SheetPreparing) {
  const from = spellbook ? ' You choose from your spellbook.' : ''
  if (change.when === 'level')
    return `Once your list is full, you can swap one spell each time you gain a ${name} level.${from}`
  return change.count === 'one'
    ? `Once your list is full, you can swap one spell after each long rest.${from}`
    : `You can change any of them after a long rest.${from}`
}

/**
 * Today's prepared spells: the list as it stands, and the checklist to change it, which opens by
 * itself after a long rest for a class that changes then. Each class has its own list and limit.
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
  const prepared = sheet.known
    .filter((key) => state.prepared.includes(key))
    .map((key) => sheet.sheetSpells[key]!)
    .toSorted(byLevel)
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
          {prepared.length} of {sheet.preparedLimit}
        </span>
      }
    >
      <TermNote at="prepared" />
      {choosing ? (
        <>
          {afterRest ? (
            <h3 className="text-[15px] font-extrabold">
              You finished a long rest. Check your prepared spells.
            </h3>
          ) : null}
          {sheet.preparing.map((list) => (
            <ClassChoices
              key={list.name}
              list={list}
              sheet={sheet}
              state={state}
              quiet={quiet}
              rested={afterRest}
            />
          ))}
          <PlayButton block variant="primary" onClick={() => onChoosing(false)}>
            Done: {prepared.length} of {sheet.preparedLimit} prepared
          </PlayButton>
        </>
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
          {sheet.known.length ? (
            <PlayButton block size="sm" onClick={() => onChoosing(true)}>
              <Check aria-hidden /> Change prepared spells
            </PlayButton>
          ) : null}
        </>
      )}
    </SheetSection>
  )
}

/**
 * The spells one class can prepare, by level. A class that swaps one at a time shows a full list
 * as it is until the player says they may swap.
 */
function ClassChoices({
  list,
  sheet,
  state,
  quiet,
  rested,
}: Pick<TabProps, 'sheet' | 'state' | 'quiet'> & {
  list: SheetPreparing
  /** A long rest just finished, so a class that swaps then may. */
  rested: boolean
}) {
  const picked = preparedIn(state, list)
  const [swapping, setSwapping] = useState<readonly string[] | undefined>(
    rested && list.swapsOne && list.change.when === 'long rest' && picked.length >= list.limit
      ? picked
      : undefined,
  )
  const [reading, setReading] = useState<string>()
  const full = picked.length >= list.limit
  const locked = list.swapsOne && full && !swapping
  const swapped = full && swapping?.some((key) => !picked.includes(key))
  const spells = list.spells.map((key) => sheet.sheetSpells[key]!).toSorted(byLevel)
  const levels = [...new Set(spells.map((spell) => spell.level))]
  return (
    <div className="bg-card overflow-hidden rounded-2xl border">
      <Inline className="border-t-0">
        <h3 className="flex items-baseline gap-2 text-[15px] font-extrabold">
          {list.name}
          <span className="text-muted-foreground ml-auto text-[13px] tabular-nums">
            {picked.length} of {list.limit}
          </span>
        </h3>
        <Hint>
          {changeRule(list)}
          {swapped
            ? ' You’ve made your swap.'
            : full && !locked
              ? ' Your list is full: untick one to swap it.'
              : ''}
        </Hint>
        {locked ? (
          <PlayButton block size="sm" onClick={() => setSwapping(picked)}>
            <Repeat2 aria-hidden />
            {list.change.when === 'level'
              ? `I gained a ${list.name} level: swap one`
              : 'I finished a long rest: swap one'}
          </PlayButton>
        ) : null}
      </Inline>
      {levels.map((level) => (
        <section key={level} aria-label={`Level ${level}`}>
          <h4 className="bg-muted text-muted-foreground border-t px-3 py-1 text-xs font-bold">
            Level {level}
          </h4>
          <ul className="divide-border m-0 list-none divide-y border-t p-0">
            {spells
              .filter((spell) => spell.level === level)
              .map((spell) => {
                const on = picked.includes(spell.key)
                const { Icon, tone } = GROUP_LOOK[spell.group]
                const open = reading === spell.key
                const can = canToggle(state, list, spell.key, swapping)
                return (
                  <li key={spell.key}>
                    <div className="flex items-stretch">
                      <button
                        type="button"
                        aria-pressed={on}
                        disabled={!can}
                        onClick={() =>
                          quiet((current) => togglePrepared(current, sheet, spell.key))
                        }
                        className={cn(
                          'flex min-h-[50px] min-w-0 flex-1 cursor-pointer items-center gap-2.5 py-1.5 pl-3 text-left disabled:cursor-default',
                          !can && !on && 'opacity-50',
                        )}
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
                          {open ? null : (
                            <small className="text-muted-foreground line-clamp-1 text-[13px]">
                              {contentToText(spell.entry.text[0])}
                            </small>
                          )}
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-label={`What ${spell.name} does`}
                        onClick={() => setReading(open ? undefined : spell.key)}
                        className="text-muted-foreground grid w-11 shrink-0 cursor-pointer place-items-center"
                      >
                        <ChevronDown aria-hidden className={cn('size-5', open && 'rotate-180')} />
                      </button>
                    </div>
                    {open ? (
                      <Inline>
                        <Hint>
                          {spell.entry.castingTime} · {spell.entry.range} · {spell.entry.duration}
                        </Hint>
                        <ContentRenderer content={spell.entry.text} className="text-[15px]" />
                      </Inline>
                    ) : null}
                  </li>
                )
              })}
          </ul>
        </section>
      ))}
    </div>
  )
}
