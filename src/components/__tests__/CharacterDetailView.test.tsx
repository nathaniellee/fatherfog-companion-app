// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../App'
import { applyClass, createCharacter } from '../../domain/creation'
import { getClass } from '../../domain/data/classes'
import { getEquipment } from '../../domain/data/equipment'
import { BROOCHES, CLOAK_COLORS, TRINKETS, getBrooch, getTrinket } from '../../domain/data/flavor'
import { getSkill } from '../../domain/data/skills'
import { type VitalField, getNumericField } from '../../domain/numericFields'
import { createSavedCharacter } from '../../domain/roster'
import { constantRng } from '../../domain/testing/rng'
import type { Character, InventoryItem, OwnedSkill } from '../../domain/types'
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

const VITALS: readonly [label: string, field: VitalField][] = [
  ['Current Health', 'currentHealth'],
  ['Maximum Health', 'maxHealth'],
  ['Current Hope', 'currentHope'],
  ['Maximum Hope', 'maxHope'],
]

/** The value (definition) shown for a label (term). */
const definition = (label: string) => {
  const index = screen.getAllByRole('term').findIndex((term) => term.textContent === label)
  return screen.getAllByRole('definition')[index]
}
const badge = (label: string, value: number) => screen.getByLabelText(`${label}: ${value}`)

describe('CharacterDetailView editing', () => {
  it.each(VITALS)('saves an edited %s, which survives a reload', (label, key) => {
    const view = open()
    edit(label, '17')
    expect(getNumericField(wren().character, key)).toBe(17)
    expect(Date.parse(wren().updatedAt)).toBeGreaterThan(Date.parse(CREATED))

    view.unmount()
    open()
    expect(field(label).value).toBe('17')
  })

  it('offers inputs for the Vitals only', () => {
    open()
    const names = screen.getAllByRole('textbox').map((input) => input.getAttribute('aria-label'))
    expect(new Set(names)).toEqual(new Set(VITALS.map(([label]) => label)))
  })

  it('selects the whole number on focus, ready to be replaced', async () => {
    open()
    act(() => field('Maximum Health').focus())
    await waitFor(() =>
      expect([field('Maximum Health').selectionStart, field('Maximum Health').selectionEnd]).toEqual([0, 2]),
    )
  })

  it('shows the current Health lowered with its maximum', () => {
    open()
    edit('Maximum Health', '20')
    expect(field('Current Health').value).toBe('20')
    expect(wren().character.health).toEqual({ current: 20, max: 20 })
  })

  it('shows the clamped value after an out-of-range entry', () => {
    open()
    edit('Current Hope', '150')
    expect(field('Current Hope').value).toBe('100')
    edit('Current Health', '-4')
    expect(field('Current Health').value).toBe('0')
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
    type('Current Hope', '3')
    fireEvent.keyDown(field('Current Hope'), { key: 'Escape' })
    act(() => field('Current Hope').blur())
    expect(field('Current Hope').value).toBe('100')
    expect(wren()).toEqual(saved('Wren'))
  })

  it.each(['', '1.5', 'abc', '40'])('leaves the saved record untouched when Maximum Health is entered as %j', (text) => {
    open()
    edit('Maximum Health', text)
    expect(field('Maximum Health').value).toBe('40')
    expect(wren()).toEqual(saved('Wren'))
  })

  it('moves the edited character to the top of the list', () => {
    open()
    edit('Current Hope', '12')
    fireEvent.click(screen.getByRole('link', { name: 'Select Character' }))
    const rows = screen.getAllByRole('row', { name: /^View / }).map((row) => row.getAttribute('aria-label'))
    expect(rows).toEqual(['View Wren', 'View Ash'])
  })

  it('explains a failed save and keeps showing the saved value', () => {
    open()
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    edit('Maximum Health', '20')
    expect(screen.getByRole('alert').textContent).toContain('could not be saved')
    expect(field('Maximum Health').value).toBe('40')
  })
})

