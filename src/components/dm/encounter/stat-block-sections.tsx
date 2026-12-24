import { CircleDashed, PawPrint, Shield, Swords, Zap } from 'lucide-react'
import { Fragment, type ReactNode } from 'react'

import { RuleTerm } from '#/components/rule-term'
import { refs } from '#/data/generated/refs'
import type { AbilityTiming } from '#/definitions/stat-block'
import { ABILITY_GROUP_LABEL } from '#/lib/ability-index'
import { ABILITY_KEYS, ruleOf, ruleRef, type RuleRef } from '#/lib/rules'
import { isCreature } from '#/lib/stat-block'
import {
  formatSpeed,
  signed,
  sourceName,
  sourceUrl,
  type AnyStatBlock,
  type DerivedStats,
} from '#/lib/stat-block'
import { cn } from '#/lib/utils'

import { useDensity } from './density'

/** How each ability timing is labelled and drawn. */
export const TIMING = {
  action: { label: ABILITY_GROUP_LABEL.action, Icon: Swords },
  'bonus action': { label: ABILITY_GROUP_LABEL['bonus action'], Icon: Zap },
  reaction: { label: ABILITY_GROUP_LABEL.reaction, Icon: Shield },
  'no action': { label: ABILITY_GROUP_LABEL['no action'], Icon: CircleDashed },
  trait: { label: ABILITY_GROUP_LABEL.trait, Icon: PawPrint },
} satisfies Record<AbilityTiming, unknown>

/** "beasts", "monstrosities": a creature type as a swarm names its members. */
function plural(type: string) {
  return type.endsWith('y') ? type.slice(0, -1) + 'ies' : type + 's'
}

/** Size, creature type, challenge with its experience (a PC's level), and proficiency bonus. */
export function StatBlockHeadline({ stats, block }: { stats: AnyStatBlock; block: DerivedStats }) {
  return (
    <p className="text-muted-foreground text-sm">
      <RuleTerm rule={ruleRef(stats.size)} />{' '}
      {stats.swarmOf ? (
        <>
          swarm of <RuleTerm rule={ruleRef(stats.swarmOf)} />{' '}
          <RuleTerm rule={ruleRef(stats.type)}>
            {plural(ruleOf(ruleRef(stats.type)).name.toLowerCase())}
          </RuleTerm>
        </>
      ) : (
        <RuleTerm rule={ruleRef(stats.type)}>
          {ruleOf(ruleRef(stats.type)).name.toLowerCase()}
        </RuleTerm>
      )}{' '}
      ·{' '}
      {!isCreature(stats) ? (
        <>level {stats.level} · </>
      ) : stats.cr ? (
        <>
          <RuleTerm rule={refs.rules.challenge_rating} /> {stats.cr} ({block.experience} XP) ·{' '}
        </>
      ) : // A summoned creature, a companion, or an NPC the book prints without one has no challenge rating.
      null}
      <RuleTerm rule={refs.rules.proficiency_bonus} /> {signed(block.proficiencyBonus)}
    </p>
  )
}

