// @vitest-environment jsdom
import { useEffect, useState } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { applyClass, createCharacter } from '../../domain/creation'
import {
  PRONOUN_PRESETS,
  finalizePersonalDetails,
  rollPronouns,
  setName,
  setPronouns,
} from '../../domain/personalDetails'
import { constantRng, seededRng } from '../../domain/testing/rng'
import type { Character, Rng } from '../../domain/types'
import { AttributeSummary } from '../AttributeSummary'
import { PersonalDetailsStep } from '../PersonalDetailsStep'

afterEach(cleanup)

const probe: { current: Character | null } = { current: null }
const latest = () => probe.current as Character

/** Holds the character like `App` does, showing the summary once the step is confirmed. */
function Harness({ rng = seededRng(7) }: { rng?: Rng }) {
  const [character, setCharacter] = useState(() =>
    applyClass(createCharacter({ id: 'c1' }, constantRng(0.45)), 'worker'),
  )
  const [done, setDone] = useState(false)
  useEffect(() => {
    probe.current = character
  }, [character])
  if (done) return <AttributeSummary character={character} onBack={() => setDone(false)} />
  return (
    <PersonalDetailsStep
      character={character}
      onChangeName={(name) => setCharacter((c) => setName(c, name))}
      onChangePronouns={(pronouns) => setCharacter((c) => setPronouns(c, pronouns))}
      onRandomizePronouns={() => setCharacter((c) => rollPronouns(c, rng))}
      onConfirm={() => {
        setCharacter(finalizePersonalDetails)
        setDone(true)
      }}
      onBack={() => {}}
    />
  )
}

const nameField = () => screen.getByRole('textbox', { name: 'Character Name' }) as HTMLInputElement
const pronounsField = () => screen.getByRole('textbox', { name: 'Pronouns' }) as HTMLInputElement
const confirm = () => screen.getByRole('button', { name: 'Confirm' }) as HTMLButtonElement
const type = (field: HTMLInputElement, value: string) => fireEvent.change(field, { target: { value } })

/** The value (definition) shown for a summary label (term). */
function summaryValue(label: string) {
  const index = screen.getAllByRole('term').findIndex((term) => term.textContent === label)
  return screen.getAllByRole('definition')[index]?.textContent
}

describe('PersonalDetailsStep', () => {
  it('updates the character as the name and pronouns are typed', () => {
    render(<Harness />)
    type(nameField(), 'Wren')
    type(pronounsField(), 'xe / xem')

    expect(latest()).toMatchObject({ name: 'Wren', pronouns: 'xe / xem' })
    expect(nameField().value).toBe('Wren')
    expect(pronounsField().value).toBe('xe / xem')
  })

  it('offers no way to randomize the name', () => {
    render(<Harness />)
    expect(screen.getAllByRole('button', { name: 'Randomize' })).toHaveLength(1)
  })

  it('blocks completion until the name is non-blank', () => {
    render(<Harness />)
    expect(confirm().disabled).toBe(true)

    type(nameField(), '   ')
    expect(confirm().disabled).toBe(true)
    fireEvent.submit(nameField())
    expect(screen.queryByRole('definition')).toBeNull()

    type(nameField(), 'Wren')
    expect(confirm().disabled).toBe(false)

    type(nameField(), '')
    expect(confirm().disabled).toBe(true)
  })

  it('fills Pronouns with a preset when Randomize is clicked', () => {
    render(<Harness />)
    type(pronounsField(), 'custom')
    for (let i = 0; i < 10; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: 'Randomize' }))
      expect(PRONOUN_PRESETS).toContain(pronounsField().value)
      expect(latest().pronouns).toBe(pronounsField().value)
    }
  })

  it('carries the name and pronouns through to the summary', () => {
    render(<Harness />)
    type(nameField(), '  Wren Ashby ')
    type(pronounsField(), 'SHE / THEY')
    fireEvent.click(confirm())

    expect(summaryValue('Name')).toBe('Wren Ashby')
    expect(summaryValue('Pronouns')).toBe('SHE / THEY')
  })

  it('shows a dash in the summary when pronouns are left blank', () => {
    render(<Harness />)
    type(nameField(), 'Wren')
    fireEvent.click(confirm())

    expect(summaryValue('Name')).toBe('Wren')
    expect(summaryValue('Pronouns')).toBe('—')
  })
})
