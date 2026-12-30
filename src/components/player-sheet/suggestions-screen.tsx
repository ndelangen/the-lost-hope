import { Check, ChevronDown, CircleQuestionMark, Lightbulb, Send, Signpost, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

import { ContentRenderer } from '#/components/content-renderer'
import { Avatar } from '#/components/ui/avatar'
import { DEFAULT_AVATAR } from '#/definitions/media'
import type { Suggestion } from '#/definitions/suggestion'
import { contentToText } from '#/lib/campaign'
import { askedNow, isAnswered, type SuggestionAnswer } from '#/lib/character-suggestions'
import { submitCorrection } from '#/lib/correction-submission'
import { cn } from '#/lib/utils'

import { PlayButton, Tag } from './controls'
import { useDeviceStore } from './use-device-store'

const KIND_LABELS: Record<Suggestion['kind'], string> = {
  choice: 'Your choice is missing',
  check: 'A question for you',
  idea: 'A tip',
}

const KIND_ICONS: Record<Suggestion['kind'], ReactNode> = {
  choice: <Signpost />,
  check: <CircleQuestionMark />,
  idea: <Lightbulb />,
}

const PROGRESS_ID = 'suggestions-progress'
const cardId = (key: string) => `suggestion-${key}`

type SuggestedPc = { key: string; name: string; avatar?: string }

/**
 * Everything we would like the player to look at in their character, over the sheet: read one,
 * tap an answer or write one, send it, and the next one opens.
 */
export function SuggestionsScreen({
  pc,
  suggestions,
  answers,
  onAnswered,
  onClose,
}: {
  pc: SuggestedPc
  suggestions: readonly Suggestion[]
  answers: Readonly<Record<string, SuggestionAnswer>>
  onAnswered: (key: string, answer: SuggestionAnswer) => void
  onClose: () => void
}) {
  const waiting = suggestions.filter((one) => !isAnswered(one, answers[one.key]))
  const [open, setOpen] = useState<string | undefined>(waiting[0]?.key)
  const panel = useRef<HTMLDialogElement>(null)
  const done = suggestions.length - waiting.length

  // The sheet stays mounted underneath: keep it from scrolling, and let Escape close this.
  useEffect(() => {
    const before = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    panel.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    addEventListener('keydown', onKey)
    return () => {
      document.documentElement.style.overflow = before
      removeEventListener('keydown', onKey)
    }
    // oxlint-disable-next-line react/exhaustive-deps -- set up once; closing never changes
  }, [])

  return (
    <dialog
      ref={panel}
      open
      aria-modal="true"
      aria-label={`Suggestions for ${pc.name}`}
      tabIndex={-1}
      className="bg-background text-foreground fixed inset-0 z-50 m-0 size-full max-h-none max-w-none overflow-y-auto overscroll-contain border-0 px-0 pt-[env(safe-area-inset-top)] pb-[calc(32px+env(safe-area-inset-bottom))] outline-none"
    >
      <header className="bg-background/95 sticky top-0 z-10 border-b backdrop-blur">
        <div className="mx-auto flex max-w-[640px] items-center gap-2.5 px-3 py-2">
          <Avatar
            src={pc.avatar ?? DEFAULT_AVATAR}
            sizes="38px"
            maxWidth={128}
            loading="eager"
            className="size-[38px] border"
          />
          <h1 className="min-w-0 flex-1 text-[17px] leading-tight font-extrabold">
            Suggestions for {pc.name}
          </h1>
          <PlayButton size="sm" variant="plain" onClick={onClose}>
            <X aria-hidden />
            Close
          </PlayButton>
        </div>
      </header>
      <div className="mx-auto grid max-w-[640px] gap-3 px-3 pt-4">
        {suggestions.length ? (
          <>
            <p className="text-[15px]">
              We compared {pc.name} with the 2024 rules and found a few things to look at. It’s your
              character, so tell us what you want. Your answer goes to your DM when you tap Send.
              You can stop halfway and come back later on this phone.
            </p>
            <p
              id={PROGRESS_ID}
              aria-live="polite"
              className="text-muted-foreground scroll-mt-20 text-[13px] font-semibold"
            >
              {waiting.length
                ? `${done} of ${suggestions.length} answered`
                : 'All answered, thank you! If you asked something, the reply shows up here.'}
            </p>
            <ol className="grid list-none gap-2.5 p-0">
              {suggestions.map((suggestion) => (
                <SuggestionCard
                  key={suggestion.key}
                  pc={pc}
                  suggestion={suggestion}
                  answer={answers[suggestion.key]}
                  open={open === suggestion.key}
                  onToggle={() =>
                    setOpen((current) => (current === suggestion.key ? undefined : suggestion.key))
                  }
                  onAnswered={(answer) => {
                    onAnswered(suggestion.key, answer)
                    const next = waiting.find((one) => one.key !== suggestion.key)?.key
                    setOpen(next)
                    // Once the answered card has folded: the next one, or the thank-you on top.
                    requestAnimationFrame(() =>
                      document
                        .getElementById(next ? cardId(next) : PROGRESS_ID)
                        ?.scrollIntoView({ block: 'start' }),
                    )
                  }}
                />
              ))}
            </ol>
          </>
        ) : (
          <p className="text-[15px]">Nothing to look at right now. {pc.name} is in good shape.</p>
        )}
      </div>
    </dialog>
  )
}

/** One suggestion: why it matters, the answers to tap, and room for the player's own words. */
function SuggestionCard({
  pc,
  suggestion,
  answer,
  open,
  onToggle,
  onAnswered,
}: {
  pc: SuggestedPc
  suggestion: Suggestion
  answer?: SuggestionAnswer
  open: boolean
  onToggle: () => void
  onAnswered: (answer: SuggestionAnswer) => void
}) {
  const id = useId()
  const [device] = useDeviceStore()
  const answered = isAnswered(suggestion, answer)
  const [choice, setChoice] = useState(answered ? answer?.choice : undefined)
  const [text, setText] = useState(answered ? (answer?.text ?? '') : '')
  const [status, setStatus] = useState<'idle' | 'sending' | 'failed'>('idle')
  const written = text.trim()
  const said = [answer?.choice, answer?.text].filter(Boolean).join('. ')

  async function send() {
    setStatus('sending')
    const result = await submitCorrection({
      accessCode: device?.code ?? '',
      context: {
        type: 'suggestion',
        pc: { key: pc.key, name: pc.name },
        key: suggestion.key,
        question: questionText(suggestion),
        choice: choice ?? null,
      },
      text: written,
    })
    if (!result.ok) {
      setStatus('failed')
      return
    }
    setStatus('idle')
    onAnswered({
      ...(choice ? { choice } : {}),
      ...(written ? { text: written } : {}),
      asked: askedNow(suggestion),
    })
  }

  return (
    <li
      id={cardId(suggestion.key)}
      className="bg-card scroll-mt-20 overflow-hidden rounded-2xl border"
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex min-h-[60px] w-full cursor-pointer items-center gap-2.5 px-3 py-2.5 text-left"
      >
        <span
          aria-hidden
          className={cn(
            'grid size-8 shrink-0 place-items-center rounded-full [&_svg]:size-[18px]',
            answered ? 'bg-emerald-600 text-white' : 'bg-primary/10 text-primary',
          )}
        >
          {answered ? <Check /> : KIND_ICONS[suggestion.kind]}
        </span>
        <span className="min-w-0 flex-1">
          <b className="block leading-tight">{suggestion.title}</b>
          <small className="text-muted-foreground mt-0.5 line-clamp-2 block text-[13px] leading-snug">
            {answered
              ? `You said: ${said}`
              : suggestion.reply
                ? 'New: we answered you'
                : KIND_LABELS[suggestion.kind]}
          </small>
        </span>
        <ChevronDown
          aria-hidden
          className={cn(
            'text-muted-foreground size-5 shrink-0 transition-transform',
            open && 'rotate-180',
          )}
        />
      </button>
      {open ? (
        <form
          className="grid gap-3 border-t px-3 pt-3 pb-3.5"
          onSubmit={(event) => {
            event.preventDefault()
            void send()
          }}
        >
          <ContentRenderer content={suggestion.text} className="text-[15px]" />
          {suggestion.reply ? (
            <div className="grid gap-2 rounded-xl border-l-4 border-sky-400 bg-sky-400/10 px-3 py-2">
              {said ? <p className="text-muted-foreground text-[13px]">You said: {said}</p> : null}
              <ContentRenderer content={suggestion.reply} className="text-[15px]" />
            </div>
          ) : null}
          {suggestion.options.length ? (
            <fieldset className="grid gap-2">
              <legend className="sr-only">Your answer</legend>
              {suggestion.options.map((option) => (
                <label
                  key={option.label}
                  className="has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-ring/50 flex min-h-[52px] cursor-pointer items-start gap-2.5 rounded-xl border-2 px-3 py-2.5 has-focus-visible:ring-2"
                >
                  <input
                    type="radio"
                    name={`${id}-choice`}
                    checked={choice === option.label}
                    onChange={() => setChoice(option.label)}
                    className="accent-primary mt-0.5 size-5 shrink-0"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <b className="leading-tight">{option.label}</b>
                      {option.recommended ? (
                        <Tag>{suggestion.kind === 'check' ? 'Our guess' : 'Our pick'}</Tag>
                      ) : null}
                    </span>
                    {option.about ? (
                      <ContentRenderer
                        content={option.about}
                        className="text-muted-foreground mt-0.5 text-[14px] leading-snug"
                      />
                    ) : null}
                  </span>
                </label>
              ))}
              {choice ? (
                <PlayButton
                  size="sm"
                  variant="plain"
                  className="justify-self-start"
                  onClick={() => setChoice(undefined)}
                >
                  Clear my pick
                </PlayButton>
              ) : null}
            </fieldset>
          ) : null}
          <label className="grid gap-1.5">
            <span className="text-[13px] font-semibold">
              {suggestion.options.length
                ? 'Add a note or ask a question (optional)'
                : 'Your answer, or a question'}
            </span>
            {/* 16px text: an iPhone zooms the page in on anything smaller. */}
            <textarea
              value={text}
              rows={2}
              maxLength={4000}
              onChange={(event) => setText(event.target.value)}
              className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/30 field-sizing-content min-h-[72px] w-full rounded-xl border-2 px-3 py-2 text-base outline-none focus-visible:ring-2"
            />
            <span className="text-muted-foreground text-[13px]">
              Anyone can read your answers on GitHub, so leave out anything private or secret.
            </span>
          </label>
          {status === 'failed' ? (
            <p role="alert" className="text-destructive text-sm font-semibold">
              That didn’t send. Your answer is still here, so try again.
            </p>
          ) : null}
          <PlayButton
            block
            type="submit"
            variant="primary"
            disabled={status === 'sending' || !(choice || written)}
          >
            <Send aria-hidden />
            {status === 'sending' ? 'Sending…' : answered ? 'Send a new answer' : 'Send'}
          </PlayButton>
        </form>
      ) : null}
    </li>
  )
}

/** The suggestion in plain text, so the answer makes sense to whoever reads it later. */
function questionText({ title, text, reply }: Suggestion): string {
  return [title, ...text.map(plain), ...(reply ?? []).map(plain)].join('\n\n')
}

const plain = (paragraph: Suggestion['text'][number]) =>
  contentToText(paragraph)
    .replaceAll(/\s+/g, ' ')
    .replaceAll(/ ([.,:])/g, '$1')
