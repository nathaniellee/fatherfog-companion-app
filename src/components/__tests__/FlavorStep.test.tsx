// @vitest-environment jsdom
import { useEffect, useState } from 'react'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import {
  applyClass,
  createCharacter,
  rollBrooch,
  rollCloakColor,
  rollCoinStory,
  rollTrinket,
  selectCloakColor,
} from '../../domain/creation'
import { constantRng, indicesRng } from '../../domain/testing/rng'
import type { Character, ClassId, Rng } from '../../domain/types'
import { FlavorStep } from '../FlavorStep'

afterEach(cleanup)

const probe: { current: Character | null } = { current: null }
const latest = () => probe.current as Character

/** Holds the character like `App` does; every roll uses `rng`. */
function Harness({ classId, rng }: { classId: ClassId; rng: Rng }) {
  const [character, setCharacter] = useState(() =>
    applyClass(createCharacter({ id: 'c1' }, constantRng(0.45)), classId),
  )
  useEffect(() => {
    probe.current = character
  }, [character])
  const roll = (fn: (c: Character, rng: Rng) => Character) => setCharacter((c) => fn(c, rng))
  return (
    <FlavorStep
      character={character}
      onSelectCloak={(color) => setCharacter((c) => selectCloakColor(c, color))}
      onRollCloak={() => roll(rollCloakColor)}
      onRollBrooch={() => roll(rollBrooch)}
      onRollTrinket={() => roll(rollTrinket)}
      onRollCoinStory={() => roll(rollCoinStory)}
      onConfirm={() => {}}
      onBack={() => {}}
    />
  )
}

const button = (name: string | RegExp) => screen.getByRole('button', { name }) as HTMLButtonElement
const section = (name: string) => within(screen.getByRole('region', { name }))
const ROLLED_SECTIONS = ['Brooch', 'Trinket', 'Coin Story'] as const
const rollIn = (name: string) => fireEvent.click(section(name).getByRole('button', { name: 'Roll' }))
const rollAll = () => ROLLED_SECTIONS.forEach(rollIn)
const cloakBox = () => section('Cloak').getByRole('button', { name: /Choose cloak color/ })

describe('FlavorStep', () => {
  it('shows each field as "--" with a Roll button until set', () => {
    render(<Harness classId="worker" rng={indicesRng([12])} />)
    for (const name of ['Cloak', ...ROLLED_SECTIONS]) {
      expect(section(name).getByText('--')).toBeTruthy()
      expect(section(name).getByRole('button', { name: 'Roll' })).toBeTruthy()
    }
    expect(screen.queryAllByRole('radio')).toHaveLength(0)
  })

  it('rolls a cloak color and shows it without a roll number; Roll stays available', () => {
    render(<Harness classId="worker" rng={indicesRng([6], 10)} />)
    rollIn('Cloak')
    expect(latest().cloakColor).toBe('Purple')
    expect(cloakBox().textContent).toBe('Purple')
    expect(section('Cloak').getByRole('button', { name: 'Roll' })).toBeTruthy()
  })

  it('opens a dialog from the cloak value to pick a color by hand', () => {
    render(<Harness classId="worker" rng={indicesRng([0])} />)
    const box = cloakBox()
    fireEvent.click(box)

    const dialog = within(screen.getByRole('dialog', { name: 'Cloak' }))
    const radios = dialog.getAllByRole('radio') as HTMLInputElement[]
    expect(radios).toHaveLength(10)
    expect(radios.every((r) => !r.checked)).toBe(true)
    expect(dialog.queryByText(/^\d/)).toBeNull()

    fireEvent.click(dialog.getByRole('radio', { name: 'Grey' }))
    expect(latest().cloakColor).toBe('Grey')
    expect(box.textContent).toBe('Grey')
  })

  it('reflects a rolled cloak color when the dialog is reopened, and can be closed unchanged', () => {
    render(<Harness classId="worker" rng={indicesRng([1], 10)} />)
    rollIn('Cloak')
    fireEvent.click(cloakBox())

    const dialog = within(screen.getByRole('dialog', { name: 'Cloak' }))
    expect((dialog.getByRole('radio', { name: 'Red' }) as HTMLInputElement).checked).toBe(true)
    fireEvent.click(dialog.getByRole('button', { name: 'Close' }))
    expect(latest().cloakColor).toBe('Red')
  })

  it('keeps brooch, trinket and Coin Story roll-only (their values are not buttons)', () => {
    render(<Harness classId="worker" rng={indicesRng([12])} />)
    rollAll()
    for (const name of ROLLED_SECTIONS) expect(section(name).queryAllByRole('button')).toHaveLength(0)
  })

  it('enables Confirm once cloak, brooch, trinket and Coin Story are rolled', () => {
    render(<Harness classId="worker" rng={indicesRng([0])} />)
    expect(button('Confirm').disabled).toBe(true)

    rollIn('Cloak')
    rollAll()

    expect(latest()).toMatchObject({ cloakColor: 'Black', broochIndex: 0, trinketIndex: 0, coinStoryIndex: 0 })
    expect(button('Confirm').disabled).toBe(false)
  })

  it('explains the +5 Skill Point credit when the Coin Story duplicates a class skill', () => {
    render(<Harness classId="worker" rng={indicesRng([10])} />)
    rollAll()
    expect(latest().skillPoints).toBe(15)
    expect(screen.getByText(/already grants Tinkering: \+5 Skill Points/)).toBeTruthy()
  })

  it('shows no dice notation, roll numbers or Legacy Artifact UI', () => {
    render(<Harness classId="worker" rng={indicesRng([32])} />)
    rollAll()
    expect(screen.queryByText(/d100|d10\b/i)).toBeNull()
    expect(screen.queryByText(/^\d+\. /)).toBeNull()
    expect(screen.queryByText(/Legacy Artifact/)).toBeNull()
    expect(latest().legacyArtifact).toBeNull()
  })

  it('each table roll is final: its Roll button disappears and the result sticks', () => {
    render(<Harness classId="worker" rng={indicesRng([5, 40])} />)
    rollAll()

    for (const name of ROLLED_SECTIONS) expect(section(name).queryByRole('button', { name: 'Roll' })).toBeNull()
    expect(screen.queryByRole('button', { name: /Remove/ })).toBeNull()
    expect(latest()).toMatchObject({ broochIndex: 5, trinketIndex: 40, coinStoryIndex: 5 })
  })
})
