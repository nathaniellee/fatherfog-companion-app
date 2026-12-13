// @vitest-environment jsdom
import { useEffect, useState } from 'react'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { applyClass, createCharacter } from '../../domain/creation'
import { selectRucksack } from '../../domain/equipment'
import { constantRng, facesRng } from '../../domain/testing/rng'
import type { Character, ClassId, Rng } from '../../domain/types'
import { EquipmentStep } from '../EquipmentStep'

afterEach(cleanup)

/** The harness's latest character, for asserting on domain state. */
const probe: { current: Character | null } = { current: null }
const latest = () => probe.current as Character

/** Holds the character like `App` does, and offers a class switch for reset tests. */
function Harness({ classId, rng }: { classId: ClassId; rng: Rng }) {
  const [character, setCharacter] = useState(() =>
    applyClass(createCharacter({ id: 'c1' }, constantRng(0.45)), classId),
  )
  useEffect(() => {
    probe.current = character
  }, [character])
  return (
    <>
      <EquipmentStep
        character={character}
        onSelectRucksack={(id) => setCharacter((prev) => selectRucksack(prev, id, rng))}
        onConfirm={() => {}}
        onBack={() => {}}
      />
      {(['worker', 'hunter'] as const).map((id) => (
        <button key={id} type="button" onClick={() => setCharacter((prev) => applyClass(prev, id))}>
          Become {id}
        </button>
      ))}
    </>
  )
}

const radio = (name: string) => screen.getByRole('radio', { name })
const confirmButton = () => screen.getByRole('button', { name: 'Confirm' }) as HTMLButtonElement

describe('EquipmentStep', () => {
  it('renders only the three rucksacks eligible for the class, with comma-delimited manifests', () => {
    render(<Harness classId="worker" rng={constantRng(0.45)} />)

    expect(screen.getAllByRole('radio').map((r) => r.textContent)).toEqual([
      expect.stringContaining('Excavation'),
      expect.stringContaining('Exertion'),
      expect.stringContaining('Exploration'),
    ])
    expect(radio('Excavation')).toHaveProperty(
      'textContent',
      'ExcavationToolbelt, Prybar, Hammer, Chisel, Nails (3d10), 1 Torch, 1 Ration',
    )
    expect(screen.getByText('Handaxe, Rope (50 feet), Torches (1d10), Tinderbox, Rations (1d10)')).toBeTruthy()
    expect(screen.queryByRole('radio', { name: 'Extermination' })).toBeNull()
  })

  it('selecting a rucksack checks it and grants its gear and rations', () => {
    // Exploration rolls torches (1d10) then rations (1d10).
    render(<Harness classId="worker" rng={facesRng([3, 8])} />)
    expect(screen.getAllByRole('radio').every((r) => r.getAttribute('aria-checked') === 'false')).toBe(true)
    expect(confirmButton().disabled).toBe(true)

    fireEvent.click(radio('Exploration'))

    expect(radio('Exploration').getAttribute('aria-checked')).toBe('true')
    expect(radio('Excavation').getAttribute('aria-checked')).toBe('false')
    expect(confirmButton().disabled).toBe(false)
    expect(latest().rucksackId).toBe('Exploration')
    expect(latest().rations).toBe(8)
    expect(latest().inventory.map((i) => [i.name, i.quantity])).toEqual([
      ['Handaxe', 1],
      ['Rope', 1],
      ['Torch', 3],
      ['Tinderbox', 1],
    ])

    const gear = within(screen.getByLabelText('Rolled gear'))
    expect(gear.getByText('Torch ×3')).toBeTruthy()
    expect(gear.getByText('Rations: 8')).toBeTruthy()
  })

  it('switching rucksacks replaces the previous gear and rations', () => {
    render(<Harness classId="worker" rng={facesRng([3, 8])} />)
    fireEvent.click(radio('Exploration'))
    fireEvent.click(radio('Exertion'))

    expect(radio('Exertion').getAttribute('aria-checked')).toBe('true')
    expect(radio('Exploration').getAttribute('aria-checked')).toBe('false')
    expect(latest().rucksackId).toBe('Exertion')
    expect(latest().rations).toBe(1)
    expect(latest().inventory.map((i) => i.customName ?? i.name)).toEqual([
      'Rowboat',
      'Great Hammer',
      'Jar of Fireflies',
    ])
    expect(screen.queryByText('Torch ×3')).toBeNull()
    expect(screen.getByText('Rations: 1')).toBeTruthy()
  })

  it('changing class resets the rucksack, even the shared Exploration', () => {
    render(<Harness classId="worker" rng={facesRng([3, 8])} />)
    fireEvent.click(radio('Exploration'))

    fireEvent.click(screen.getByRole('button', { name: 'Become hunter' }))

    expect(screen.getAllByRole('radio').map((r) => r.textContent)).toEqual([
      expect.stringContaining('Extermination'),
      expect.stringContaining('Exhibition'),
      expect.stringContaining('Exploration'),
    ])
    expect(radio('Exploration').getAttribute('aria-checked')).toBe('false')
    expect(latest()).toMatchObject({ rucksackId: null, inventory: [], rations: 0, rucksackRations: 0 })
    expect(screen.queryByLabelText('Rolled gear')).toBeNull()
    expect(confirmButton().disabled).toBe(true)
  })
})
