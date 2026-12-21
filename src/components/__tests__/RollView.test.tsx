// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { applyClass, createCharacter } from '../../domain/creation'
import { createSavedCharacter } from '../../domain/roster'
import { constantRng, indicesRng } from '../../domain/testing/rng'
import { CHARACTERS_KEY } from '../../storage/characterStorage'
import { RollDialog } from '../RollDialog'
import { RollView } from '../RollView'

afterEach(cleanup)

const TARGETS = [
  { id: 'strength', label: 'Strength', value: 40 },
  { id: 'intellect', label: 'Intellect', value: 30 },
  { id: 'will', label: 'Will', value: 30 },
]

function renderDialog(props: Partial<Parameters<typeof RollDialog>[0]> = {}) {
  const onRoll = vi.fn()
  const onClose = vi.fn()
  render(
    <RollDialog
      open
      title="Stat Check"
      targets={TARGETS}
      defaultTargetId="strength"
      skills={[
        { id: '0', label: 'Athletics', bonus: 10 },
        { id: '1', label: 'Sneak', bonus: 10 },
      ]}
      onRoll={onRoll}
      onClose={onClose}
      {...props}
    />,
  )
  return { onRoll, onClose }
}

describe('RollDialog', () => {
  it('keeps exactly one target selected, defaulting to the given one', () => {
    renderDialog()
    const radio = (name: RegExp) => screen.getByRole('radio', { name })
    expect(radio(/Strength/).getAttribute('aria-checked')).toBe('true')
    fireEvent.click(radio(/Will/))
    expect(radio(/Will/).getAttribute('aria-checked')).toBe('true')
    expect(radio(/Strength/).getAttribute('aria-checked')).toBe('false')
    fireEvent.click(radio(/Will/))
    expect(radio(/Will/).getAttribute('aria-checked')).toBe('true')
  })

  it('allows at most one skill and one of advantage/disadvantage', () => {
    const { onRoll } = renderDialog()
    const btn = (name: RegExp) => screen.getByRole('button', { name })
    fireEvent.click(btn(/Athletics/))
    fireEvent.click(btn(/Sneak/))
    expect(btn(/Athletics/).getAttribute('aria-pressed')).toBe('false')
    expect(btn(/Sneak/).getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(btn(/Advantage/))
    fireEvent.click(btn(/Disadvantage/))
    expect(btn(/^Advantage/).getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(btn(/^Roll$/))
    expect(onRoll).toHaveBeenCalledWith({ targetId: 'strength', skillId: '1', modifier: 'disadvantage' })
  })

  it('lets a skill and the modifier be toggled back off', () => {
    const { onRoll } = renderDialog()
    fireEvent.click(screen.getByRole('button', { name: /Athletics/ }))
    fireEvent.click(screen.getByRole('button', { name: /Athletics/ }))
    fireEvent.click(screen.getByRole('button', { name: /^Advantage/ }))
    fireEvent.click(screen.getByRole('button', { name: /^Advantage/ }))
    fireEvent.click(screen.getByRole('button', { name: /^Roll$/ }))
    expect(onRoll).toHaveBeenCalledWith({ targetId: 'strength', skillId: null, modifier: 'none' })
  })

  it('hides skills when none are configured, and Back closes without rolling', () => {
    const { onRoll, onClose } = renderDialog({ skills: undefined })
    expect(screen.queryByText(/Skill/)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(onClose).toHaveBeenCalled()
    expect(onRoll).not.toHaveBeenCalled()
  })
})

describe('RollView Stat roll', () => {
  beforeEach(() => {
    // Worker: Strength 40, Intellect 30, Will 30.
    const character = {
      ...applyClass(createCharacter({ id: 'c1', name: 'Wren' }, constantRng(0.45)), 'worker'),
      skills: [{ skillId: 'Athletics' as const, source: 'purchase' as const }],
    }
    localStorage.setItem(CHARACTERS_KEY, JSON.stringify([createSavedCharacter(character, 'c1', new Date())]))
  })
  afterEach(() => localStorage.clear())

  it('rolls the selected stat plus skill and shows the result', async () => {
    render(<RollView rng={indicesRng([44])} />)
    fireEvent.click(screen.getByRole('button', { name: 'Stat' }))
    fireEvent.click(screen.getByRole('button', { name: /Athletics/ }))
    fireEvent.click(screen.getByRole('button', { name: /^Roll$/ }))

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    const results = within(screen.getByRole('region', { name: 'Results' }))
    expect(results.getByText('44')).toBeTruthy()
    expect(results.getByText('Critical Success')).toBeTruthy()
    expect(results.getByText(/target 50/)).toBeTruthy()
  })

  it('shows Hope-loss subtext on failure', async () => {
    render(<RollView rng={indicesRng([47])} />)
    fireEvent.click(screen.getByRole('button', { name: 'Stat' }))
    fireEvent.click(screen.getByRole('button', { name: /^Roll$/ }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    const results = within(screen.getByRole('region', { name: 'Results' }))
    expect(results.getByText('Failure')).toBeTruthy()
    expect(results.getByText(/Lose 1 Hope, or 7 Bit of Hope/)).toBeTruthy()
  })

  it('disables Stat when there is no character', () => {
    localStorage.clear()
    render(<RollView />)
    expect(screen.getByRole('button', { name: 'Stat' }).hasAttribute('disabled')).toBe(true)
  })
})