/** Every saving throw as a chip with its bonus, which already includes proficiency. */
export function SavingThrows({ block }: { block: DerivedStats }) {
  const focus = useDensity() === 'focus'
  return (
    <section aria-labelledby="saves-heading" className="grid gap-1">
      <h3 id="saves-heading" className="text-muted-foreground text-xs font-semibold uppercase">
        <RuleTerm rule={refs.rules.saving_throw}>Saving throws</RuleTerm>
      </h3>
      <dl className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {ABILITY_KEYS.map((ability) => (
          <div
            key={ability}
            className={cn(
              'bg-muted/50 flex items-center justify-between rounded-md px-2.5',
              focus ? 'h-11' : 'h-8',
            )}
          >
            <dt className="text-muted-foreground text-xs font-semibold">
              <RuleTerm rule={ruleRef(ability)} />
            </dt>
            <dd className={cn('font-bold tabular-nums', focus ? 'text-xl' : 'text-base')}>
              {signed(block.saves[ability])}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

type Fact = { key: string; label: ReactNode; value: ReactNode }

/** Hit points, armor, initiative, speed, skills, senses, and damage defences as a short list. */
export function StatFacts({ stats, block }: { stats: AnyStatBlock; block: DerivedStats }) {
  const immune = [...(stats.damageImmunities ?? []), ...(stats.conditionImmunities ?? [])]
  const facts: readonly Fact[] = [
    {
      key: 'hp',
      label: <RuleTerm rule={refs.rules.hit_points}>Hit points</RuleTerm>,
      value: block.hitPoints,
    },
    {
      key: 'ac',
      label: <RuleTerm rule={refs.rules.armor_class}>Armor</RuleTerm>,
      value: stats.armor ? `${stats.ac}, ${stats.armor}` : String(stats.ac),
    },
    {
      key: 'initiative',
      label: <RuleTerm rule={refs.rules.initiative} />,
      value: signed(block.initiative),
    },
    {
      key: 'speed',
      label: <RuleTerm rule={refs.rules.speed} />,
      value: formatSpeed(stats.speed),
    },
    {
      key: 'skills',
      label: 'Skills',
      value: joined(
        block.skills.map(({ skill, bonus }) => (
          <Fragment key={skill}>
            <RuleTerm rule={ruleRef(skill)} /> {signed(bonus)}
          </Fragment>
        )),
      ),
    },
    {
      key: 'senses',
      label: 'Senses',
      value: joined([
        ...block.senses.map(({ sense, feet }) => (
          <Fragment key={sense}>
            <RuleTerm rule={ruleRef(sense)} /> {feet} ft.
          </Fragment>
        )),
        <Fragment key="passive">
          <RuleTerm rule={refs.rules.passive_perception} /> {block.passivePerception}
        </Fragment>,
      ]),
    },
    {
      key: 'slots',
      label: <RuleTerm rule={refs.rules.spell_slot}>Spell slots</RuleTerm>,
      value: stats.spellSlots?.map((count, index) => `level ${index + 1} ×${count}`).join(', '),
    },
    {
      key: 'vulnerable',
      label: <RuleTerm rule={refs.rules.vulnerability}>Vulnerable</RuleTerm>,
      value: termList(stats.damageVulnerabilities),
    },
    {
      key: 'resistant',
      label: <RuleTerm rule={refs.rules.resistance}>Resistant</RuleTerm>,
      value: joinedTerms(termList(stats.damageResistances), nonmagical(stats, 'resistances')),
    },
    {
      key: 'immune',
      label: <RuleTerm rule={refs.rules.immunity}>Immune</RuleTerm>,
      value: joinedTerms(termList(immune), nonmagical(stats, 'immunities')),
    },
    {
      // Defenses with a condition the book spells out: from spells, while in dim light.
      key: 'other-defenses',
      label: 'Also',
      value: isCreature(stats) && stats.otherDefenses ? stats.otherDefenses.join('; ') : null,
    },
  ]

  return (
    <dl className="grid gap-1 text-sm">
      {facts.map(({ key, label, value }) =>
        value ? (
          <div key={key} className="flex gap-2">
            <dt className="text-muted-foreground w-20 shrink-0">{label}</dt>
            <dd className="min-w-0">{value}</dd>
          </div>
        ) : null,
      )}
    </dl>
  )
}

/** Which SRD creatures the block adapts, and what changed, or that it is homebrew. */
export function StatSource({ stats }: { stats: AnyStatBlock }) {
  if (!isCreature(stats))
    return (
      <p className="text-muted-foreground border-border border-t pt-2 text-xs">
        From the player’s character sheet.
      </p>
    )
  // A library printing names its publication itself.
  if (!('source' in stats)) return null
  return (
    <p className="text-muted-foreground border-border border-t pt-2 text-xs">
      {stats.source.adaptedFrom.length > 0 ? (
        <>
          Adapted from SRD 5.2.1{' '}
          {stats.source.adaptedFrom.map((key, index) => (
            <span key={key}>
              {index > 0 ? ' + ' : ''}
              <a
                href={sourceUrl(key)}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2"
              >
                {sourceName(key)}
              </a>
            </span>
          ))}
          {stats.source.changes ? '. ' : '.'}
        </>
      ) : (
        'Homebrew. '
      )}
      {stats.source.changes}
    </p>
  )
}

/** Damage a 2014 creature shrugs off only from nonmagical attacks, read as the book prints it. */
function nonmagical(stats: AnyStatBlock, which: 'resistances' | 'immunities') {
  if (!isCreature(stats)) return undefined
  const types = which === 'resistances' ? stats.nonmagicalResistances : stats.nonmagicalImmunities
  const list = termList(types)
  if (!list) return undefined
  const except = stats.nonmagicalExcept ? ` that aren’t ${stats.nonmagicalExcept}` : ''
  return (
    <>
      {list} from nonmagical attacks{except}
    </>
  )
}

/** Two term lists as one, separated by a semicolon. */
function joinedTerms(first: ReactNode, second: ReactNode) {
  if (!first) return second
  if (!second) return first
  return (
    <>
      {first}; {second}
    </>
  )
}

/** Rules terms as a comma-separated list, each explained in place. */
function termList(terms: readonly RuleRef[] | undefined) {
  if (!terms?.length) return undefined
  return terms.map((term, index) => (
    <Fragment key={term.key}>
      {index > 0 ? ', ' : ''}
      <RuleTerm rule={term}>{ruleOf(term).name.toLowerCase()}</RuleTerm>
    </Fragment>
  ))
}

/** Items separated by commas. */
function joined(items: readonly ReactNode[]) {
  if (items.length === 0) return undefined
  return items.map((item, index) => (
    // oxlint-disable-next-line react/no-array-index-key -- separators follow their item
    <Fragment key={index}>
      {index > 0 ? ', ' : ''}
      {item}
    </Fragment>
  ))
}
