// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { STORAGE_KEY } from '#/components/player-sheet/use-device-store'

import { SecretCodeGate } from './secret-code-gate'

const remembered = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}').code

beforeEach(() => {
  localStorage.clear()
  history.replaceState(null, '', '/play')
  vi.stubGlobal('fetch', async (_url: string, init: { body: string }) =>
    Response.json({
      status: 'success',
      value: JSON.parse(init.body).args.code === 'amber-otter',
    }),
  )
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const gate = (children = <p>The sheet</p>) => render(<SecretCodeGate>{children}</SecretCodeGate>)

describe('SecretCodeGate', () => {
  it('opens with the right code and remembers it', async () => {
    gate()
    const input = screen.getByLabelText('Secret code')
    fireEvent.change(input, { target: { value: 'nope' } })
    fireEvent.click(screen.getByRole('button', { name: 'Open' }))
    await screen.findByText('That’s not it. Ask your DM.')
    fireEvent.change(input, { target: { value: 'amber-otter' } })
    fireEvent.click(screen.getByRole('button', { name: 'Open' }))
    await screen.findByText('The sheet')
    expect(remembered()).toBe('amber-otter')
  })

  it('opens by itself from the DM’s link, and takes the code out of the address', async () => {
    history.replaceState(null, '', '/play?pc=devan#code=amber-otter')
    gate()
    await screen.findByText('The sheet')
    expect(location.href).toMatch(/\/play\?pc=devan$/)
  })

  it('keeps a good code when an old home screen icon brings another, and takes a new one', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ code: 'amber-otter' }))
    history.replaceState(null, '', '/play#code=replaced')
    gate()
    await screen.findByText('The sheet')
    expect(location.hash).toBe('')
    expect(remembered()).toBe('amber-otter')
    cleanup()

    localStorage.setItem(STORAGE_KEY, JSON.stringify({ code: 'replaced' }))
    history.replaceState(null, '', '/play#code=amber-otter')
    gate()
    await waitFor(() => expect(remembered()).toBe('amber-otter'))
  })

  it('asks again when the store refuses the code it remembered', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ pc: 'devan', code: 'old-code' }))
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const Refused = () => {
      throw Object.assign(new Error('refused'), { data: 'wrong-table-code' })
    }
    gate(<Refused />)
    await screen.findByLabelText('Secret code')
    expect(remembered()).toBeNull()
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).pc).toBe('devan')
    quiet.mockRestore()
  })
})
