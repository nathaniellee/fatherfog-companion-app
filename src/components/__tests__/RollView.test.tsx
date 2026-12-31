// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { applyClass, createCharacter } from '../../domain/creation'
import { lookupDespairResult } from '../../domain/data/despairTable'
import { createSavedCharacter } from '../../domain/roster'
import { constantRng, indicesRng } from '../../domain/testing/rng'
import { ACTIVE_CHARACTER_ID_KEY, CHARACTERS_KEY } from '../../storage/characterStorage'
import { RollDialog } from '../RollDialog'
import { RollView } from '../RollView'

afterEach(cleanup)

/** RollView links to the active character, so it needs a router. */
const renderRollView = (view: ReactElement) => render(view, { wrapper: MemoryRouter })

const TARGETS = [
  { id: 'strength', label: 'Strength', value: 40 },
  { id: 'intellect', label: 'Intellect', value: 30 },
  { id: 'will', label: 'Will', value: 30 },
]

/** Labels of every selected target, skill and modifier in the open dialog. */
function selections() {
  const dialog = within(screen.getByRole('dialog'))
  return [
    ...dialog.queryAllByRole('radio', { checked: true }).map((el) => el.getAttribute('aria-label')),
    ...dialog.queryAllByRole('button', { pressed: true }).map((el) => el.textContent),
  ]
}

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
    fireEvent.click(btn(/^Advantage$/))
    fireEvent.click(btn(/^Disadvantage$/))
    expect(btn(/^Advantage$/).getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(btn(/^Roll$/))
    expect(onRoll).toHaveBeenCalledWith({ targetId: 'strength', skillId: '1', modifier: 'disadvantage' })
  })

  it('lets a skill and the modifier be toggled back off', () => {
    const { onRoll } = renderDialog()
    fireEvent.click(screen.getByRole('button', { name: /Athletics/ }))
    fireEvent.click(screen.getByRole('button', { name: /Athletics/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Advantage' }))
    fireEvent.click(screen.getByRole('button', { name: 'Advantage' }))
    fireEvent.click(screen.getByRole('button', { name: /^Roll$/ }))
    expect(onRoll).toHaveBeenCalledWith({ targetId: 'strength', skillId: null, modifier: 'none' })
  })

  it.each([
    ['Enter', 'keyDown'],
    ['Space', 'keyUp'],
  ] as const)('toggles a skill with %s', (key, event) => {
    renderDialog()
    const chip = screen.getByRole('button', { name: 'Athletics +10' })
    chip.focus()
    const press = () => fireEvent[event](chip, { key: key === 'Space' ? ' ' : key })
    press()
    expect(chip.getAttribute('aria-pressed')).toBe('true')
    press()
    expect(chip.getAttribute('aria-pressed')).toBe('false')
  })

  it('hides skills when none are configured, and Back closes without rolling', () => {
    const { onRoll, onClose } = renderDialog({ skills: undefined })
    expect(screen.queryByText(/Skill/)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(onClose).toHaveBeenCalled()
    expect(onRoll).not.toHaveBeenCalled()
  })

  // Each render builds new `targets` and `skills` arrays, as RollView does.
  const dialogElement = (open: boolean) => (
    <RollDialog
      open={open}
      title="Stat Check"
      targets={TARGETS.map((target) => ({ ...target }))}
      defaultTargetId="strength"
      skills={[{ id: '0', label: 'Athletics', bonus: 10 }]}
      onRoll={() => {}}
      onClose={() => {}}
    />
  )

  function selectNonDefaults() {
    fireEvent.click(screen.getByRole('radio', { name: 'Will 30' }))
    fireEvent.click(screen.getByRole('button', { name: /Athletics/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Disadvantage' }))
    expect(selections()).toEqual(['Will 30', 'Athletics +10', 'Disadvantage'])
  }

  it('resets every selection when reopened, even before the close transition ends', () => {
    const { rerender } = render(dialogElement(true))
    selectNonDefaults()
    rerender(dialogElement(false))
    rerender(dialogElement(true))
    expect(selections()).toEqual(['Strength 40'])
  })

  it('keeps in-progress selections when re-rendered with new targets and skills arrays', () => {
    const { rerender } = render(dialogElement(true))
    selectNonDefaults()
    rerender(dialogElement(true))
    expect(selections()).toEqual(['Will 30', 'Athletics +10', 'Disadvantage'])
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
    renderRollView(<RollView rng={indicesRng([44])} />)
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
    renderRollView(<RollView rng={indicesRng([47])} />)
    fireEvent.click(screen.getByRole('button', { name: 'Stat' }))
    fireEvent.click(screen.getByRole('button', { name: /^Roll$/ }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    const results = within(screen.getByRole('region', { name: 'Results' }))
    expect(results.getByText('Failure')).toBeTruthy()
    expect(results.getByText(/Lose 1 Hope, or 7 Bit of Hope/)).toBeTruthy()
  })

  it('disables Stat when there is no character', () => {
    localStorage.clear()
    renderRollView(<RollView />)
    expect(screen.getByRole('button', { name: 'Stat' }).hasAttribute('disabled')).toBe(true)
  })
})

describe('RollView Save roll', () => {
  // Worker saves are all 30, so give each target a distinct value.
  const character = {
    ...applyClass(createCharacter({ id: 'c1', name: 'Wren' }, constantRng(0.45)), 'worker'),
    saves: { body: 30, mind: 35, spirit: 45 },
    hope: { current: 60, max: 100 },
    skills: [{ skillId: 'Athletics' as const, source: 'purchase' as const }],
  }

  beforeEach(() => {
    localStorage.setItem(CHARACTERS_KEY, JSON.stringify([createSavedCharacter(character, 'c1', new Date())]))
  })
  afterEach(() => localStorage.clear())

  function openSaveDialog(rolls: number[]) {
    renderRollView(<RollView rng={indicesRng(rolls)} />)
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
  }

  async function rollAndGetResults() {
    fireEvent.click(screen.getByRole('button', { name: /^Roll$/ }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    return within(screen.getByRole('region', { name: 'Results' }))
  }

  it('offers the saves and current Hope, with only Body selected by default', () => {
    openSaveDialog([])
    const radios = screen.getAllByRole('radio')
    expect(radios.map((r) => r.getAttribute('aria-label'))).toEqual(['Body 30', 'Mind 35', 'Spirit 45', 'Hope 60'])
    expect(radios.map((r) => r.getAttribute('aria-checked'))).toEqual(['true', 'false', 'false', 'false'])
  })

  it('rolls against Body by default', async () => {
    openSaveDialog([29])
    const results = await rollAndGetResults()
    expect(results.getByText('29')).toBeTruthy()
    expect(results.getByText('Success')).toBeTruthy()
    expect(results.getByText('Body Save · target 30')).toBeTruthy()
    expect(results.queryByText(/Lose/)).toBeNull()
  })

  it.each([
    ['Mind', 35],
    ['Spirit', 45],
    ['Hope', 60],
  ])('rolls against %s when selected', async (label, target) => {
    openSaveDialog([target - 1])
    const radio = screen.getByRole('radio', { name: `${label} ${target}` })
    fireEvent.click(radio)
    expect(screen.getAllByRole('radio', { checked: true })).toEqual([radio])
    const results = await rollAndGetResults()
    expect(results.getByText(`${label} Save · target ${target}`)).toBeTruthy()
    expect(results.getByText(/Success$/)).toBeTruthy()
  })

  it.each([
    ['Body', 40],
    ['Hope', 70],
  ])('adds the skill bonus to a %s save', async (label, target) => {
    openSaveDialog([target - 1])
    fireEvent.click(screen.getByRole('radio', { name: new RegExp(label) }))
    fireEvent.click(screen.getByRole('button', { name: /Athletics/ }))
    const results = await rollAndGetResults()
    expect(results.getByText(`${label} Save +10 Athletics · target ${target}`)).toBeTruthy()
    expect(results.getByText('Success')).toBeTruthy()
  })

  it.each([
    ['Advantage', '12', 'Success'],
    ['Disadvantage', '58', 'Failure'],
  ])('uses the right die with %s', async (modifier, kept, outcome) => {
    openSaveDialog([58, 12])
    fireEvent.click(screen.getByRole('button', { name: modifier }))
    const results = await rollAndGetResults()
    expect(results.getByText(kept)).toBeTruthy()
    expect(results.getByText(outcome)).toBeTruthy()
    expect(results.getByText(`${modifier}: rolled 58 and 12`)).toBeTruthy()
  })

  it('shows the Hope gain and Despair result on a failed Hope save, without changing the saved character', async () => {
    const before = localStorage.getItem(CHARACTERS_KEY)
    openSaveDialog([72])
    fireEvent.click(screen.getByRole('radio', { name: /Hope/ }))
    const results = await rollAndGetResults()
    expect(results.getByText('Failure')).toBeTruthy()
    expect(results.getByText('Gain 72 Hope up to your Maximum Hope.')).toBeTruthy()
    expect(results.getByText('False Literacy')).toBeTruthy()
    expect(results.queryByText(/Lose/)).toBeNull()
    expect(localStorage.getItem(CHARACTERS_KEY)).toBe(before)
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByRole('radio', { name: 'Hope 60' })).toBeTruthy()
  })

  it.each(['Body', 'Mind', 'Spirit'])('shows Hope loss and no Despair on a failed %s save', async (label) => {
    openSaveDialog([72])
    fireEvent.click(screen.getByRole('radio', { name: new RegExp(label) }))
    const results = await rollAndGetResults()
    expect(results.getByText('Failure')).toBeTruthy()
    expect(results.getByText('Lose 1 Hope, or 2 Bit of Hope.')).toBeTruthy()
    expect(results.queryByText(lookupDespairResult(72).name, { exact: false })).toBeNull()
    expect(results.queryByText(/Gain/)).toBeNull()
  })

  it('shows no Hope change or Despair on a successful Hope save', async () => {
    openSaveDialog([42])
    fireEvent.click(screen.getByRole('radio', { name: /Hope/ }))
    const results = await rollAndGetResults()
    expect(results.getByText('Success')).toBeTruthy()
    expect(results.queryByText(lookupDespairResult(42).name, { exact: false })).toBeNull()
    expect(results.queryByText(/Gain|Lose/)).toBeNull()
  })

  it.each([
    ['Mind 35', 'Advantage', 'Back'],
    ['Hope 60', 'Disadvantage', 'Roll'],
  ])('resets %s, skill and %s when reopened after %s', async (target, modifier, closeWith) => {
    openSaveDialog([58, 12])
    fireEvent.click(screen.getByRole('radio', { name: target }))
    fireEvent.click(screen.getByRole('button', { name: /Athletics/ }))
    fireEvent.click(screen.getByRole('button', { name: modifier }))
    expect(selections()).toEqual([target, 'Athletics +10', modifier])
    fireEvent.click(screen.getByRole('button', { name: closeWith }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(selections()).toEqual(['Body 30'])
  })

  it('keeps in-progress selections when the view re-renders, and rolls with them', async () => {
    const { rerender } = renderRollView(<RollView rng={indicesRng([])} />)
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    fireEvent.click(screen.getByRole('radio', { name: 'Hope 60' }))
    fireEvent.click(screen.getByRole('button', { name: /Athletics/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Advantage' }))

    rerender(<RollView rng={indicesRng([58, 12])} />)
    expect(selections()).toEqual(['Hope 60', 'Athletics +10', 'Advantage'])
    const results = await rollAndGetResults()
    expect(results.getByText('Hope Save +10 Athletics · target 70')).toBeTruthy()
    expect(results.getByText('Advantage: rolled 58 and 12')).toBeTruthy()
  })

  it('Back closes the dialog without rolling', async () => {
    openSaveDialog([])
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(screen.getByText('No rolls yet')).toBeTruthy()
  })

  it('disables Save when there is no character', () => {
    localStorage.clear()
    renderRollView(<RollView />)
    expect(screen.getByRole('button', { name: 'Save' }).hasAttribute('disabled')).toBe(true)
  })
})

describe('RollView Death roll', () => {
  const character = {
    ...applyClass(createCharacter({ id: 'c1', name: 'Wren' }, constantRng(0.45)), 'worker'),
    saves: { body: 30, mind: 35, spirit: 45 },
    health: { current: 0, max: 25 },
    skills: [{ skillId: 'Athletics' as const, source: 'purchase' as const }],
  }
  let before: string

  beforeEach(() => {
    before = JSON.stringify([createSavedCharacter(character, 'c1', new Date())])
    localStorage.setItem(CHARACTERS_KEY, before)
  })
  afterEach(() => localStorage.clear())

  function openDeathDialog(rolls: number[]) {
    renderRollView(<RollView rng={indicesRng(rolls)} />)
    fireEvent.click(screen.getByRole('button', { name: 'Death' }))
  }

  async function rollAndGetResults() {
    fireEvent.click(screen.getByRole('button', { name: /^Roll$/ }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    return within(screen.getByRole('region', { name: 'Results' }))
  }

  it('shows Body as a read-only badge with optional skill and modifier controls', () => {
    openDeathDialog([])
    const dialog = within(screen.getByRole('dialog', { name: 'Death Save' }))
    expect(dialog.getByLabelText('Body: 30')).toBeTruthy()
    expect(dialog.queryAllByRole('radio')).toEqual([])
    expect(dialog.getAllByRole('button').map((el) => el.textContent)).toEqual([
      'Athletics +10',
      'Advantage',
      'Disadvantage',
      'Back',
      'Roll',
    ])
    expect(selections()).toEqual([])
  })

  it('shows the Health gain and Death Table entry on success, without changing the saved character', async () => {
    openDeathDialog([12])
    const results = await rollAndGetResults()
    expect(results.getByText('12')).toBeTruthy()
    expect(results.getByText('Success')).toBeTruthy()
    expect(results.getByText('Death Save · target 30')).toBeTruthy()
    expect(results.getByText(/Gain Health up to 12 /)).toBeTruthy()
    expect(results.getByText('An Organ')).toBeTruthy()
    expect(results.getByText(/Death holds a small organ/)).toBeTruthy()
    expect(results.queryByText('Dead')).toBeNull()
    expect(results.queryByText(/Lose 1 Hope/)).toBeNull()
    expect(localStorage.getItem(CHARACTERS_KEY)).toBe(before)
  })

  it('caps the Health gain at maximum Health', async () => {
    openDeathDialog([28])
    const results = await rollAndGetResults()
    expect(results.getByText(/Gain Health up to 25 /)).toBeTruthy()
    expect(results.getByText('Nose')).toBeTruthy()
  })

  it('shows Dead and Hope loss on failure, without changing the saved character', async () => {
    openDeathDialog([77])
    const results = await rollAndGetResults()
    expect(results.getByText('Critical Failure')).toBeTruthy()
    expect(results.getByText('Dead')).toBeTruthy()
    expect(results.getByText(/Lose 1 Hope, or 7 Bit of Hope/)).toBeTruthy()
    expect(results.queryByText(/Gain Health/)).toBeNull()
    expect(results.queryByText('Death’s Price')).toBeNull()
    expect(localStorage.getItem(CHARACTERS_KEY)).toBe(before)
  })

  it('applies the selected skill and modifier', async () => {
    openDeathDialog([58, 35])
    fireEvent.click(screen.getByRole('button', { name: /Athletics/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Advantage' }))
    const results = await rollAndGetResults()
    expect(results.getByText('Death Save +10 Athletics · target 40')).toBeTruthy()
    expect(results.getByText('Advantage: rolled 58 and 35')).toBeTruthy()
    expect(results.getByText('Left Foot')).toBeTruthy()
  })

  it('does not show death results for an ordinary failed Body Save', async () => {
    renderRollView(<RollView rng={indicesRng([47])} />)
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    const results = await rollAndGetResults()
    expect(results.getByText('Failure')).toBeTruthy()
    expect(results.queryByText('Dead')).toBeNull()
  })

  it('disables Death when there is no character', () => {
    localStorage.clear()
    renderRollView(<RollView />)
    expect(screen.getByRole('button', { name: 'Death' }).hasAttribute('disabled')).toBe(true)
  })
})

describe('RollView skill chips', () => {
  beforeEach(() => {
    const character = {
      ...applyClass(createCharacter({ id: 'c1', name: 'Wren' }, constantRng(0.45)), 'worker'),
      skills: [
        { skillId: 'Athletics' as const, source: 'purchase' as const },
        { skillId: 'Sneaking' as const, source: 'purchase' as const },
        { skillId: 'Cooking' as const, source: 'purchase' as const },
        { skillId: 'Weapon Specialty' as const, customLabel: 'Handaxe', source: 'purchase' as const },
      ],
    }
    localStorage.setItem(CHARACTERS_KEY, JSON.stringify([createSavedCharacter(character, 'c1', new Date())]))
  })
  afterEach(() => localStorage.clear())

  it.each(['Stat', 'Save', 'Death'])('selects skills in the %s dialog without opening their details', (control) => {
    renderRollView(<RollView />)
    fireEvent.click(screen.getByRole('button', { name: control }))
    const list = within(screen.getByRole('list', { name: 'Skill (optional)' }))
    expect(list.getAllByRole('button').map((el) => el.textContent)).toEqual([
      'Athletics +10',
      'Sneaking +15',
      'Cooking +20',
      'Handaxe Specialty +15',
    ])
    fireEvent.click(list.getByRole('button', { name: 'Athletics +10' }))
    fireEvent.click(list.getByRole('button', { name: 'Cooking +20' }))
    expect(list.getAllByRole('button', { pressed: true }).map((el) => el.textContent)).toEqual(['Cooking +20'])
    expect(screen.getAllByRole('dialog')).toHaveLength(1)
    expect(screen.queryByText('Master Skill')).toBeNull()
  })
})

describe('RollView active character name', () => {
  afterEach(() => localStorage.clear())

  it("links the active character's name to their detail view", () => {
    const saved = [
      { id: 'c1', name: 'Wren', modified: new Date('2026-01-01') },
      { id: 'c2', name: 'Moss', modified: new Date('2026-01-02') },
    ].map(({ id, name, modified }) =>
      createSavedCharacter(applyClass(createCharacter({ id, name }, constantRng(0.45)), 'worker'), id, modified),
    )
    localStorage.setItem(CHARACTERS_KEY, JSON.stringify(saved))
    // Not the most recently modified, so the fallback character would fail this.
    localStorage.setItem(ACTIVE_CHARACTER_ID_KEY, 'c1')

    render(
      <MemoryRouter initialEntries={['/dice']}>
        <Routes>
          <Route path="/dice" element={<RollView />} />
          <Route path="/characters/c1" element={<p>Wren's detail view</p>} />
        </Routes>
      </MemoryRouter>,
    )
    expect(screen.queryByText(/Moss/)).toBeNull()
    fireEvent.click(screen.getByRole('link', { name: 'Character: Wren' }))
    expect(screen.getByText("Wren's detail view")).toBeTruthy()
  })
})
