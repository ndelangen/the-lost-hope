// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { create } from '#/definitions/suggestion'
import { askedNow, type SuggestionAnswer } from '#/lib/character-suggestions'

import { SuggestionsScreen } from './suggestions-screen'

const { suggestions } = create({
  pc: { ref: 'pc', key: 'devan' },
  suggestions: [
    {
      key: 'style',
      kind: 'choice',
      title: 'Pick a style',
      text: [['Why it matters.']],
      options: [{ label: 'Dueling' }, { label: 'Defense' }],
    },
    { key: 'past', kind: 'check', title: 'Your past', text: [['Who were you?']] },
  ],
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function open(ok: boolean) {
  Element.prototype.scrollIntoView = () => undefined
  const send = vi.fn<typeof fetch>(async () => new Response('{}', { status: ok ? 201 : 502 }))
  vi.stubGlobal('fetch', send)
  const onAnswered = vi.fn<(key: string, answer: SuggestionAnswer) => void>()
  render(
    <SuggestionsScreen
      pc={{ key: 'devan', name: 'Devan' }}
      suggestions={suggestions}
      answers={{}}
      onAnswered={onAnswered}
      onClose={() => undefined}
    />,
  )
  fireEvent.click(screen.getByLabelText('Dueling'))
  fireEvent.change(screen.getByRole('textbox'), { target: { value: ' Why? ' } })
  fireEvent.click(screen.getByRole('button', { name: 'Send' }))
  return { send, onAnswered }
}

describe('SuggestionsScreen', () => {
  it('sends the pick and the player’s words, then opens the next one', async () => {
    const { send, onAnswered } = open(true)
    await waitFor(() =>
      expect(onAnswered).toHaveBeenCalledWith('style', {
        choice: 'Dueling',
        text: 'Why?',
        asked: askedNow(suggestions[0]!),
      }),
    )
    expect(JSON.parse(String(send.mock.calls[0]![1]?.body))).toMatchObject({
      context: { type: 'suggestion', key: 'style', choice: 'Dueling' },
      text: 'Why?',
    })
    expect(screen.getByText('Who were you?')).toBeTruthy()
  })

  it('lets the player take back a pick, and says that answers are public', async () => {
    const { send } = open(false)
    await screen.findByRole('alert')
    fireEvent.click(screen.getByRole('button', { name: 'Clear my pick' }))
    expect(screen.getByLabelText<HTMLInputElement>('Dueling').checked).toBe(false)
    expect(screen.getByText(/Anyone can read your answers on GitHub/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(send).toHaveBeenCalledTimes(2))
    expect(JSON.parse(String(send.mock.calls[1]![1]?.body)).context.choice).toBeNull()
  })

  it('keeps the answer on screen when sending fails', async () => {
    const { onAnswered } = open(false)
    expect((await screen.findByRole('alert')).textContent).toContain('didn’t send')
    expect(screen.getByRole<HTMLTextAreaElement>('textbox').value).toBe(' Why? ')
    expect(onAnswered).not.toHaveBeenCalled()
  })
})
