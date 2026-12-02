import type { ReactNode } from 'react'

import { Stack } from '#/components/ui/layout'
import type { VehicleSpec } from '#/lib/vehicle-view'

/** A vehicle's spec sheet: its specs as a grid, then its guns, decks and people as lists. */
export function VehicleSheet({
  specs,
  armament,
  decks,
  people,
}: {
  specs: VehicleSpec[]
  armament: { key: string; label: string; where?: ReactNode }[]
  decks: ReactNode[]
  people: { label: string; who: ReactNode }[]
}) {
  return (
    <Stack gap="lg">
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {specs.map((spec) => (
          <div key={spec.label} className="border-border grid gap-1 rounded-lg border p-3">
            <dt className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
              {spec.label}
            </dt>
            <dd className="font-medium">{spec.value}</dd>
          </div>
        ))}
      </dl>
      {people.length > 0 ? (
        <dl className="flex flex-wrap gap-x-8 gap-y-3">
          {people.map((person) => (
            <div key={person.label} className="grid gap-1">
              <dt className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                {person.label}
              </dt>
              <dd>{person.who}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {armament.length > 0 ? (
        <Section title="Armament">
          <ul className="grid gap-1">
            {armament.map((weapon) => (
              <li key={weapon.key}>
                <span className="font-medium">{weapon.label}</span>
                {weapon.where ? (
                  <span className="text-muted-foreground">, {weapon.where}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
      {decks.length > 0 ? (
        <Section title="Decks">
          <ul className="flex flex-wrap gap-2">
            {decks.map((deck, index) => (
              <li key={index}>{deck}</li>
            ))}
          </ul>
        </Section>
      ) : null}
    </Stack>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack as="section" gap="sm">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </Stack>
  )
}