describe('CharacterDetailView read-only values', () => {
  const READ_ONLY: [label: string, value: string, find: () => HTMLElement][] = [
    ['Character Name', 'Wren', () => definition('Character Name')],
    ['Pronouns', 'SHE / HER', () => definition('Pronouns')],
    ['Strength', '40', () => badge('Strength', 40)],
    ['Intellect', '30', () => badge('Intellect', 30)],
    ['Will', '30', () => badge('Will', 30)],
    ['Body', '30', () => badge('Body', 30)],
    ['Mind', '30', () => badge('Mind', 30)],
    ['Spirit', '30', () => badge('Spirit', 30)],
  ]

  it.each(READ_ONLY)('shows %s as %s, not editable by click, tap or keyboard', (_, value, find) => {
    open()
    const inputs = screen.getAllByRole('textbox')
    const element = find()
    expect(element.textContent).toBe(value)
    expect(element.closest('[tabindex], [contenteditable], button, a, input')).toBeNull()

    fireEvent.pointerDown(element, { pointerType: 'touch' })
    fireEvent.pointerUp(element, { pointerType: 'touch' })
    fireEvent.click(element)
    fireEvent.doubleClick(element)
    act(() => element.focus())
    expect(document.activeElement).toBe(document.body)
    for (const key of ['Enter', ' ', '5', 'Backspace']) fireEvent.keyDown(element, { key })

    expect(screen.getAllByRole('textbox')).toEqual(inputs)
    expect(find().textContent).toBe(value)
    expect(wren()).toEqual(saved('Wren'))
  })
})

