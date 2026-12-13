// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { applyClass, createCharacter } from '../../domain/creation'
import { selectRucksack } from '../../domain/equipment'
import { constantRng, facesRng } from '../../domain/testing/rng'
import type { Character, ClassId, Rng, RucksackId } from '../../domain/types'
import { AttributeSummary } from '../AttributeSummary'

afterEach(cleanup)

function withRucksack(classId: ClassId, rucksackId: RucksackId, rng: Rng): Character {
  const character = applyClass(createCharacter({ id: 'c1' }, constantRng(0.45)), classId)
  return selectRucksack(character, rucksackId, rng)
}

/** The value (definition) shown for a summary label (term). */
function summaryValue(label: string) {
  const index = screen.getAllByRole('term').findIndex((term) => term.textContent === label)
  return screen.getAllByRole('definition')[index]?.textContent
}

describe('AttributeSummary equipment', () => {
  it('shows the rucksack, rolled quantities and rations', () => {
    // Exploration rolls torches (1d10) then rations (1d10).
    render(<AttributeSummary character={withRucksack('worker', 'Exploration', facesRng([3, 8]))} onBack={() => {}} />)

    expect(summaryValue('Rucksack')).toBe('Exploration')
    expect(summaryValue('Rations')).toBe('8')
    expect(summaryValue('Equipment')).toBe('Handaxe, Rope, Torch (3), Tinderbox')
    expect(summaryValue('Defense')).toBe('0')
  })

  it('shows custom names instead of catalog names', () => {
    render(<AttributeSummary character={withRucksack('worker', 'Exertion', constantRng(0.45))} onBack={() => {}} />)

    const equipment = summaryValue('Equipment')
    expect(equipment).toContain('Great Hammer')
    expect(equipment).toContain('Rowboat')
    expect(equipment).not.toContain('Great Weapon')
    expect(summaryValue('Rations')).toBe('1')
  })

  it('shows armor Defense, stacked ammunition and fixed quantities', () => {
    // Extermination rolls arrows (2d10): 4 + 6.
    render(<AttributeSummary character={withRucksack('hunter', 'Extermination', facesRng([4, 6]))} onBack={() => {}} />)

    expect(summaryValue('Equipment')).toBe('Bow, Quiver, Arrows (10), Leather, Short Sword, Torch (3)')
    expect(summaryValue('Defense')).toBe('1')
    expect(summaryValue('Rations')).toBe('2')
  })

  it('counts the Staff toward Defense', () => {
    render(<AttributeSummary character={withRucksack('stranger', 'Excommunication', constantRng(0.45))} onBack={() => {}} />)

    expect(summaryValue('Equipment')).toMatch(/^Staff, /)
    expect(summaryValue('Defense')).toBe('1')
  })

  it('shows "None" and 0 Defense before a rucksack is chosen', () => {
    const character = applyClass(createCharacter({ id: 'c1' }, constantRng(0.45)), 'worker')
    render(<AttributeSummary character={character} onBack={() => {}} />)

    expect(summaryValue('Equipment')).toBe('None')
    expect(summaryValue('Defense')).toBe('0')
    expect(summaryValue('Rucksack')).toBe('—')
    expect(summaryValue('Rations')).toBe('0')
  })
})
