// @vitest-environment jsdom
import { useState } from 'react'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { applyClass, applyCoinStory, applyLegacyArtifact, createCharacter } from '../../domain/creation'
import { getCoinStory, getLegacyArtifact } from '../../domain/data/flavor'
import { selectRucksack } from '../../domain/equipment'
import { setName, setPronouns } from '../../domain/personalDetails'
import { constantRng, facesRng } from '../../domain/testing/rng'
import type { Character } from '../../domain/types'
import { SummaryStep } from '../SummaryStep'

afterEach(cleanup)

/** A Worker: base stats 30 and saves 25, plus Strength +10 and every save +5. */
const worker = () => applyClass(createCharacter({ id: 'c1', name: 'Wren' }, constantRng(0.45)), 'worker')

/** Holds the character like `App` does. */
function Harness({ initial, onCreate = () => {} }: { initial: Character; onCreate?: () => void }) {
  const [character, setCharacter] = useState(initial)
  return (
    <SummaryStep
      character={character}
      onChangeName={(name) => setCharacter((c) => setName(c, name))}
      onChangePronouns={(pronouns) => setCharacter((c) => setPronouns(c, pronouns))}
      onCreate={onCreate}
      onBack={() => {}}
    />
  )
}

const field = (name: string) =>
  screen.getByRole('textbox', { name }) as HTMLInputElement
const type = (name: string, value: string) => fireEvent.change(field(name), { target: { value } })
const section = (name: string) => screen.getByRole('region', { name })
const create = () => screen.getByRole('button', { name: 'Create' }) as HTMLButtonElement

/** The value (definition) shown for an equipment label (term). */
function equipmentValue(label: string) {
  const index = screen.getAllByRole('term').findIndex((term) => term.textContent === label)
  return screen.getAllByRole('definition')[index]?.textContent
}

describe('SummaryStep name and Create', () => {
  it('enables Create only while the name and pronouns are non-blank', () => {
    const onCreate = vi.fn()
    render(<Harness initial={{ ...worker(), name: '', pronouns: 'xe / xem' }} onCreate={onCreate} />)
    expect(create().disabled).toBe(true)

    type('Character Name', '   ')
    expect(create().disabled).toBe(true)

    type('Character Name', 'Wren')
    expect(create().disabled).toBe(false)

    type('Pronouns', '  ')
    expect(create().disabled).toBe(true)

    type('Pronouns', 'SHE / HER')
    expect(create().disabled).toBe(false)
    fireEvent.click(create())
    expect(onCreate).toHaveBeenCalledOnce()
  })

  it('edits pronouns as free text with no randomizer', () => {
    render(<Harness initial={worker()} />)
    type('Pronouns', 'xe / xem')
    expect(field('Pronouns').value).toBe('xe / xem')
    expect(screen.queryByRole('button', { name: /random/i })).toBeNull()
  })
})

describe('SummaryStep inline editing', () => {
  const FIELDS = [
    ['Character Name', 'Wren'],
    ['Pronouns', 'SHE / HER'],
  ] as const
  const open = () => render(<Harness initial={{ ...worker(), pronouns: 'SHE / HER' }} />)

  it.each(FIELDS)('trims the %s when editing ends', (label) => {
    open()
    type(label, '  New Value ')
    fireEvent.blur(field(label))
    expect(field(label).value).toBe('New Value')
  })

  it.each(FIELDS)('restores the %s when it is left blank, enabling Create again', (label, original) => {
    open()
    type(label, 'New')
    type(label, '  ')
    expect(create().disabled).toBe(true)
    fireEvent.blur(field(label))
    expect(field(label).value).toBe(original)
    expect(create().disabled).toBe(false)
  })

  it.each(FIELDS)('restores the %s on Escape', (label, original) => {
    open()
    type(label, 'New')
    fireEvent.keyDown(field(label), { key: 'Escape' })
    fireEvent.blur(field(label))
    expect(field(label).value).toBe(original)
  })
})

