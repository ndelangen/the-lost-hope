import { Dices, Eye, MessageCircle, Tent } from 'lucide-react'
import { memo, useMemo, type ReactNode } from 'react'

import { isOutOfCombat, sheetActions } from '#/lib/player-sheet-actions'
import type { CatalogueEntry } from '#/lib/player-sheet-catalogue'
import { checksByAbility } from '#/lib/player-sheet-checks'
import { bonusNow, rollNotes } from '#/lib/player-sheet-rolls'
import { signed } from '#/lib/stat-block'
import { cn } from '#/lib/utils'

import { ActionList } from './action-list'
import { CheckRow, PassiveScores } from './checks-list'
import { Hint, SheetSection } from './layout'
import { NumbersStrip } from './numbers-strip'
import { RollNotes } from './roll-notes'
import { COLUMN, type TabProps } from './tab-props'
import { TONE_TEXT } from './tones'

/**
 * The RolePlay panel: everything for the time between fights. Every skill with what you add
 * right now, the bare ability checks, passive scores, senses, languages and training, and the
 * spells and features that belong outside a fight, rituals included. The dice stay on the table.
 */
export const RolePlayTab = memo(function RolePlayTab({
  catalogue,
  companion,
  ...tab
}: TabProps & {
  catalogue: readonly CatalogueEntry[] | undefined
  /** The companion's part of the sheet, when the character has one. */
  companion: ReactNode
}) {
  const { sheet, state, open, onOpen, act } = tab
  const groups = checksByAbility(sheet.checks, sheet.scores)
  const outside = useMemo(
    () => sheetActions(sheet, state, catalogue).filter((action) => isOutOfCombat(action, sheet)),
    [sheet, state, catalogue],
  )
  // What is on you does the same to every ability check, so it is said once, above the list.
  const general = rollNotes(state, { kind: 'check', ability: 'str' })
  return (
    <>
      <NumbersStrip sheet={sheet} state={state} act={act} />
      <div className={COLUMN}>
        <SheetSection
          lead
          title={
            <>
              <Dices aria-hidden /> Skills and ability checks
            </>
          }
          count="d20 + this"
        >
          <RollNotes notes={general} />
          <div className="bg-card overflow-hidden rounded-2xl border">
            {groups.map((group) => {
              const notes = rollNotes(state, { kind: 'check', ability: group.ability })
              return (
                <section key={group.ability} className="border-b last:border-b-0">
                  <h3 className="bg-muted/60 flex min-h-8 items-center gap-2 px-3 text-xs font-bold tracking-wider uppercase">
                    <span className="min-w-0 flex-1">{group.name}</span>
                    <span className="text-muted-foreground font-semibold tracking-normal normal-case">
                      any other {group.name} check
                    </span>
                    <b
                      className={cn(
                        'min-w-[38px] pr-1 text-right text-[15px] tabular-nums',
                        notes.length > 0 && TONE_TEXT.cond,
                      )}
                    >
                      {signed(bonusNow(group.modifier, notes))}
                    </b>
                  </h3>
                  {group.checks.length ? (
                    <ul className="divide-border m-0 list-none divide-y p-0">
                      {group.checks.map((check) => (
                        <CheckRow
                          key={check.key}
                          check={check}
                          on={state}
                          open={open === `check:${check.key}`}
                          onToggle={() => onOpen(`check:${check.key}`)}
                        />
                      ))}
                    </ul>
                  ) : null}
                </section>
              )
            })}
          </div>
          <Hint>
            The DM names the skill; you roll a d20 and add the number. “Trained” adds your
            proficiency bonus, “expert” adds it twice.
          </Hint>
        </SheetSection>
      </div>

      <div className={COLUMN}>
        <SheetSection
          // On a wide screen it stands beside the skills, at the top of the panel.
          lead
          title={
            <>
              <Eye aria-hidden /> Passive scores and senses
            </>
          }
        >
          <PassiveScores checks={sheet.checks} on={state} />
          {sheet.senses.length ? (
            <dl className="bg-card grid grid-cols-2 gap-x-4 gap-y-1 rounded-2xl border p-3 text-[15px]">
              {sheet.senses.map((sense) => (
                <div key={sense.label} className="flex justify-between gap-2">
                  <dt>{sense.label}</dt>
                  <dd className="font-bold tabular-nums">{sense.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </SheetSection>

        <SheetSection
          title={
            <>
              <Tent aria-hidden /> Outside a fight
            </>
          }
        >
          <ActionList
            actions={outside}
            place="roleplay"
            where="roleplay"
            tab={tab}
            empty="None of your spells or features is for outside a fight."
          />
          <Hint>
            Rituals cost no slot when you take ten minutes longer. Everything else you can do is
            under Combat.
          </Hint>
        </SheetSection>

        <SheetSection
          title={
            <>
              <MessageCircle aria-hidden /> Languages and training
            </>
          }
        >
          <dl className="bg-card grid gap-1.5 rounded-2xl border p-3 text-[15px]">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <dt className="text-muted-foreground w-[84px] shrink-0 text-[13px] font-bold uppercase">
                Languages
              </dt>
              <dd className="min-w-0 flex-1 font-semibold">
                {sheet.languages.length ? (
                  sheet.languages.join(', ')
                ) : (
                  <span className="text-muted-foreground font-normal">Not recorded yet</span>
                )}
              </dd>
            </div>
            {sheet.proficiencies.map((entry) => (
              <div key={entry.label} className="flex flex-wrap items-baseline gap-x-2">
                <dt className="text-muted-foreground w-[84px] shrink-0 text-[13px] font-bold uppercase">
                  {entry.label}
                </dt>
                <dd className="min-w-0 flex-1 font-semibold">{entry.value}</dd>
              </div>
            ))}
          </dl>
          <Hint>
            A check with a tool you’re trained in adds your proficiency bonus (
            {signed(sheet.block.proficiencyBonus)}) to the ability the DM names.
          </Hint>
        </SheetSection>
        {companion}
      </div>
    </>
  )
})
