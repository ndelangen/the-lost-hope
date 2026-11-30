import {
  ChevronRight,
  Minus,
  Plus,
  RotateCcw,
  ThumbsDown,
  ThumbsUp,
  UserPlus,
  X,
} from 'lucide-react'
import { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react'
import { GiCardDraw } from 'react-icons/gi'

import { DECK_TONES, DeckCardBack, DeckCardFace, DeckCardFlip } from '#/components/deck-card-face'
import { EntityReference } from '#/components/entity-reference'
import type { EntityRef } from '#/definitions/kind'
import { activePcs, cardAnchor, entityRefForSlug, refLink } from '#/lib/campaign'
import {
  type CardTone,
  type DeckCard,
  type DeckMode,
  type Seat,
  DECK_MODES,
  afterDraw,
  buildDeck,
  cardStatus,
  drawCards,
  owed,
} from '#/lib/deck'
import { cn } from '#/lib/utils'

const TONE_BADGES: Record<CardTone, string> = {
  good: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
  mixed: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200',
  bad: 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200',
}

/** The pause between two cards of one draw turning over. */
const FLIP_STAGGER_MS = 450

const chipClass = (active: boolean) =>
  cn(
    'border-border rounded-md border px-2.5 py-1',
    active ? 'bg-foreground text-background' : 'hover:bg-muted',
  )

/** How long the shuffle plays before the deck can be drawn from again. */
const SHUFFLE_MS = 1300
/** Card backs that riffle in the shuffle, half from each side. */
const RIFFLE_CARDS = 8

type Drawer = EntityRef<'pc' | 'npc'>
const sameDrawer = (a: Drawer, b: Drawer) => a.ref === b.ref && a.key === b.key

/**
 * A card-drawing game's table: every card face to open and read, and, for the DM, the draw tool
 * (pick which cards are in the deck, draw some, shuffle them back).
 */
export function DeckTable({
  cards: deckCards,
  back,
  drawing,
}: {
  cards: readonly (DeckCard & { slug: string })[]
  /** The artwork on the back of the deck's cards. */
  back?: string
  /** Show the draw tool; without it the table only lists the cards. */
  drawing: boolean
}) {
  const byKey = useMemo(() => new Map(deckCards.map((card) => [card.key, card])), [deckCards])
  const [mode, setMode] = useState<DeckMode>('full')
  const [custom, setCustom] = useState<Set<string>>(
    () => new Set(deckCards.filter((card) => card.classic).map((card) => card.key)),
  )
  const [remaining, setRemaining] = useState(() => buildDeck(deckCards, 'full'))
  // Newest first. Each card keeps the delay it was dealt with, so it never flips twice.
  const [drawn, setDrawn] = useState<{ key: string; delay: number; by?: Drawer }[]>([])
  // Who is at the table, in turn order, and whose turn it is.
  const [seats, setSeats] = useState<Seat[]>([])
  const [turn, setTurn] = useState(0)
  const [shuffling, setShuffling] = useState(0)
  useEffect(() => {
    if (!shuffling) return
    const done = setTimeout(() => setShuffling(0), SHUFFLE_MS)
    return () => clearTimeout(done)
  }, [shuffling])
  // The party, then anyone else who has drawn from this deck in the campaign.
  const candidates = useMemo(() => {
    const people: Drawer[] = activePcs().flatMap((pc) => entityRefForSlug('pc', pc.slug) ?? [])
    for (const card of deckCards)
      for (const draw of card.draws)
        if (!people.some((person) => sameDrawer(person, draw.by))) people.push(draw.by)
    return people.flatMap((who) => {
      const link = refLink(who)
      return link ? [{ who, name: link.name }] : []
    })
  }, [deckCards])
  const nameOf = (who: Drawer) =>
    candidates.find((candidate) => sameDrawer(candidate.who, who))?.name ?? who.key
  const [count, setCount] = useState(1)
  const [toneFilter, setToneFilter] = useState<CardTone | undefined>()
  const [opened, setOpened] = useState<string | undefined>()
  // A link to a card (`#card-<slug>`) opens it.
  useEffect(() => {
    const open = () => {
      const slug = window.location.hash.replace(/^#card-/u, '')
      const card = deckCards.find((candidate) => candidate.slug === slug)
      if (card) setOpened(card.key)
    }
    open()
    window.addEventListener('hashchange', open)
    return () => window.removeEventListener('hashchange', open)
  }, [deckCards])

  const reset = (nextMode = mode, nextCustom = custom) => {
    setRemaining(buildDeck(deckCards, nextMode, nextCustom))
    setDrawn([])
    setSeats((current) => current.map((seat) => ({ ...seat, taken: 0 })))
    setTurn(0)
    setShuffling((current) => current + 1)
  }
  const toggleSeat = (who: Drawer) => {
    const index = seats.findIndex((seat) => sameDrawer(seat.who, who))
    if (index === -1) {
      setSeats([...seats, { who, declared: 1, taken: 0 }])
      return
    }
    setSeats(seats.filter((_, other) => other !== index))
    setTurn((current) =>
      index < current ? current - 1 : current >= seats.length - 1 ? 0 : current,
    )
  }
  const declare = (index: number, declared: number) =>
    setSeats(seats.map((seat, other) => (other === index ? { ...seat, declared } : seat)))
  const pickMode = (next: DeckMode) => {
    setMode(next)
    reset(next)
  }
  const toggleCustom = (key: string) => {
    const next = new Set(custom)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    setCustom(next)
    reset('custom', next)
  }
  const seat = seats[turn]
  const drawCount = Math.min(seat ? owed(seat) : count, remaining.length)
  const draw = () => {
    if (drawCount === 0 || shuffling) return
    const result = drawCards(remaining, drawCount)
    setRemaining(result.remaining)
    setDrawn([
      ...result.drawn.map((key, index) => ({
        key,
        delay: index * FLIP_STAGGER_MS,
        ...(seat ? { by: seat.who } : {}),
      })),
      ...drawn,
    ])
    if (seat) {
      const next = afterDraw(seats, turn, result.drawn.length)
      setSeats(next.seats)
      setTurn(next.turn)
    }
  }

  const drawnKeys = useMemo(() => drawn.map((entry) => entry.key), [drawn])
  const deckSize = remaining.length + drawn.length
  const listed = useMemo(
    () => deckCards.filter((card) => !toneFilter || card.tone === toneFilter),
    [deckCards, toneFilter],
  )
  const openedCard = opened ? byKey.get(opened) : undefined

  return (
    <div className="grid min-w-0 grid-cols-1 content-start gap-6">
      {drawing ? (
        <section className="border-border bg-card grid gap-4 rounded-xl border p-3 text-sm sm:p-4">
          <div className="grid gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(DECK_MODES) as DeckMode[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={mode === option}
                  onClick={() => pickMode(option)}
                  className={chipClass(mode === option)}
                >
                  {DECK_MODES[option].label}
                </button>
              ))}
            </div>
            <p className="text-muted-foreground">{DECK_MODES[mode].about}</p>
          </div>

          {mode === 'custom' ? (
            <div className="grid gap-x-4 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
              {deckCards.map((card) => (
                <label key={card.key} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={custom.has(card.key)}
                    onChange={() => toggleCustom(card.key)}
                  />
                  <span>{card.name}</span>
                  <ToneBadge tone={card.tone} />
                </label>
              ))}
            </div>
          ) : null}

          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={draw}
              disabled={remaining.length === 0 || drawCount === 0 || shuffling > 0}
              aria-label={`Draw ${drawCount} from the deck`}
              className="group relative w-24 rounded-lg outline-offset-4 disabled:cursor-not-allowed sm:w-32"
            >
              {shuffling ? (
                // Riffle: the deck splits in two and the halves fall back together.
                <span
                  key={shuffling}
                  className="pointer-events-none absolute inset-0 z-10"
                  aria-hidden
                >
                  {Array.from({ length: RIFFLE_CARDS }, (_, index) => (
                    <DeckCardBack
                      key={index}
                      image={back}
                      className={cn(
                        'deck-riffle absolute inset-0',
                        index % 2 ? 'deck-riffle-right' : 'deck-riffle-left',
                      )}
                      style={{ '--riffle': Math.floor(index / 2) } as CSSProperties}
                    />
                  ))}
                </span>
              ) : null}
              {remaining.length > 0 ? (
                <>
                  {remaining.length > 2 ? (
                    <DeckCardBack
                      image={back}
                      className="absolute inset-0 translate-x-2 translate-y-2 opacity-60"
                    />
                  ) : null}
                  {remaining.length > 1 ? (
                    <DeckCardBack
                      image={back}
                      className="absolute inset-0 translate-x-1 translate-y-1 opacity-80"
                    />
                  ) : null}
                  <DeckCardBack
                    image={back}
                    className="transition-transform duration-200 group-hover:-translate-y-1.5 group-hover:-rotate-2 group-active:translate-y-0"
                  />
                </>
              ) : (
                <div className="border-border text-muted-foreground grid aspect-[5/7] place-items-center rounded-lg border-2 border-dashed p-2 text-center text-xs">
                  The deck is empty
                </div>
              )}
              <span className="bg-foreground text-background ring-card absolute -top-2 -right-3 min-w-8 rounded-full px-2 py-0.5 text-center text-sm font-semibold tabular-nums ring-2">
                {remaining.length}
              </span>
            </button>

            <div className="grid justify-items-start gap-3">
              <p className="text-muted-foreground">
                <span className="text-foreground text-lg font-semibold tabular-nums">
                  {remaining.length}
                </span>{' '}
                of {deckSize} cards left
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {seat ? null : (
                  <fieldset
                    aria-label="Cards to draw"
                    className="border-border flex items-center rounded-md border"
                  >
                    <button
                      type="button"
                      aria-label="One card fewer"
                      disabled={count <= 1}
                      onClick={() => setCount(count - 1)}
                      className="hover:bg-muted grid size-9 place-items-center rounded-l-md disabled:opacity-40"
                    >
                      <Minus className="size-4" />
                    </button>
                    <span className="w-8 text-center text-base font-semibold tabular-nums">
                      {count}
                    </span>
                    <button
                      type="button"
                      aria-label="One card more"
                      disabled={count >= remaining.length}
                      onClick={() => setCount(count + 1)}
                      className="hover:bg-muted grid size-9 place-items-center rounded-r-md disabled:opacity-40"
                    >
                      <Plus className="size-4" />
                    </button>
                  </fieldset>
                )}
                <button
                  type="button"
                  onClick={draw}
                  disabled={remaining.length === 0 || drawCount === 0 || shuffling > 0}
                  className="bg-foreground text-background flex h-9 items-center gap-1.5 rounded-md px-3 font-medium disabled:opacity-40"
                >
                  <GiCardDraw className="size-5" /> Draw {drawCount}
                  {seat ? ` for ${nameOf(seat.who)}` : ''}
                </button>
              </div>
              <button
                type="button"
                onClick={() => reset()}
                className="border-border hover:bg-muted flex items-center gap-1.5 rounded-md border px-3 py-1.5"
              >
                <RotateCcw className="size-4" /> Shuffle back
              </button>
            </div>
          </div>

          <div className="border-border grid gap-3 border-t pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold">Turns</h3>
              <span className="text-muted-foreground">Who is drawing, in turn order:</span>
              {candidates.map(({ who, name }) => {
                const seated = seats.some((other) => sameDrawer(other.who, who))
                return (
                  <button
                    key={`${who.ref}:${who.key}`}
                    type="button"
                    aria-pressed={seated}
                    onClick={() => toggleSeat(who)}
                    className={cn(chipClass(seated), 'flex items-center gap-1')}
                  >
                    {seated ? null : <UserPlus className="size-3.5" />}
                    {name}
                  </button>
                )
              })}
            </div>
            {seats.length ? (
              <ol className="grid gap-2">
                {seats.map((other, index) => {
                  const current = index === turn
                  return (
                    <li
                      key={`${other.who.ref}:${other.who.key}`}
                      className={cn(
                        'flex flex-wrap items-center gap-3 rounded-lg border px-3 py-2',
                        current ? 'border-foreground bg-muted' : 'border-border',
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setTurn(index)}
                        aria-current={current ? 'step' : undefined}
                        className="flex min-w-32 items-center gap-1.5 font-medium"
                      >
                        <ChevronRight
                          className={cn('size-4', current ? 'opacity-100' : 'opacity-0')}
                          aria-hidden
                        />
                        {nameOf(other.who)}
                      </button>
                      <span className="text-muted-foreground">declared</span>
                      <fieldset
                        aria-label={`Cards ${nameOf(other.who)} declared`}
                        className="border-border flex items-center rounded-md border"
                      >
                        <button
                          type="button"
                          aria-label="One card fewer"
                          disabled={other.declared <= Math.max(1, other.taken)}
                          onClick={() => declare(index, other.declared - 1)}
                          className="hover:bg-muted grid size-7 place-items-center rounded-l-md disabled:opacity-40"
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span className="w-7 text-center font-semibold tabular-nums">
                          {other.declared}
                        </span>
                        <button
                          type="button"
                          aria-label="One card more"
                          onClick={() => declare(index, other.declared + 1)}
                          className="hover:bg-muted grid size-7 place-items-center rounded-r-md"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </fieldset>
                      <span className="text-muted-foreground tabular-nums">
                        drawn {other.taken} of {other.declared}
                      </span>
                    </li>
                  )
                })}
              </ol>
            ) : null}
          </div>
        </section>
      ) : null}

      {drawing && drawn.length > 0 ? (
        <section className="grid gap-3">
          <h2 className="text-xl font-semibold">Drawn</h2>
          <ol className="grid gap-4">
            {drawn.map(({ key, delay, by }, index) => {
              const card = byKey.get(key)!
              return (
                <li
                  key={key}
                  className="border-border bg-card grid gap-4 rounded-xl border p-3 sm:grid-cols-[13rem_minmax(0,1fr)] sm:p-4"
                >
                  <button
                    type="button"
                    onClick={() => setOpened(key)}
                    aria-label={`Open ${card.name}`}
                    className="mx-auto w-48 rounded-lg outline-offset-4 sm:w-full"
                  >
                    <DeckCardFlip delay={delay} back={back}>
                      <DeckCardFace card={card} />
                    </DeckCardFlip>
                  </button>
                  <div
                    className="deck-reading grid content-start gap-3"
                    style={{ '--deck-flip-delay': `${delay}ms` } as CSSProperties}
                  >
                    <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                      Draw {drawn.length - index}
                      {by ? ` · ${nameOf(by)}` : ''}
                    </p>
                    <CardReading card={card} />
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      ) : null}

      <section className="grid gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-xl font-semibold">
            {drawing ? `All ${deckCards.length} cards` : `Cards drawn so far · ${deckCards.length}`}
          </h2>
          <div className="flex flex-wrap gap-1.5 text-sm">
            {([undefined, 'good', 'mixed', 'bad'] as const).map((tone) => (
              <button
                key={tone ?? 'all'}
                type="button"
                aria-pressed={toneFilter === tone}
                onClick={() => setToneFilter(tone)}
                className={chipClass(toneFilter === tone)}
              >
                {tone ? DECK_TONES[tone].label : 'All'} (
                {deckCards.filter((card) => !tone || card.tone === tone).length})
              </button>
            ))}
          </div>
        </div>
        <p className="text-muted-foreground text-sm">
          {drawing ? 'Faded cards are not in this deck. ' : ''}Tap a card to read it.
        </p>
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5 2xl:grid-cols-6">
          {listed.map((card) => {
            const status = cardStatus(card.key, remaining, drawnKeys)
            return (
              <li key={card.key} id={cardAnchor(card.slug)} className="relative scroll-mt-20">
                <button
                  type="button"
                  onClick={() => setOpened(card.key)}
                  aria-label={`Open ${card.name}`}
                  className="block w-full rounded-lg outline-offset-4 transition-transform duration-200 hover:-translate-y-1"
                >
                  <DeckCardFace
                    card={card}
                    className={cn(status === 'left-out' && 'opacity-35 grayscale')}
                  />
                </button>
                {status === 'drawn' ? (
                  <span className="bg-foreground text-background pointer-events-none absolute top-1/3 left-1/2 -translate-1/2 -rotate-12 rounded px-2 py-0.5 text-xs font-semibold tracking-wide uppercase shadow">
                    Drawn
                  </span>
                ) : null}
                {card.draws.length ? (
                  <span
                    className="bg-background/90 border-border pointer-events-none absolute -right-1 -bottom-1 rounded-full border px-1.5 text-xs font-semibold tabular-nums shadow-sm"
                    title={`Drawn in the campaign by ${card.draws.map((entry) => refLink(entry.by)?.name).join(', ')}`}
                  >
                    ×{card.draws.length}
                  </span>
                ) : null}
              </li>
            )
          })}
        </ul>
      </section>

      <CardDialog card={openedCard} onClose={() => setOpened(undefined)} />
    </div>
  )
}

function ToneBadge({ tone }: { tone: CardTone }) {
  return (
    <span className={cn('rounded px-1.5 py-0.5 text-xs font-medium', TONE_BADGES[tone])}>
      {DECK_TONES[tone].label}
    </span>
  )
}

/** One card opened large over the page, to read or to show the table. */
function CardDialog({ card, onClose }: { card: DeckCard | undefined; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (card && !dialog.open) dialog.showModal()
    if (!card && dialog.open) dialog.close()
  }, [card])

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-label={card?.name}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-transparent p-4 backdrop:bg-black/75 backdrop:backdrop-blur-sm"
    >
      {card ? (
        <div className="grid min-h-full place-items-center">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            tabIndex={-1}
            className="fixed inset-0 cursor-default"
          />
          <div className="bg-background text-foreground border-border relative grid w-full max-w-3xl gap-4 rounded-2xl border p-4 shadow-2xl sm:grid-cols-[18rem_minmax(0,1fr)] sm:gap-6 sm:p-6">
            <DeckCardFace card={card} className="mx-auto max-w-60 sm:max-w-none" />
            <div className="grid content-start gap-3 sm:pr-8">
              <CardReading card={card} />
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="bg-background/80 hover:bg-muted border-border absolute top-3 right-3 grid size-9 place-items-center rounded-full border"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      ) : null}
    </dialog>
  )
}

/** A card's text, set large enough to read aloud, with who in the campaign has drawn it. */
function CardReading({ card }: { card: DeckCard }) {
  return (
    <>
      <header className="flex flex-wrap items-center gap-2">
        <h3 className="font-serif text-2xl font-semibold">{card.name}</h3>
        <ToneBadge tone={card.tone} />
        <span className="text-muted-foreground text-xs">
          {card.suit}
          {card.classic ? ' · classic' : ''}
        </span>
      </header>
      <p className="text-lg leading-relaxed text-pretty">{card.text}</p>
      {card.benefit || card.drawback ? (
        <div className="grid gap-1.5 text-sm">
          {card.benefit ? (
            <p className="flex items-start gap-2 text-emerald-700 dark:text-emerald-300">
              <ThumbsUp className="mt-0.5 size-4 shrink-0" aria-label="Benefit" />
              {card.benefit}
            </p>
          ) : null}
          {card.drawback ? (
            <p className="flex items-start gap-2 text-rose-700 dark:text-rose-300">
              <ThumbsDown className="mt-0.5 size-4 shrink-0" aria-label="Drawback" />
              {card.drawback}
            </p>
          ) : null}
        </div>
      ) : null}
      {card.extraDraws ? (
        <p className="border-border bg-muted flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium">
          <GiCardDraw className="size-5 shrink-0" />
          {card.extraDraws}
        </p>
      ) : null}
      {card.draws.length ? (
        <ul className="border-border grid gap-1.5 border-t pt-3 text-sm">
          {card.draws.map((draw) => {
            const by = refLink(draw.by)
            const at = refLink(draw.at)
            const outcomes = draw.effects.flatMap((ref) => refLink(ref) ?? [])
            return (
              <li
                key={`${draw.by.key}:${draw.at.key}`}
                className="flex flex-wrap items-center gap-2"
              >
                <span>Drawn by</span>
                {by ? <EntityReference kind={by.kind} slug={by.slug} label={by.name} /> : null}
                {at ? (
                  <EntityReference kind={at.kind} slug={at.slug} label={`day ${draw.day}`} />
                ) : null}
                {outcomes.map((outcome) => (
                  <EntityReference
                    key={`${outcome.kind}:${outcome.slug}`}
                    kind={outcome.kind}
                    slug={outcome.slug}
                    label={outcome.name}
                  />
                ))}
              </li>
            )
          })}
        </ul>
      ) : null}
    </>
  )
}
