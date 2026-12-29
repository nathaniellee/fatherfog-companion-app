// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../App'
import { applyClass, createCharacter } from '../../domain/creation'
import { getClass } from '../../domain/data/classes'
import { getSkill } from '../../domain/data/skills'
import { type NumericField, getNumericField } from '../../domain/numericFields'
import { createSavedCharacter } from '../../domain/roster'
import { constantRng } from '../../domain/testing/rng'
import type { OwnedSkill } from '../../domain/types'
import { CHARACTERS_KEY, findCharacter } from '../../storage/characterStorage'

const CREATED = '2026-01-01T00:00:00.000Z'

/** Strength 40, Health 40/40, Hope 100/100. */
const saved = (name: string, createdAt = CREATED) =>
  createSavedCharacter(
    { ...applyClass(createCharacter({ id: name, name }, constantRng(0.45)), 'worker'), pronouns: 'SHE / HER' },
    name,
    new Date(createdAt),
  )

beforeEach(() => {
  localStorage.setItem(CHARACTERS_KEY, JSON.stringify([saved('Wren'), saved('Ash', '2026-01-02')]))
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const open = () =>
  render(
    <MemoryRouter initialEntries={['/characters/Wren']}>
      <App />
    </MemoryRouter>,
  )

const field = (name: string) => screen.getByRole('textbox', { name }) as HTMLInputElement
const type = (name: string, text: string) => {
  act(() => field(name).focus())
  fireEvent.change(field(name), { target: { value: text } })
}
const edit = (name: string, text: string) => {
  type(name, text)
  act(() => field(name).blur())
}
const wren = () => findCharacter('Wren')!

const FIELDS: readonly [label: string, field: NumericField][] = [
  ['Strength', 'strength'],
  ['Intellect', 'intellect'],
  ['Will', 'will'],
  ['Body', 'body'],
  ['Mind', 'mind'],
  ['Spirit', 'spirit'],
  ['Current Health', 'currentHealth'],
  ['Maximum Health', 'maxHealth'],
  ['Current Hope', 'currentHope'],
  ['Maximum Hope', 'maxHope'],
]

const IDENTITY_FIELDS: readonly [label: string, key: 'name' | 'pronouns'][] = [
  ['Character Name', 'name'],
  ['Pronouns', 'pronouns'],
]

describe('CharacterDetailView editing', () => {
  it.each(FIELDS)('saves an edited %s, which survives a reload', (label, key) => {
    const view = open()
    edit(label, '17')
    expect(getNumericField(wren().character, key)).toBe(17)

    view.unmount()
    open()
    expect(field(label).value).toBe('17')
  })

  it('offers inputs for the name, pronouns and numeric fields only', () => {
    open()
    const names = screen.getAllByRole('textbox').map((input) => input.getAttribute('aria-label'))
    expect(new Set(names)).toEqual(new Set(['Character Name', 'Pronouns', ...FIELDS.map(([label]) => label)]))
  })

  it('selects the whole number on focus, ready to be replaced', async () => {
    open()
    act(() => field('Strength').focus())
    await waitFor(() => expect([field('Strength').selectionStart, field('Strength').selectionEnd]).toEqual([0, 2]))
  })

  it('shows the coupled Health changes when Strength is edited', () => {
    open()
    edit('Strength', '20')
    expect(field('Maximum Health').value).toBe('20')
    expect(field('Current Health').value).toBe('20')
    expect(wren().character.health).toEqual({ current: 20, max: 20 })
  })

  it('shows the clamped value after an out-of-range entry', () => {
    open()
    edit('Current Hope', '150')
    expect(field('Current Hope').value).toBe('100')
    edit('Body', '-4')
    expect(field('Body').value).toBe('0')
  })

  it('does not save or clamp anything until the entry is committed', () => {
    open()
    type('Maximum Health', '5')
    expect(wren()).toEqual(saved('Wren'))
    expect(field('Current Health').value).toBe('40')

    fireEvent.change(field('Maximum Health'), { target: { value: '55' } })
    fireEvent.keyDown(field('Maximum Health'), { key: 'Enter' })
    expect(wren().character.health).toEqual({ current: 40, max: 55 })
  })

  it('discards the entry on Escape', () => {
    open()
    type('Will', '3')
    fireEvent.keyDown(field('Will'), { key: 'Escape' })
    act(() => field('Will').blur())
    expect(field('Will').value).toBe(String(wren().character.stats.will))
    expect(wren()).toEqual(saved('Wren'))
  })

  it.each(['', '1.5', 'abc', '40'])('leaves the saved record untouched when Strength is entered as %j', (text) => {
    open()
    edit('Strength', text)
    expect(field('Strength').value).toBe('40')
    expect(wren()).toEqual(saved('Wren'))
  })

  it.each(IDENTITY_FIELDS)('saves a trimmed %s, which survives a reload', (label, key) => {
    const view = open()
    edit(label, '  New Value ')
    expect(field(label).value).toBe('New Value')
    expect(wren().character).toEqual({ ...saved('Wren').character, [key]: 'New Value' })
    expect(Date.parse(wren().updatedAt)).toBeGreaterThan(Date.parse(CREATED))

    view.unmount()
    open()
    expect(field(label).value).toBe('New Value')
  })

  it.each(IDENTITY_FIELDS)('saves the %s on Enter, not while typing', (label, key) => {
    open()
    type(label, 'New Value')
    expect(wren()).toEqual(saved('Wren'))
    fireEvent.keyDown(field(label), { key: 'Enter' })
    expect(wren().character[key]).toBe('New Value')
  })

  it.each(IDENTITY_FIELDS)('discards a changed %s on Escape', (label, key) => {
    open()
    type(label, 'New Value')
    fireEvent.keyDown(field(label), { key: 'Escape' })
    act(() => field(label).blur())
    expect(field(label).value).toBe(saved('Wren').character[key])
    expect(wren()).toEqual(saved('Wren'))
  })

  it.each(
    IDENTITY_FIELDS.flatMap(([label, key]) => ['', '   ', ` ${saved('Wren').character[key]} `].map((text) => [label, text, key] as const)),
  )('leaves the saved record untouched when %s is entered as %j', (label, text, key) => {
    open()
    edit(label, text)
    expect(field(label).value).toBe(saved('Wren').character[key])
    expect(wren()).toEqual(saved('Wren'))
  })

  it('moves the edited character to the top of the list', () => {
    open()
    edit('Will', '12')
    fireEvent.click(screen.getByRole('link', { name: 'Select Character' }))
    const rows = screen.getAllByRole('row', { name: /^View / }).map((row) => row.getAttribute('aria-label'))
    expect(rows).toEqual(['View Wren', 'View Ash'])
  })

  it('explains a failed save and keeps showing the saved value', () => {
    open()
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    edit('Strength', '20')
    expect(screen.getByRole('alert').textContent).toContain('could not be saved')
    expect(field('Strength').value).toBe('40')
  })
})

describe('CharacterDetailView sections', () => {
  const fieldsIn = (section: string) =>
    within(screen.getByRole('region', { name: section }))
      .queryAllByRole('textbox')
      .map((input) => input.getAttribute('aria-label'))

  it('groups the editable fields under their section', () => {
    open()
    expect(fieldsIn('Stats')).toEqual(['Strength', 'Intellect', 'Will'])
    expect(fieldsIn('Saves')).toEqual(['Body', 'Mind', 'Spirit'])
    expect(new Set(fieldsIn('Vitals'))).toEqual(
      new Set(['Current Health', 'Maximum Health', 'Current Hope', 'Maximum Hope']),
    )
  })

  it('shows the class and equipment read-only in their own sections', () => {
    open()
    const section = (name: string) => within(screen.getByRole('region', { name }))
    expect(section('Class').getByText(getClass('worker').name)).toBeTruthy()
    expect(section('Equipment').getByText('Rucksack')).toBeTruthy()
    expect([...fieldsIn('Class'), ...fieldsIn('Equipment')]).toEqual([])
  })

  it.each(IDENTITY_FIELDS)('keeps %s outside the titled sections', (label) => {
    open()
    expect(field(label).closest('section')).toBeNull()
  })
})

describe('CharacterDetailView skills', () => {
  const SKILLS: readonly OwnedSkill[] = [
    { skillId: 'Tinkering', source: 'class' },
    { skillId: 'Athletics', source: 'coinStory' },
    { skillId: 'Sneaking', source: 'purchase' },
    { skillId: 'Cooking', source: 'legacyArtifact' },
    { skillId: 'Weapon Specialty', customLabel: 'Handaxe', source: 'purchase' },
    { skillId: 'Weapon Specialty', customLabel: 'Longbow', source: 'purchase' },
  ]

  const openWithSkills = (skills: readonly OwnedSkill[] = SKILLS) => {
    const record = saved('Wren')
    const character = { ...record.character, skills: [...skills] }
    localStorage.setItem(CHARACTERS_KEY, JSON.stringify([{ ...record, character }]))
    open()
  }
  const section = () => within(screen.getByRole('region', { name: 'Skills' }))
  const press = (name: string) => fireEvent.click(section().getByRole('button', { name }))

  it('shows every owned skill with its rank modifier', () => {
    openWithSkills()
    expect(section().getAllByRole('button').map((pill) => pill.textContent)).toEqual([
      'Tinkering +10',
      'Athletics +10',
      'Sneaking +15',
      'Cooking +20',
      'Handaxe Specialty +15',
      'Longbow Specialty +15',
    ])
  })

  it('shows a placeholder when no skills are owned', () => {
    openWithSkills([])
    expect(section().getByText('—')).toBeTruthy()
    expect(section().queryByRole('button')).toBeNull()
  })

  it.each([
    ['Athletics +10', 'Athletics', 'Common Skill', 'Athletics'],
    ['Sneaking +15', 'Sneaking', 'Expert Skill', 'Sneaking'],
    ['Cooking +20', 'Cooking', 'Master Skill', 'Cooking'],
    ['Handaxe Specialty +15', 'Handaxe Specialty', 'Expert Skill', 'Weapon Specialty'],
  ] as const)('opens read-only details for %s', (pill, name, rank, skillId) => {
    openWithSkills()
    press(pill)

    const dialog = within(screen.getByRole('dialog', { name }))
    expect(dialog.getByRole('heading', { name })).toBeTruthy()
    expect(dialog.getByText(rank)).toBeTruthy()
    expect(dialog.getByText(getSkill(skillId).description)).toBeTruthy()
    // Back is the only control, so there is no way to remove the skill.
    expect(dialog.getAllByRole('button').map((button) => button.textContent)).toEqual(['Back'])
  })

  it.each([
    ['Back', () => fireEvent.click(screen.getByRole('button', { name: 'Back' }))],
    ['Escape', () => fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })],
  ])('closes the details with %s, leaving the character unchanged', async (_, close) => {
    openWithSkills()
    const before = wren()
    press('Sneaking +15')
    close()
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(wren()).toEqual(before)
  })
})
