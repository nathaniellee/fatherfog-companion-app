// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { applyClass, createCharacter } from './domain/creation'
import { CREATION_STEPS, type CreationDraft, EMPTY_CREATION_DRAFT, createSavedCharacter } from './domain/roster'
import { constantRng } from './domain/testing/rng'
import type { Character } from './domain/types'
import { ACTIVE_CHARACTER_ID_KEY, CHARACTERS_KEY, DRAFT_KEY, loadActiveCharacter, loadCharacters, loadDraft, saveDraft } from './storage/characterStorage'

beforeEach(() => localStorage.clear())
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const worker = (name: string, pronouns = 'SHE / HER'): Character => ({
  ...applyClass(createCharacter({ id: `c-${name}`, name }, constantRng(0.45)), 'worker'),
  pronouns,
})

const store = (...entries: [name: string, updatedAt: string][]) =>
  localStorage.setItem(
    CHARACTERS_KEY,
    JSON.stringify(entries.map(([name, at]) => createSavedCharacter(worker(name), `id-${name}`, new Date(at)))),
  )

const summaryDraft = (character: Character): CreationDraft => ({
  ...EMPTY_CREATION_DRAFT,
  activeStep: CREATION_STEPS.length,
  character,
})

function LocationProbe() {
  return <output data-testid="path">{useLocation().pathname}</output>
}
const path = () => screen.getByTestId('path').textContent

const renderAt = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <App />
      <LocationProbe />
    </MemoryRouter>,
  )

const button = (name: string) => screen.getByRole('button', { name }) as HTMLButtonElement
const click = (name: string) => fireEvent.click(button(name))
const row = (name: string) => screen.getByRole('row', { name: `View ${name}` })

describe('navigation', () => {
  it.each(['/', '/no-such-page'])('redirects %s to the characters listing', (url) => {
    renderAt(url)
    expect(path()).toBe('/characters')
    expect(screen.getByText('No characters yet')).toBeTruthy()
  })

  it('marks the active destination and switches views', () => {
    store(['Wren', '2026-01-01'])
    renderAt('/characters')
    const link = (name: string) => screen.getByRole('link', { name })
    expect(link('Character').getAttribute('aria-current')).toBe('page')

    fireEvent.click(link('Roll'))
    expect(screen.getByRole('region', { name: 'Results' })).toBeTruthy()
    expect(link('Roll').getAttribute('aria-current')).toBe('page')
    expect(link('Character').getAttribute('aria-current')).toBeNull()
  })

  describe.each([true, false])('Character (wide viewport: %s)', (wide) => {
    beforeEach(() =>
      vi.stubGlobal('matchMedia', () => ({ matches: wide, addEventListener() {}, removeEventListener() {} })),
    )
    const characterLink = () => screen.getByRole('link', { name: 'Character' })

    it('opens the active character rather than the most recent one', () => {
      store(['Old', '2026-01-01'], ['New', '2026-03-01'])
      localStorage.setItem(ACTIVE_CHARACTER_ID_KEY, 'id-Old')
      renderAt('/dice')
      fireEvent.click(characterLink())
      expect(path()).toBe('/characters/id-Old')
      expect(screen.getByDisplayValue('Old')).toBeTruthy()
      expect(characterLink().getAttribute('aria-current')).toBe('page')
    })

    it('follows a newly selected character', () => {
      store(['Old', '2026-01-01'], ['New', '2026-03-01'])
      localStorage.setItem(ACTIVE_CHARACTER_ID_KEY, 'id-Old')
      renderAt('/characters')
      fireEvent.click(row('New'))
      fireEvent.click(screen.getByRole('link', { name: 'Roll' }))
      fireEvent.click(characterLink())
      expect(path()).toBe('/characters/id-New')
    })

    it('opens the listing when no characters are saved', () => {
      renderAt('/characters/new')
      expect(characterLink().getAttribute('aria-current')).toBe('page')
      fireEvent.click(characterLink())
      expect(path()).toBe('/characters')
    })
  })

  it.each([true, false])('disables Roll until a character is saved (wide viewport: %s)', (wide) => {
    vi.stubGlobal('matchMedia', () => ({ matches: wide, addEventListener() {}, removeEventListener() {} }))
    saveDraft(summaryDraft(worker('Wren')))
    renderAt('/characters')
    expect(button('Roll').disabled).toBe(true)
    expect(screen.queryByRole('link', { name: 'Roll' })).toBeNull()

    click('Create Character')
    click('Continue')
    click('Create')
    fireEvent.click(screen.getByRole('link', { name: 'Roll' }))
    expect(path()).toBe('/dice')
  })
})

