import { useEffect, useState } from 'react'

import { AreaDiagram } from '#/components/area-diagram'
import { ContentRenderer } from '#/components/content-renderer'
import { HoverPreview } from '#/components/ui/hover-preview'
import { spellNames } from '#/data/generated/spell-names'
import type { EntityRef } from '#/definitions/kind'
import type { Spell } from '#/definitions/library'
import { loadSpell } from '#/lib/load-spell'
import { spellArea } from '#/lib/spell-area'

/**
 * A spell named in rules text: hover, focus, or tap shows the full spell. Spell text loads on
 * first use, so pages that never show a spell don't carry the spell list.
 */
export function SpellTerm({ spell: ref }: { spell: EntityRef<'spell'> }) {
  const [loaded, setLoaded] = useState<{ spell: Spell; label: string } | undefined>()
  // The spell list loads the first time someone hovers or focuses a spell, not with the page.
  const load = () => {
    if (loaded) return
    void Promise.all([loadSpell(ref), import('#/lib/spell-level-label')]).then(
      ([spell, { spellLevelLabel }]) => {
        if (spell) setLoaded({ spell, label: spellLevelLabel(spell) })
      },
    )
  }
  const name = spellNames[ref.key] ?? ref.key
  return (
    <HoverPreview
      interactive
      content={
        loaded ? (
          <span className="grid max-w-md gap-1.5 py-0.5 text-sm leading-snug font-normal">
            <SpellFacts spell={loaded.spell} label={loaded.label} />
          </span>
        ) : (
          name
        )
      }
    >
      <button
        type="button"
        onPointerEnter={load}
        onFocus={load}
        className="focus-visible:ring-ring/50 decoration-muted-foreground/70 cursor-help rounded-sm italic underline decoration-dotted underline-offset-4 outline-none focus-visible:ring-3"
      >
        {name}
      </button>
    </HoverPreview>
  )
}

/** A spell's name, level, casting facts, its text as the book prints it, and its area drawn. */
function SpellFacts({ spell, label }: { spell: Spell; label: string }) {
  const area = spellArea(spell.text)
  return (
    <>
      <span className="flex items-baseline justify-between gap-3">
        <strong className="text-base">{spell.name}</strong>
        <span className="text-muted-foreground text-xs">{label}</span>
      </span>
      <span className="text-muted-foreground text-xs">
        {spell.castingTime} · {spell.range} · {spell.components} · {spell.duration}
      </span>
      <ContentRenderer content={spell.text} />
      {area ? <AreaDiagram shape={area.shape} area={area} /> : null}
    </>
  )
}

/**
 * The library spell an ability writes out, folded under it: open it to read the whole spell. Its
 * text loads when opened.
 */
export function SpellUnfold({ spell: ref }: { spell: EntityRef<'spell'> }) {
  const [open, setOpen] = useState(false)
  const [loaded, setLoaded] = useState<{ spell: Spell; label: string } | undefined>()
  useEffect(() => {
    if (!open || loaded) return
    let live = true
    void Promise.all([loadSpell(ref), import('#/lib/spell-level-label')]).then(
      ([spell, { spellLevelLabel }]) => {
        if (live && spell) setLoaded({ spell, label: spellLevelLabel(spell) })
      },
    )
    return () => {
      live = false
    }
  }, [open, loaded, ref])
  const name = spellNames[ref.key] ?? ref.key
  return (
    <div className="grid gap-1.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="cursor-pointer justify-self-start text-sm font-semibold underline underline-offset-2"
      >
        {open ? `Hide the spell` : `Read the whole spell: ${name}`}
      </button>
      {open ? (
        <div className="border-border grid gap-1.5 border-l-2 pl-3 text-sm leading-snug">
          {loaded ? <SpellFacts spell={loaded.spell} label={loaded.label} /> : <span>{name}…</span>}
        </div>
      ) : null}
    </div>
  )
}
