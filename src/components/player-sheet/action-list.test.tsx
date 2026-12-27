// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { freshState, type Change, type PlayState } from '#/lib/player-sheet'
import { sheetActions } from '#/lib/player-sheet-actions'
import { sheetFor } from '#/lib/player-sheet-build'
import { DEFAULT_SETTINGS } from '#/lib/player-sheet-settings'

import { ActionList } from './action-list'
import { SettingsSheet } from './settings-sheet'
import { StatusBanner } from './status-banner'
import { Term, TermNote, TermsProvider } from './terms'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

/** A character's whole list, on a sheet that keeps what you do on it. */
function Actions({ pc, start }: { pc: string; start?: Partial<PlayState> }) {
  const sheet = sheetFor(pc)!
  const [state, setState] = useState<PlayState>(() => ({
    ...freshState(sheet),
    prepared: sheet.known,
    ...start,
  }))
  const [open, setOpen] = useState<string>()
  const [said, setSaid] = useState('')
  return (
    <>
      <output>{said}</output>
      <ActionList
        actions={sheetActions(sheet, state, [])}
        place="all"
        where="fight"
        empty="Nothing"
        tab={{
          sheet,
          state,
          open,
          onOpen: (id) => setOpen((current) => (current === id ? undefined : id)),
          act: (change: (current: PlayState) => Change) => {
            const next = change(state)
            setState(next.state)
            setSaid(next.said)
          },
          quiet: (change) => setState(change),
        }}
      />
    </>
  )
}

const row = (name: string) =>
  screen.getAllByRole('button').find((button) => button.textContent?.startsWith(name))!
const card = () => screen.getByRole('list', { name: 'What to roll' })
const lines = () =>
  within(card())
    .getAllByRole('listitem')
    .map((line) => line.textContent)

describe('an opened row', () => {
  it('puts the d20 and the damage of a weapon on top', () => {
    render(<Actions pc="devan" />)
    fireEvent.click(row('Warhammer'))
    expect(lines()).toEqual(['d20 +7to hit', '1d8 + 4bludgeoning damageOn a hit'])
  })

  it('shows the dice of the level picked, and what is different from the one before', () => {
    render(<Actions pc="devan" />)
    expect(row('Divine Smite').textContent).toContain('2d8 · ')
    fireEvent.click(row('Divine Smite'))
    expect(card().textContent).toContain('2d8extra radiant damage')
    expect(screen.getByText('Pick another level to see what it changes.')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /Level 2/ }))
    expect(card().textContent).toContain('3d8extra radiant damage')
    expect(card().textContent).toContain('+1d8')
    expect(screen.getByText('Changed from level 1 to level 2.')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /^Cast at level 2/ }))
    expect(screen.getByRole('status').textContent).toContain('Divine Smite')
  })

  it('says so when a bigger slot changes nothing', () => {
    render(<Actions pc="devan" />)
    fireEvent.click(row('Bless'))
    expect(card().textContent).toContain('1d4')
  })

  it('counts the dice of a warlock’s spell at the level of their slots', () => {
    render(<Actions pc="cassian_veyl" />)
    expect(row('Arms of Hadar').textContent).toContain('4d6 · Lvl 3')
    expect(row('Mind Sliver').textContent).toContain('2d6')
  })

  it('works what is on you into a spell’s attack roll', () => {
    render(<Actions pc="cassian_veyl" start={{ exhaustion: 1 }} />)
    fireEvent.click(row('Eldritch Blast'))
    const { attack } = sheetFor('cassian_veyl')!.sheetSpells.eldritch_blast!.yours!
    expect(lines()[0]).toBe(`d20 +${attack - 2}to hit`)
    expect(screen.getAllByText(/Exhaustion 1/).length).toBeGreaterThan(0)
  })

  it('opens for everything a warlock can do', { timeout: 40_000 }, () => {
    const sheet = sheetFor('cassian_veyl')!
    const state = { ...freshState(sheet), prepared: sheet.known }
    render(<Actions pc="cassian_veyl" />)
    const unopened = sheetActions(sheet, state, []).filter((action) => {
      fireEvent.click(row(action.name))
      const told = action.kind === 'spell' ? screen.queryByText(/^Range: /) : true
      fireEvent.click(row(action.name))
      return !told
    })
    expect(unopened).toEqual([])
  })
})

describe('the banner at 0 HP', () => {
  const banner = {
    stable: false,
    dead: false,
    showSaves: true,
    onShowSaves: vi.fn<(show: boolean) => void>(),
    onRoll: vi.fn<(roll: string) => void>(),
    onDropToOne: () => undefined,
    onUndoDeath: () => undefined,
  }

  it('counts the death saves, and hides them on request', () => {
    const dying = { successes: 1, failures: 2 }
    const { rerender } = render(<StatusBanner {...banner} dying={dying} />)
    expect(screen.getByText('Failures')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Hide results' }))
    expect(banner.onShowSaves).toHaveBeenCalledWith(false)
    fireEvent.click(screen.getByRole('button', { name: '9 or lower' }))
    expect(banner.onRoll).toHaveBeenCalledWith('failure')

    rerender(<StatusBanner {...banner} dying={dying} showSaves={false} />)
    expect(screen.queryByText('Failures')).toBeNull()
    rerender(<StatusBanner {...banner} dead />)
    expect(screen.getByText('You died')).toBeTruthy()
  })
})

describe('the settings', () => {
  it('pass on what you pick', () => {
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }))
    HTMLDialogElement.prototype.showModal ??= () => undefined
    const onChange = vi.fn<(setting: object) => void>()
    render(
      <SettingsSheet settings={DEFAULT_SETTINGS} onChange={onChange} onClose={() => undefined} />,
    )
    fireEvent.click(screen.getByText('Off'))
    expect(onChange).toHaveBeenCalledWith({ animations: 'off' })
  })
})

describe('a rule word', () => {
  it('closes with its panel and stays closed when you come back', () => {
    const panel = (scope: string) => (
      <TermsProvider scope={scope} texts={{ slot: 'What a slot is.' }}>
        <Term at="here" term="slot">
          slot
        </Term>
        <TermNote at="here" />
      </TermsProvider>
    )
    const { rerender } = render(panel('combat'))
    fireEvent.click(screen.getByRole('button', { name: 'slot' }))
    expect(screen.getByText('What a slot is.')).toBeTruthy()
    rerender(panel('bag'))
    expect(screen.queryByText('What a slot is.')).toBeNull()
    rerender(panel('combat'))
    expect(screen.queryByText('What a slot is.')).toBeNull()
  })
})
