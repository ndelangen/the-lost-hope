import { ContentRenderer } from '#/components/content-renderer'
import { RuleTerm } from '#/components/rule-term'
import { refs } from '#/data/generated/refs'
import type { Equipment } from '#/definitions/library'

/** "2 lb.", "½ lb.": a weight as the books print it. */
function weight(pounds: number) {
  const whole = Math.floor(pounds)
  const part = pounds - whole === 0.5 ? '½' : pounds - whole === 0.25 ? '¼' : ''
  return `${whole || !part ? whole : ''}${part} lb.`
}

const DEXTERITY = { full: ' + Dex modifier', 'max 2': ' + Dex modifier (max 2)', none: '' } as const

/** A weapon's damage, properties and mastery, as the weapons table prints them. */
function WeaponLine({ weapon }: { weapon: NonNullable<Equipment['weapon']> }) {
  const properties = weapon.properties.map((rule, index) => (
    <span key={rule.key}>
      {index ? ', ' : null}
      <RuleTerm rule={rule} />
      {rule.key === 'versatile' && weapon.versatile ? ` (${weapon.versatile})` : null}
      {(rule.key === 'thrown' || rule.key === 'ammunition') && weapon.range
        ? ` (range ${weapon.range[0]}/${weapon.range[1]})`
        : null}
    </span>
  ))
  return (
    <dl className="grid grid-cols-[max-content_1fr] gap-x-3 gap-y-1 text-sm">
      <dt className="font-medium">Damage</dt>
      <dd>
        {weapon.damage.dice} <RuleTerm rule={weapon.damage.type} />
      </dd>
      {weapon.attack === 'ranged' &&
      weapon.range &&
      !weapon.properties.some(({ key }) => key === 'ammunition') ? (
        <>
          <dt className="font-medium">
            <RuleTerm rule={refs.rules.range} />
          </dt>
          <dd>
            {weapon.range[0]}/{weapon.range[1]} ft.
          </dd>
        </>
      ) : null}
      <dt className="font-medium">Properties</dt>
      <dd>{properties.length ? properties : '—'}</dd>
      {weapon.mastery ? (
        <>
          <dt className="font-medium">Mastery</dt>
          <dd>
            <RuleTerm rule={weapon.mastery} />
          </dd>
        </>
      ) : null}
    </dl>
  )
}

/** Armor's AC, Strength and Stealth, as the armor table prints them. */
function ArmorLine({ armor }: { armor: NonNullable<Equipment['armor']> }) {
  return (
    <dl className="grid grid-cols-[max-content_1fr] gap-x-3 gap-y-1 text-sm">
      <dt className="font-medium">
        <RuleTerm rule={refs.rules.armor_class} />
      </dt>
      <dd>
        {armor.kind === 'shield' ? `+${armor.ac}` : `${armor.ac}${DEXTERITY[armor.dexterity]}`}
      </dd>
      {armor.strength ? (
        <>
          <dt className="font-medium">Strength</dt>
          <dd>{armor.strength}</dd>
        </>
      ) : null}
      {armor.stealthDisadvantage ? (
        <>
          <dt className="font-medium">
            <RuleTerm rule={refs.rules.stealth} />
          </dt>
          <dd>
            <RuleTerm rule={refs.rules.disadvantage} />
          </dd>
        </>
      ) : null}
    </dl>
  )
}

/** A typed piece of equipment's printed rules: its kind, price and weight, then its text. */
export function EquipmentRules({ item }: { item: Equipment }) {
  const kind = item.detail ? `${item.category} (${item.detail})` : item.category
  const facts = [
    kind,
    item.price
      ? `${item.price.amount.toLocaleString('en')} ${item.price.coin.toUpperCase()}${item.priceEstimated ? ' (estimate)' : ''}`
      : '',
    item.weight ? weight(item.weight) : '',
  ].filter(Boolean)
  return (
    <section aria-label="Rules" className="grid gap-2">
      <h2 className="text-lg font-semibold">Rules</h2>
      <p className="text-sm italic">{facts.join(' · ')}</p>
      {item.weapon ? <WeaponLine weapon={item.weapon} /> : null}
      {item.armor ? <ArmorLine armor={item.armor} /> : null}
      <div className="grid gap-2 text-sm">
        <ContentRenderer content={item.text} />
      </div>
    </section>
  )
}
