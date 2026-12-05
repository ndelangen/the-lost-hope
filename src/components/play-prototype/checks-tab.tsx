import { checksByAbility } from '#/lib/play-prototype-checks'
import { signed } from '#/lib/stat-block'

import { CheckRow, PassiveScores } from './checks-list'
import { Hint, RowList, SheetSection } from './layout'
import { COLUMN, type TabProps } from './tab-props'

/**
 * Design option "A Checks tab": every skill under the ability it uses, with what you add to the
 * d20, your passive scores, and a warning on each skill a condition changes.
 */
export function ChecksTab({ sheet, state, open, onOpen }: TabProps) {
  const groups = checksByAbility(sheet.checks, sheet.scores)
  const half = Math.ceil(groups.length / 2)
  const section = (group: (typeof groups)[number]) => (
    <SheetSection
      key={group.ability}
      title={group.name}
      count={<span className="tabular-nums">plain check {signed(group.modifier)}</span>}
    >
      {group.checks.length ? (
        <RowList>
          {group.checks.map((check) => {
            const id = `check:${check.key}:info`
            return (
              <CheckRow
                key={check.key}
                check={check}
                effects={state.effects}
                open={open === id}
                onToggle={() => onOpen(id)}
              />
            )
          })}
        </RowList>
      ) : (
        <Hint>
          No skill uses {group.name}. When the DM asks for a plain {group.name} check, add{' '}
          {signed(group.modifier)}.
        </Hint>
      )}
    </SheetSection>
  )
  return (
    <>
      <div className={COLUMN}>
        <SheetSection title="Passive scores">
          <PassiveScores checks={sheet.checks} effects={state.effects} />
        </SheetSection>
        {groups.slice(0, half).map(section)}
      </div>
      <div className={COLUMN}>
        {groups.slice(half).map(section)}
        <Hint>You roll the d20 at the table. The number here is what you add to it.</Hint>
      </div>
    </>
  )
}