describe('CharacterDetailView sections', () => {
  const fieldsIn = (section: string) =>
    within(screen.getByRole('region', { name: section }))
      .queryAllByRole('textbox')
      .map((input) => input.getAttribute('aria-label'))

  const labelsIn = (section: string) =>
    within(screen.getByRole('region', { name: section }))
      .getAllByLabelText(/: \d+$/)
      .map((element) => element.getAttribute('aria-label'))

  it('groups the values under their section', () => {
    open()
    expect(labelsIn('Stats')).toEqual(['Strength: 40', 'Intellect: 30', 'Will: 30'])
    expect(labelsIn('Saves')).toEqual(['Body: 30', 'Mind: 30', 'Spirit: 30'])
    expect(new Set(fieldsIn('Vitals'))).toEqual(
      new Set(['Current Health', 'Maximum Health', 'Current Hope', 'Maximum Hope']),
    )
  })

  it('shows the class and equipment in their own sections', () => {
    open()
    const section = (name: string) => within(screen.getByRole('region', { name }))
    expect(section('Class').getByText(getClass('worker').name)).toBeTruthy()
    expect(section('Equipment').queryByRole('term')).toBeNull() // Chips only, no text rows.
    expect(section('Equipment').queryByText('Rucksack')).toBeNull() // Only matters during creation.
    expect([...fieldsIn('Class'), ...fieldsIn('Equipment')]).toEqual([])
  })

  it.each(['Character Name', 'Pronouns'])('keeps %s outside the titled sections', (label) => {
    open()
    expect(definition(label).closest('section')).toBeNull()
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

describe('CharacterDetailView equipment', () => {
  const LABELS = ['Cloak', 'Brooch', 'Trinket'] as const
  const FLAVOR = { cloakColor: 'Red', broochIndex: 78, trinketIndex: 91 } as const

  const openWithFlavor = (flavor: Partial<Character> = FLAVOR) => {
    const record = saved('Wren')
    localStorage.setItem(
      CHARACTERS_KEY,
      JSON.stringify([{ ...record, character: { ...record.character, ...flavor } }]),
    )
    open()
  }
  const section = () => within(screen.getByRole('region', { name: 'Equipment' }))
  const chip = (name: string) => section().getByRole('button', { name })
  const dialog = (name: string) => within(screen.getByRole('dialog', { name }))
  const valueControl = (name: string) => dialog(name).getByRole('button', { name: new RegExp(`^Change ${name} `) })
  const buttonsIn = (name: string) => dialog(name).getAllByRole('button').map((button) => button.textContent)
  const openList = (name: string) => {
    fireEvent.click(chip(name))
    fireEvent.click(valueControl(name))
  }

  it.each([
    ['set', FLAVOR],
    ['unset', { cloakColor: null, broochIndex: null, trinketIndex: null }],
  ])('always shows coin first, then rations, and a chip per flavor item last (%s)', (_, flavor) => {
    openWithFlavor({ ...flavor, coin: 123, rations: 7 })
    expect(section().getAllByRole('button').map((button) => button.textContent)).toEqual([
      '123 Coins',
      '7 Rations',
      ...LABELS,
    ])
  })

  it.each([
    ['Cloak', 'Red'],
    ['Brooch', getBrooch(FLAVOR.broochIndex).title],
    ['Trinket', getTrinket(FLAVOR.trinketIndex).title],
  ])('opens the details for %s', (label, value) => {
    openWithFlavor()
    fireEvent.click(chip(label))

    const dialog = within(screen.getByRole('dialog', { name: label }))
    expect(dialog.getByRole('heading', { name: label })).toBeTruthy()
    // The value and Back are the only controls, so there is no way to re-roll or delete the item.
    expect(dialog.getAllByRole('button').map((button) => button.textContent)).toEqual([value, 'Back'])
  })

  it.each(LABELS)('shows a placeholder in the details when %s is unset', (label) => {
    openWithFlavor({ cloakColor: null, broochIndex: null, trinketIndex: null })
    fireEvent.click(chip(label))
    expect(valueControl(label).textContent).toBe('--')
  })

  it.each([
    ['Enter', 'keyDown', 'Enter'],
    ['Space', 'keyUp', ' '],
  ] as const)('opens the details with %s', (_, event, key) => {
    openWithFlavor()
    act(() => chip('Brooch').focus())
    fireEvent[event](chip('Brooch'), { key })
    expect(screen.getByRole('dialog', { name: 'Brooch' })).toBeTruthy()
  })

  it('closes the details with Back, leaving the character unchanged', async () => {
    openWithFlavor()
    const before = wren()
    fireEvent.click(chip('Trinket'))
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(wren()).toEqual(before)
  })

  const UNSET = { cloakColor: null, broochIndex: null, trinketIndex: null }
  const titles = (table: readonly { title: string }[]) => table.map(({ title }) => title)

  it.each([
    ['Cloak', CLOAK_COLORS, 'Red'],
    ['Brooch', BROOCHES, getBrooch(FLAVOR.broochIndex).title],
    ['Trinket', TRINKETS, getTrinket(FLAVOR.trinketIndex).title],
  ])('lists every %s in place of the value, with the current one marked and focused', (label, table, current) => {
    openWithFlavor()
    openList(label)
    expect(buttonsIn(label)).toEqual([...titles(table), 'Back'])

    const marked = dialog(label)
      .getAllByRole('button')
      .filter((button) => button.getAttribute('aria-current') === 'true')
    expect(marked.map((button) => button.textContent)).toEqual([current])
    expect(document.activeElement).toBe(marked[0])
    expect(wren().updatedAt).toBe(CREATED)
  })

  describe.each([
    ['set', FLAVOR],
    ['unset', UNSET],
  ])('with the items %s', (_, flavor) => {
    it.each([
      ['Cloak', 'Blue', { cloakColor: 'Blue' }],
      ['Brooch', getBrooch(4).title, { broochIndex: 4 }],
      ['Trinket', getTrinket(99).title, { trinketIndex: 99 }],
    ])('saves a newly selected %s and shows only the new value', (label, title, change) => {
      openWithFlavor(flavor)
      const before = wren()
      openList(label)
      fireEvent.click(dialog(label).getByRole('button', { name: title }))

      expect(buttonsIn(label)).toEqual([title, 'Back'])
      expect(document.activeElement).toBe(valueControl(label))
      expect(wren().character).toEqual({ ...before.character, ...change })
      expect(Date.parse(wren().updatedAt)).toBeGreaterThan(Date.parse(CREATED))

      cleanup()
      open()
      fireEvent.click(chip(label))
      expect(valueControl(label).textContent).toBe(title)
    })
  })

  it('returns to the value without saving when the current option is selected again', () => {
    openWithFlavor()
    const before = wren()
    openList('Cloak')
    fireEvent.click(dialog('Cloak').getByRole('button', { name: 'Red' }))
    expect(buttonsIn('Cloak')).toEqual(['Red', 'Back'])
    expect(wren()).toEqual(before)
  })

  it('starts from the value again after Back closes the list', async () => {
    openWithFlavor()
    const before = wren()
    openList('Cloak')
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(wren()).toEqual(before)

    fireEvent.click(chip('Cloak'))
    expect(buttonsIn('Cloak')).toEqual(['Red', 'Back'])
  })

  it('keeps showing the saved value when the selection cannot be stored', () => {
    openWithFlavor()
    openList('Cloak')
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    fireEvent.click(dialog('Cloak').getByRole('button', { name: 'Blue' }))
    expect(buttonsIn('Cloak')).toEqual(['Red', 'Back'])
    expect(screen.getByText(/could not be saved/)).toBeTruthy()
  })
})

describe('CharacterDetailView coin', () => {
  const openWithCoin = (coin: number) => {
    const record = saved('Wren')
    localStorage.setItem(CHARACTERS_KEY, JSON.stringify([{ ...record, character: { ...record.character, coin } }]))
    open()
  }
  const section = () => within(screen.getByRole('region', { name: 'Equipment' }))
  const chip = (coin: number) => section().getByRole('button', { name: new RegExp(`^${coin} Coins?$`) })
  const dialog = () => within(screen.getByRole('dialog', { name: 'Coin' }))
  const input = (name: string) => dialog().getByRole('textbox', { name }) as HTMLInputElement
  const enter = (text: string) => fireEvent.change(input('Amount'), { target: { value: text } })
  const press = (name: string) => fireEvent.click(dialog().getByRole('button', { name }))

  it.each([
    [123, '123 Coins'],
    [1, '1 Coin'],
    [0, '0 Coins'],
    [-1, '-1 Coin'],
    [-99, '-99 Coins'],
  ])('shows %i coin as the chip "%s" and not as a text row', (coin, label) => {
    openWithCoin(coin)
    expect(chip(coin).textContent).toBe(label)
    expect(section().queryByText('Coin')).toBeNull()
  })

  it('opens with the read-only balance and an amount of 0', () => {
    openWithCoin(123)
    fireEvent.click(chip(123))
    expect(dialog().getByRole('heading', { name: 'Coin' })).toBeTruthy()
    expect(input('Current Coin').value).toBe('123')
    expect(input('Current Coin').readOnly).toBe(true)
    expect(input('Amount').value).toBe('0')
    expect(dialog().getAllByRole('button').map((button) => button.textContent)).toEqual(['-', '+', 'Back'])
  })

  it.each([
    ['Enter', 'keyDown', 'Enter'],
    ['Space', 'keyUp', ' '],
  ] as const)('opens with %s', (_, event, key) => {
    openWithCoin(5)
    act(() => chip(5).focus())
    fireEvent[event](chip(5), { key })
    expect(dialog().getByRole('heading', { name: 'Coin' })).toBeTruthy()
  })

  it.each([
    ['Add Coin', 100, '23', 123],
    ['Subtract Coin', 100, '40', 60],
    ['Subtract Coin', 10, '25', -15],
    ['Add Coin', -99, '100', 1],
  ])('%s takes %i by %s to %i, which survives a reload', (control, coin, amount, expected) => {
    openWithCoin(coin)
    const before = wren()
    fireEvent.click(chip(coin))
    enter(amount)
    press(control)

    expect(input('Current Coin').value).toBe(String(expected))
    expect(wren().character).toEqual({ ...before.character, coin: expected })
    expect(Date.parse(wren().updatedAt)).toBeGreaterThan(Date.parse(CREATED))

    cleanup()
    open()
    expect(chip(expected)).toBeTruthy()
  })

  it('limits the amount to 6 digits and the balance to 999999', () => {
    openWithCoin(10)
    fireEvent.click(chip(10))
    expect(input('Amount').maxLength).toBe(6)
    enter('999999')
    press('Add Coin')
    expect(input('Current Coin').value).toBe('999999')
    expect(wren().character.coin).toBe(999999)
  })

  it('applies the amount again on each press', () => {
    openWithCoin(10)
    fireEvent.click(chip(10))
    enter('5')
    press('Add Coin')
    press('Add Coin')
    press('Subtract Coin')
    expect(wren().character.coin).toBe(15)
  })

  it.each(['', ' ', '0', '1.5', 'abc', '-', '99999999999999999999'])('saves nothing for an amount of %j', (text) => {
    openWithCoin(10)
    const before = wren()
    fireEvent.click(chip(10))
    enter(text)
    press('Add Coin')
    press('Subtract Coin')
    expect(input('Current Coin').value).toBe('10')
    expect(wren()).toEqual(before)
  })

  it('selects the amount on focus, ready to be replaced', async () => {
    openWithCoin(10)
    fireEvent.click(chip(10))
    act(() => input('Amount').focus())
    await waitFor(() => expect([input('Amount').selectionStart, input('Amount').selectionEnd]).toEqual([0, 1]))
  })

  it('closes with Back, discarding an amount that was not applied', async () => {
    openWithCoin(10)
    const before = wren()
    fireEvent.click(chip(10))
    enter('5')
    press('Back')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(wren()).toEqual(before)

    fireEvent.click(chip(10))
    expect(input('Amount').value).toBe('0')
  })

  it('keeps showing the saved balance when the change cannot be stored', () => {
    openWithCoin(10)
    fireEvent.click(chip(10))
    enter('5')
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    press('Add Coin')
    expect(input('Current Coin').value).toBe('10')
    expect(screen.getByText(/could not be saved/)).toBeTruthy()
  })
})

describe('CharacterDetailView rations', () => {
  const openWithRations = (rations: number) => {
    const record = saved('Wren')
    localStorage.setItem(CHARACTERS_KEY, JSON.stringify([{ ...record, character: { ...record.character, rations } }]))
    open()
  }
  const section = () => within(screen.getByRole('region', { name: 'Equipment' }))
  const chip = (rations: number) => section().getByRole('button', { name: new RegExp(`^${rations} Rations?$`) })
  const dialog = () => within(screen.getByRole('dialog', { name: 'Equipment Details' }))

  it.each([
    [7, '7 Rations'],
    [1, '1 Ration'],
    [0, '0 Rations'],
  ])('shows %i rations as the chip "%s" and not as a text row', (rations, label) => {
    openWithRations(rations)
    expect(chip(rations).textContent).toBe(label)
    expect(section().queryByText('Rations')).toBeNull()
  })

  it('opens the generic details with the name, description and quantity', () => {
    openWithRations(7)
    fireEvent.click(chip(7))
    expect(dialog().getByRole('heading', { name: 'Equipment Details' })).toBeTruthy()
    expect(dialog().getAllByRole('term').map((term) => term.textContent)).toEqual(['Name', 'Description'])
    expect(dialog().getAllByRole('definition').map((value) => value.textContent)).toEqual([
      'Rations',
      getEquipment('dried-meal').description,
    ])
    expect(field('Quantity').value).toBe('7')
    expect(dialog().getAllByRole('button').map((button) => button.textContent)).toEqual(['Back'])
  })

  it.each([
    ['Enter', 'keyDown', 'Enter'],
    ['Space', 'keyUp', ' '],
  ] as const)('opens with %s', (_, event, key) => {
    openWithRations(5)
    act(() => chip(5).focus())
    fireEvent[event](chip(5), { key })
    expect(dialog().getByRole('heading', { name: 'Equipment Details' })).toBeTruthy()
  })

  it.each([
    ['12', 12],
    ['0', 0],
    ['-4', 0],
  ])('saves a quantity entered as %j as %i, which survives a reload', (text, expected) => {
    openWithRations(7)
    const before = wren()
    fireEvent.click(chip(7))
    edit('Quantity', text)

    expect(field('Quantity').value).toBe(String(expected))
    expect(wren().character).toEqual({ ...before.character, rations: expected })
    expect(Date.parse(wren().updatedAt)).toBeGreaterThan(Date.parse(CREATED))

    cleanup()
    open()
    expect(chip(expected)).toBeTruthy()
  })

  it.each(['', '1.5', 'abc', '7'])('saves nothing for a quantity of %j', (text) => {
    openWithRations(7)
    const before = wren()
    fireEvent.click(chip(7))
    edit('Quantity', text)
    expect(field('Quantity').value).toBe('7')
    expect(wren()).toEqual(before)
  })

  it('closes with Back, leaving the character unchanged', async () => {
    openWithRations(7)
    const before = wren()
    fireEvent.click(chip(7))
    fireEvent.click(dialog().getByRole('button', { name: 'Back' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(wren()).toEqual(before)
  })

  it('saves a quantity still being typed when Back is pressed', async () => {
    openWithRations(7)
    fireEvent.click(chip(7))
    type('Quantity', '9')
    // Like a tap on iOS, this click does not blur the input first.
    fireEvent.click(dialog().getByRole('button', { name: 'Back' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(wren().character.rations).toBe(9)
    expect(chip(9)).toBeTruthy()
  })

  it('keeps showing the saved quantity when the change cannot be stored', () => {
    openWithRations(7)
    fireEvent.click(chip(7))
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    edit('Quantity', '9')
    expect(field('Quantity').value).toBe('7')
    expect(screen.getByText(/could not be saved/)).toBeTruthy()
  })
})

describe('CharacterDetailView inventory', () => {
  const row = (instanceId: string, item: Partial<InventoryItem>): InventoryItem => ({
    instanceId,
    catalogItemId: 'custom-item',
    name: 'Custom Item',
    quantity: 1,
    source: 'rucksack',
    equipped: false,
    ...item,
  })
  const SWORD = row('a', { catalogItemId: 'hand-weapon', name: 'Hand Weapon', customName: 'Short Sword' })
  const QUILLS = row('b', { catalogItemId: 'quill', name: 'Quill', quantity: 3 })
  const ROWBOAT = row('c', { customName: 'Rowboat' })
  const ROPE = row('d', { catalogItemId: 'rope', name: 'Rope' })
  const INVENTORY = [SWORD, QUILLS, ROWBOAT, ROPE]

  const openWithInventory = (inventory: InventoryItem[] = INVENTORY) => {
    const record = saved('Wren')
    const character = { ...record.character, coin: 5, rations: 7, inventory }
    localStorage.setItem(CHARACTERS_KEY, JSON.stringify([{ ...record, character }]))
    open()
  }
  const section = () => within(screen.getByRole('region', { name: 'Equipment' }))
  const chip = (name: string) => section().getByRole('button', { name })
  const chips = () => section().getAllByRole('button').map((button) => button.textContent)
  const dialog = () => within(screen.getByRole('dialog', { name: 'Equipment Details' }))
  const details = () => dialog().getAllByRole('definition').map((value) => value.textContent)

  it('lists items by display name between rations and the flavor items, with quantities above 1', () => {
    openWithInventory()
    expect(chips()).toEqual([
      '5 Coins',
      '7 Rations',
      'Quill x3',
      getEquipment('rope').name,
      'Rowboat',
      'Short Sword',
      'Cloak',
      'Brooch',
      'Trinket',
    ])
  })

  it.each([
    ['Quill x3', 'Quill', getEquipment('quill').description, '3'],
    ['Short Sword', 'Short Sword', '--', '1'],
    ['Rowboat', 'Rowboat', '--', '1'],
  ])('opens the details for %s', (label, name, description, quantity) => {
    openWithInventory()
    fireEvent.click(chip(label))
    expect(dialog().getAllByRole('term').map((term) => term.textContent)).toEqual(['Name', 'Description'])
    expect(details()).toEqual([name, description])
    expect(field('Quantity').value).toBe(quantity)
    expect(dialog().getAllByRole('button').map((button) => button.textContent)).toEqual(['Back'])
  })

  it.each([
    ['Enter', 'keyDown', 'Enter'],
    ['Space', 'keyUp', ' '],
  ] as const)('opens with %s', (_, event, key) => {
    openWithInventory()
    act(() => chip('Rowboat').focus())
    fireEvent[event](chip('Rowboat'), { key })
    expect(details()[0]).toBe('Rowboat')
  })

  it('saves an edited quantity, which survives a reload', () => {
    openWithInventory()
    const before = wren()
    fireEvent.click(chip('Short Sword'))
    edit('Quantity', '2')

    expect(field('Quantity').value).toBe('2')
    expect(wren().character).toEqual({
      ...before.character,
      inventory: [{ ...SWORD, quantity: 2 }, QUILLS, ROWBOAT, ROPE],
    })
    expect(Date.parse(wren().updatedAt)).toBeGreaterThan(Date.parse(CREATED))

    cleanup()
    open()
    expect(chip('Short Sword x2')).toBeTruthy()
  })

  it('removes the item and closes the dialog at a quantity of 0', async () => {
    openWithInventory()
    const before = wren()
    fireEvent.click(chip('Quill x3'))
    edit('Quantity', '0')

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(chips()).not.toContain('Quill x3')
    expect(wren().character).toEqual({ ...before.character, inventory: [SWORD, ROWBOAT, ROPE] })
    expect(Date.parse(wren().updatedAt)).toBeGreaterThan(Date.parse(CREATED))

    // The page is usable again, not left hidden behind the removed dialog.
    fireEvent.click(chip('Rowboat'))
    expect(details()[0]).toBe('Rowboat')
  })

  it('removes the item when Back is pressed with 0 still being typed', async () => {
    openWithInventory()
    fireEvent.click(chip('Rowboat'))
    type('Quantity', '0')
    // Like a tap on iOS, this click does not blur the input first.
    fireEvent.click(dialog().getByRole('button', { name: 'Back' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(wren().character.inventory).toEqual([SWORD, QUILLS, ROPE])
  })

  it.each(['', '1.5', 'abc', '-4', '3'])('saves nothing for a quantity of %j', (text) => {
    openWithInventory()
    const before = wren()
    fireEvent.click(chip('Quill x3'))
    edit('Quantity', text)
    expect(field('Quantity').value).toBe('3')
    expect(wren()).toEqual(before)
  })

  it('closes with Back, leaving the character unchanged', async () => {
    openWithInventory()
    const before = wren()
    fireEvent.click(chip('Rowboat'))
    fireEvent.click(dialog().getByRole('button', { name: 'Back' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(wren()).toEqual(before)
  })

  it('keeps the item when its removal cannot be stored', () => {
    openWithInventory()
    fireEvent.click(chip('Quill x3'))
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    edit('Quantity', '0')
    expect(field('Quantity').value).toBe('3')
    expect(screen.getByText(/could not be saved/)).toBeTruthy()
  })
})
