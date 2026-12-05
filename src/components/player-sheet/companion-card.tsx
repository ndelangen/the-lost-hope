import { PawPrint } from 'lucide-react'
import { useState } from 'react'

import { AbilityTextView } from '#/components/dm/encounter/ability-text'
import {
  adjustCompanionUse,
  companionNow,
  dismissCompanion,
  healCompanion,
  hurtCompanion,
} from '#/lib/player-sheet'
import type { CompanionBlock } from '#/lib/player-sheet-companion'
import { cn } from '#/lib/utils'

import { ActionRow } from './action-row'
import { Pips, PlayButton } from './controls'
import { Hint, Inline, RowList, SheetSection } from './layout'
import type { TabProps } from './tab-props'
import { TONE_TEXT } from './tones'

/**
 * Your companion on your sheet: whether it is at your side (one you keep always is), its own hit
 * points and numbers, and what it can do as rows in the same three colours as your own.
 */
export function CompanionCard({
  name,
  spellName,
  block,
  tab,
  onSummon,
}: {
  name: string
  /** The spell that summons it; none for a companion you keep. */
  spellName: string | undefined
  /** Its stat block (at the slot it was summoned with); undefined while the library loads. */
  block: CompanionBlock | undefined
  tab: TabProps
  /** Show where the summoning spell is cast. */
  onSummon: () => void
}) {
  const [amount, setAmount] = useState('')
  const { sheet, state, open, onOpen, act, quiet } = tab
  const companion = companionNow(state, sheet)
  const title = (
    <>
      <PawPrint aria-hidden /> {name}
    </>
  )
  if (!companion)
    return (
      <SheetSection title={title} count="not summoned">
        <p className="text-muted-foreground flex flex-wrap items-center gap-2 rounded-xl border border-dashed px-3 py-2 text-sm">
          <span className="min-w-0 flex-1">Not at your side. Cast {spellName} to summon it.</span>
          <button
            type="button"
            onClick={onSummon}
            className="text-foreground cursor-pointer font-bold underline underline-offset-2"
          >
            Show {spellName}
          </button>
        </p>
      </SheetSection>
    )
  if (!block)
    return (
      <SheetSection title={title}>
        <p className="text-muted-foreground text-sm">Loading its stat block…</p>
      </SheetSection>
    )
  const hp = Math.max(0, block.maxHp - companion.damage)
  const typed = Number(amount)
  const change = (kind: 'hurt' | 'heal') => {
    act(
      (current) =>
        kind === 'hurt'
          ? hurtCompanion(current, sheet, typed, block.maxHp)
          : healCompanion(current, sheet, typed),
      { keepOpen: true },
    )
    setAmount('')
  }
  return (
    <SheetSection
      title={title}
      count={spellName ? `summoned with a level ${companion.level} slot` : undefined}
    >
      <div className="bg-card grid gap-2 rounded-2xl border p-2.5">
        <div className="grid grid-cols-3 gap-[5px] text-center">
          {[
            { label: 'HP', value: `${hp} / ${block.maxHp}`, low: hp <= block.maxHp / 4 },
            { label: 'AC', value: block.ac },
            { label: 'Speed', value: block.speed },
          ].map((fact) => (
            <div key={fact.label} className="bg-muted/60 rounded-xl px-1 py-1">
              <span className="text-muted-foreground block text-[10px] font-bold uppercase">
                {fact.label}
              </span>
              <b className={cn('text-[15px] tabular-nums', fact.low && TONE_TEXT.hurt)}>
                {fact.value}
              </b>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <input
            className="border-input bg-background focus:outline-primary h-11 w-full min-w-0 flex-1 rounded-xl border-2 px-3 text-[17px] font-semibold tabular-nums focus:outline-2 focus:outline-offset-1"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="How much?"
            aria-label={`Damage or healing for ${name}`}
            value={amount}
            onChange={(event) => setAmount(event.target.value.replace(/\D/g, ''))}
          />
          <PlayButton size="sm" tone="hurt" disabled={!(typed > 0)} onClick={() => change('hurt')}>
            Damage
          </PlayButton>
          <PlayButton
            size="sm"
            tone="heal"
            disabled={!(typed > 0) || companion.damage === 0}
            onClick={() => change('heal')}
          >
            Heal
          </PlayButton>
        </div>
      </div>
      <RowList>
        {block.abilities.map((ability) => {
          const id = `companion:${ability.key}`
          const left = ability.uses ? ability.uses - (companion.spent[ability.key] ?? 0) : undefined
          return (
            <ActionRow
              key={ability.key}
              name={ability.name}
              icon={ability.icon}
              group={ability.group}
              summary={
                left === undefined
                  ? ability.summary
                  : `${left} of ${ability.uses} · ${ability.when}`
              }
              dimmed={left === 0 ? 'Used up' : undefined}
              open={open === id}
              onToggle={() => onOpen(id)}
            >
              <Inline>
                <p className="text-sm font-semibold">
                  {ability.when}
                  {ability.summary ? ` · ${ability.summary}` : ''}
                </p>
                {ability.text.length ? (
                  <p>
                    <AbilityTextView text={ability.text} block={block.block} />
                  </p>
                ) : null}
                {ability.uses ? (
                  <div className="flex items-center gap-2">
                    <Hint className="flex-1">
                      Back after a long rest. Tap a dot when it is used.
                    </Hint>
                    <Pips
                      max={ability.uses}
                      left={left ?? 0}
                      label={ability.name}
                      onChange={(by) =>
                        quiet((current) =>
                          adjustCompanionUse(current, sheet, ability.key, ability.uses!, by),
                        )
                      }
                    />
                  </div>
                ) : null}
              </Inline>
            </ActionRow>
          )
        })}
      </RowList>
      {spellName ? (
        <div className="flex flex-wrap items-center gap-2">
          <PlayButton
            size="sm"
            variant="plain"
            onClick={() => act((current) => dismissCompanion(current, sheet))}
          >
            Dismiss
          </PlayButton>
          <Hint className="min-w-0 flex-1">
            It shares your initiative, and disappears at 0 HP or if you die.
          </Hint>
        </div>
      ) : (
        <Hint>A long rest brings it back to full hit points.</Hint>
      )}
    </SheetSection>
  )
}