describe('characters listing', () => {
  it('shows the empty state for malformed storage', () => {
    localStorage.setItem(CHARACTERS_KEY, '{oops')
    renderAt('/characters')
    expect(screen.getByText('No characters yet')).toBeTruthy()
  })

  it('lists characters by most recent update', () => {
    store(['Old', '2026-01-01'], ['New', '2026-03-01'], ['Mid', '2026-02-01'])
    renderAt('/characters')
    const names = screen.getAllByRole('row').slice(1).map((r) => within(r).getAllByRole('cell')[0].textContent)
    expect(names).toEqual(['New', 'Mid', 'Old'])
  })

  it.each([
    ['click', (el: HTMLElement) => fireEvent.click(el)],
    ['Enter', (el: HTMLElement) => fireEvent.keyDown(el, { key: 'Enter' })],
    ['Space', (el: HTMLElement) => fireEvent.keyDown(el, { key: ' ' })],
  ])('opens a character on %s', (_, activate) => {
    store(['Wren', '2026-01-01'])
    renderAt('/characters')
    activate(row('Wren'))
    expect(path()).toBe('/characters/id-Wren')
    expect(localStorage.getItem(ACTIVE_CHARACTER_ID_KEY)).toBe('id-Wren')
  })

  it('rolls for the last opened character, even after a reload', () => {
    const old = worker('Old')
    const records = [
      createSavedCharacter({ ...old, stats: { ...old.stats, strength: 71 } }, 'id-Old', new Date('2026-01-01')),
      createSavedCharacter(worker('New'), 'id-New', new Date('2026-03-01')),
    ]
    localStorage.setItem(CHARACTERS_KEY, JSON.stringify(records))
    const view = renderAt('/characters')
    fireEvent.click(row('Old'))
    view.unmount()

    renderAt('/dice')
    click('Stat')
    expect(screen.getByRole('radio', { name: 'Strength 71' })).toBeTruthy()
  })

  it('disables the actions and never opens the row from their cell', () => {
    store(['Wren', '2026-01-01'])
    renderAt('/characters')
    for (const action of ['Export', 'Copy', 'Delete']) expect(button(`${action} Wren`).disabled).toBe(true)

    const cell = within(row('Wren')).getAllByRole('cell')[2]
    fireEvent.click(cell)
    fireEvent.keyDown(cell, { key: 'Enter' })
    fireEvent.click(button('Delete Wren'))
    expect(path()).toBe('/characters')
  })
})

describe('character detail', () => {
  it('shows the saved character with a way back', () => {
    store(['Wren', '2026-01-01'])
    renderAt('/characters/id-Wren')
    expect(screen.getByDisplayValue('Wren')).toBeTruthy()
    expect(screen.getByDisplayValue('SHE / HER')).toBeTruthy()
    expect((screen.getByRole('textbox', { name: 'Strength' }) as HTMLInputElement).value).toBe('40')
    expect(screen.queryByRole('button', { name: 'Create' })).toBeNull()

    fireEvent.click(screen.getByRole('link', { name: 'Select Character' }))
    expect(path()).toBe('/characters')
  })

  it('shows a not-found state for an unknown id', () => {
    renderAt('/characters/missing')
    expect(screen.getByText('Character not found')).toBeTruthy()
    fireEvent.click(screen.getByRole('link', { name: 'Select Character' }))
    expect(path()).toBe('/characters')
  })
})