describe('SummaryStep read-only sections', () => {
  it('only offers inputs for the name and pronouns', () => {
    render(<Harness initial={worker()} />)
    expect(screen.getAllByRole('textbox')).toEqual([field('Character Name'), field('Pronouns')])
    expect(screen.queryByRole('spinbutton')).toBeNull()
  })

  it('shows final stats and saves as plain badges', () => {
    render(<Harness initial={worker()} />)
    const stats = within(section('Stats'))
    expect(stats.getByLabelText('Strength: 40').textContent).toBe('40')
    expect(stats.getByLabelText('Intellect: 30').textContent).toBe('30')
    expect(stats.getByLabelText('Will: 30').textContent).toBe('30')

    const saves = within(section('Saves'))
    for (const label of ['Body', 'Mind', 'Spirit']) {
      expect(saves.getByLabelText(`${label}: 30`).textContent).toBe('30')
    }
  })

  it('shows current and maximum health and hope', () => {
    const initial = { ...worker(), health: { current: 25, max: 40 }, hope: { current: 80, max: 90 } }
    render(<Harness initial={initial} />)
    const valuesIn = (name: string) =>
      within(within(section('Vitals')).getByRole('group', { name }))
        .getAllByText(/^\d+$/)
        .map((value) => value.textContent)
    expect(valuesIn('Health: 25 of 40')).toEqual(['25', '40'])
    expect(valuesIn('Hope: 80 of 90')).toEqual(['80', '90'])
  })

  it('lists skills, including a Coin Story skill, separated by commas', () => {
    const story = getCoinStory(2)
    if (story.effect.kind !== 'grantSkill') throw new Error('expected a skill-granting Coin Story')
    render(<Harness initial={applyCoinStory(worker(), 2)} />)

    expect(within(section('Skills')).getByText(`Tinkering, ${story.effect.skillId}`)).toBeTruthy()
    expect(within(section('Skills')).queryByRole('button')).toBeNull()
  })

  it('shows no skill modifiers and opens no dialog when skills are pressed', () => {
    render(<Harness initial={applyCoinStory(worker(), 2)} />)
    const skills = within(section('Skills')).getByText(/^Tinkering, /)
    expect(section('Skills').textContent).not.toMatch(/[+\d]/)

    fireEvent.click(skills)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('shows the class and its traits', () => {
    render(<Harness initial={worker()} />)
    expect(within(section('Class')).getByText(/Worker/)).toBeTruthy()
    expect(within(section('Class')).getByText('Tenacity')).toBeTruthy()
  })

  it('shows the rucksack, rolled quantities, rations and coin', () => {
    // Exploration rolls torches (1d10) then rations (1d10).
    const character = selectRucksack(applyCoinStory(worker(), 69), 'Exploration', facesRng([3, 8]))
    render(<Harness initial={character} />)

    expect(equipmentValue('Rucksack')).toBe('Exploration')
    expect(equipmentValue('Rations')).toBe('8')
    expect(equipmentValue('Equipment')).toBe('Handaxe, Rope, Torch (3), Tinderbox')
    expect(equipmentValue('Coin')).toBe('99')
  })

  it('shows custom item names instead of catalog names', () => {
    render(<Harness initial={selectRucksack(worker(), 'Exertion', constantRng(0.45))} />)
    expect(equipmentValue('Equipment')).toContain('Great Hammer')
    expect(equipmentValue('Equipment')).not.toContain('Great Weapon')
  })

  it('shows placeholders before equipment is chosen', () => {
    render(<Harness initial={worker()} />)
    expect(equipmentValue('Rucksack')).toBe('—')
    expect(equipmentValue('Equipment')).toBe('None')
  })

  it('omits the Coin Story narrative, Skill Points, Defense and Legacy Artifact', () => {
    render(<Harness initial={applyLegacyArtifact(applyCoinStory(worker(), 69), 5)} />)
    const text = document.body.textContent ?? ''

    expect(text).not.toContain(getCoinStory(69).title)
    expect(text).not.toContain(getLegacyArtifact(5).title)
    expect(text).not.toMatch(/coin story|skill points|defense|legacy artifact/i)
  })
})
