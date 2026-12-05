import { createContext, useContext, type ReactNode } from 'react'

import { RuleTerm } from '#/components/rule-term'
import { ruleRef, type RuleKey } from '#/lib/rules'

/**
 * The player's own setting for how much the sheet explains: with help off, the hint lines and the
 * tappable rule words go quiet and only the numbers and buttons stay.
 */
const HelpContext = createContext(true)

export const HelpProvider = HelpContext.Provider

export function useHelp() {
  return useContext(HelpContext)
}

/**
 * A word from the rules, explained on hover or tap the way the DM's encounter tool does it. With
 * help off it is plain text.
 */
export function Rule({ rule, children }: { rule: RuleKey; children: ReactNode }) {
  if (!useHelp()) return <>{children}</>
  return (
    <RuleTerm rule={ruleRef(rule)} className="font-[inherit] tracking-[inherit]">
      {children}
    </RuleTerm>
  )
}