describe('creation draft', () => {
  it('opens a fresh wizard without a prompt, leaving no draft until something changes', () => {
    store(['Ash', '2026-01-01']) // Keeps the navigation's Roll a link, distinct from the wizard's Roll button.
    renderAt('/characters')
    click('Create Character')
    expect(path()).toBe('/characters/new')
    expect(localStorage.getItem(DRAFT_KEY)).toBeNull()

    click('Roll')
    expect(loadDraft()?.stats.strength).toBeTypeOf('number')
  })

  it('survives leaving the wizard and a reload', () => {
    store(['Ash', '2026-01-01'])
    const view = renderAt('/characters/new')
    click('Roll')
    click('Confirm')
    const draft = loadDraft()
    fireEvent.click(screen.getByRole('link', { name: 'Roll' }))
    view.unmount()

    renderAt('/characters/new')
    expect(screen.getByText('Roll 5d10 for each Save')).toBeTruthy()
    click('Back')
    expect(loadDraft()).toEqual({ ...draft, activeStep: 0 })
  })

  it('resumes the draft on Continue', () => {
    saveDraft(summaryDraft(worker('Wren')))
    renderAt('/characters')
    click('Create Character')
    expect(path()).toBe('/characters')
    click('Continue')
    expect(path()).toBe('/characters/new')
    expect(screen.getByDisplayValue('Wren')).toBeTruthy()
  })

  it('discards the draft on Restart', () => {
    saveDraft(summaryDraft(worker('Wren')))
    renderAt('/characters')
    click('Create Character')
    click('Restart')
    expect(path()).toBe('/characters/new')
    expect(screen.getByText('Roll 6d10 for each Stat')).toBeTruthy()
    expect(localStorage.getItem(DRAFT_KEY)).toBeNull()
  })

  it('starts fresh when the stored draft is malformed', () => {
    localStorage.setItem(DRAFT_KEY, '{"activeStep":7}')
    renderAt('/characters/new')
    expect(screen.getByText('Roll 6d10 for each Stat')).toBeTruthy()
  })
})

describe('Create', () => {
  it('saves one trimmed character, clears the draft and lists it', () => {
    store(['Ash', '2026-01-01'])
    saveDraft(summaryDraft(worker('  Wren ', ' xe / xem  ')))
    renderAt('/characters/new')
    const create = button('Create')
    fireEvent.click(create)
    fireEvent.click(create)

    expect(path()).toBe('/characters')
    expect(row('Wren')).toBeTruthy()
    expect(localStorage.getItem(DRAFT_KEY)).toBeNull()
    expect(loadCharacters().map((s) => [s.character.name, s.character.pronouns])).toEqual([
      ['Ash', 'SHE / HER'],
      ['Wren', 'xe / xem'],
    ])
  })

  it('keeps Summary edits in the draft until Create, which trims and saves them', () => {
    saveDraft(summaryDraft(worker('Wren')))
    renderAt('/characters/new')
    const type = (name: string, value: string) =>
      fireEvent.change(screen.getByRole('textbox', { name }), { target: { value } })

    // Never blurred: Create must use what is on screen.
    type('Character Name', ' Ash ')
    type('Pronouns', ' xe / xem ')
    expect(loadDraft()?.character).toMatchObject({ name: ' Ash ', pronouns: ' xe / xem ' })
    expect(localStorage.getItem(CHARACTERS_KEY)).toBeNull()

    click('Create')
    expect(loadCharacters().map((s) => [s.character.name, s.character.pronouns])).toEqual([['Ash', 'xe / xem']])
  })

  it('makes the new character active, overriding the previous one', () => {
    store(['Ash', '2026-01-01'])
    localStorage.setItem(ACTIVE_CHARACTER_ID_KEY, 'id-Ash')
    saveDraft(summaryDraft(worker('Wren')))
    renderAt('/characters/new')
    click('Create')

    expect(loadActiveCharacter()?.character.name).toBe('Wren')
  })

  it('keeps the draft and explains when storage rejects the save', () => {
    saveDraft(summaryDraft(worker('Wren')))
    renderAt('/characters/new')
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    click('Create')

    expect(path()).toBe('/characters/new')
    expect(screen.getByRole('alert').textContent).toContain('could not be saved')
    expect(loadDraft()?.character?.name).toBe('Wren')
  })
})
