// @vitest-environment jsdom
import { useEffect, useState } from 'react'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import {
  applyClass,
  applyCoinStory,
  applyLegacyArtifact,
  createCharacter,
  selectClassSkillChoice,
} from '../../domain/creation'
import { togglePurchasedSkill } from '../../domain/skillTree'
import { constantRng } from '../../domain/testing/rng'
import type { Character } from '../../domain/types'
import { SkillsStep } from '../SkillsStep'

afterEach(cleanup)

const probe: { current: Character | null } = { current: null }
const latest = () => probe.current as Character

function Harness({ initial }: { initial: Character }) {
  const [character, setCharacter] = useState(initial)
  useEffect(() => {
    probe.current = character
  }, [character])
  return (
    <SkillsStep
      character={character}
      onSelectChoice={(i, id) => setCharacter((c) => selectClassSkillChoice(c, i, id))}
      onToggleSkill={(id) => setCharacter((c) => togglePurchasedSkill(c, id))}
      onConfirm={() => {}}
      onBack={() => {}}
    />
  )
}

/** Hunter with Coin Story 2 (Hiding) and Legacy Artifact 31 (Cooking). */
const granted = () =>
  applyLegacyArtifact(
    applyCoinStory(applyClass(createCharacter({ id: 'c1' }, constantRng(0.45)), 'hunter'), 2),
    31,
  )

const checkbox = (name: RegExp) => screen.getByRole('checkbox', { name }) as HTMLInputElement

describe('SkillsStep with Coin Story / Legacy Artifact skills', () => {
  it('shows granted skills as already acquired and locks them in Buy Skills', () => {
    render(<Harness initial={granted()} />)
    expect(screen.getByRole('heading', { name: 'Coin Story & Legacy Skills' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Buy Skills' }))
    for (const name of [/^Hiding/, /^Cooking/]) {
      expect(checkbox(name).checked).toBe(true)
      expect(checkbox(name).disabled).toBe(true)
    }
  })

  it('cannot buy a granted skill again', () => {
    const initial = granted()
    render(<Harness initial={initial} />)
    fireEvent.click(screen.getByRole('button', { name: 'Buy Skills' }))
    fireEvent.click(checkbox(/^Hiding/))
    fireEvent.click(checkbox(/^Cooking/))

    expect(latest().skills).toEqual(initial.skills)
    expect(latest().skills.filter((s) => s.skillId === 'Hiding')).toHaveLength(1)
  })

  it('shows the Skill Point balance in the Buy Skills header and updates it on purchase', () => {
    render(<Harness initial={granted()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Buy Skills' }))

    const header = screen.getByRole('heading', { name: 'Buy Skills' }).closest('header') as HTMLElement
    const balance = within(header).getByRole('status')
    expect(balance.getAttribute('aria-label')).toBe('5 of 5 Skill Points available')

    fireEvent.click(checkbox(/^Fishing/))
    expect(balance.getAttribute('aria-label')).toBe('0 of 5 Skill Points available')
  })

  it('choosing the granted skill as a class skill turns it into +5 Skill Points', () => {
    render(<Harness initial={granted()} />)
    expect(screen.getByRole('status').getAttribute('aria-label')).toBe('5 of 5 Skill Points available')

    fireEvent.click(screen.getByRole('radio', { name: 'Hiding' }))

    expect(latest().skills.filter((s) => s.skillId === 'Hiding')).toEqual([
      { skillId: 'Hiding', source: 'classChoice' },
    ])
    expect(screen.getByRole('status').getAttribute('aria-label')).toBe('10 of 10 Skill Points available')
  })
})
