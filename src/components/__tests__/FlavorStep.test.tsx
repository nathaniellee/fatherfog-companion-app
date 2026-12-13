// @vitest-environment jsdom
import { useEffect, useState } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import {
  applyClass,
  createCharacter,
  rollBrooch,
  rollCloakColor,
  rollCoinStory,
  rollLegacyArtifact,
  rollTrinket,
  selectCloakColor,
  setLegacyArtifactRevealed,
} from '../../domain/creation'
import { constantRng, indicesRng } from '../../domain/testing/rng'
import type { Character, ClassId, Rng } from '../../domain/types'
import { FlavorStep, LEGACY_OPT_IN_LABEL, REVEAL_LABEL } from '../FlavorStep'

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
      onRollLegacyArtifact={() => roll(rollLegacyArtifact)}
      onSetLegacyRevealed={(revealed) => setCharacter((c) => setLegacyArtifactRevealed(c, revealed))}
      onConfirm={() => {}}
      onBack={() => {}}
    />
  )
}

const button = (name: string | RegExp) => screen.getByRole('button', { name }) as HTMLButtonElement
const rollButtons = () => screen.getAllByRole('button', { name: 'Roll d100' })

describe('FlavorStep', () => {
  it('offers manual choice only for the cloak; brooch, trinket and Coin Story are roll-only', () => {
    render(<Harness classId="worker" rng={indicesRng([12])} />)
    expect(screen.getAllByRole('radio')).toHaveLength(10)
    fireEvent.click(screen.getByRole('radio', { name: 'Purple' }))
    expect(latest().cloakColor).toBe('Purple')
    expect(rollButtons()).toHaveLength(3)
  })

  it('enables Confirm once cloak, brooch, trinket and Coin Story are rolled', () => {
    render(<Harness classId="worker" rng={indicesRng([0])} />)
    expect(button('Confirm').disabled).toBe(true)

    fireEvent.click(button('Roll d10'))
    for (let i = 0; i < 3; i++) fireEvent.click(rollButtons()[0])

    expect(latest()).toMatchObject({ cloakColor: 'Black', broochIndex: 0, trinketIndex: 0, coinStoryIndex: 0 })
    expect(button('Confirm').disabled).toBe(false)
  })

  it('explains the +5 Skill Point credit when the Coin Story duplicates a class skill', () => {
    render(<Harness classId="worker" rng={indicesRng([10])} />)
    for (let i = 0; i < 3; i++) fireEvent.click(rollButtons()[0])
    expect(latest().skillPoints).toBe(15)
    expect(screen.getByText(/already grants Tinkering: \+5 Skill Points/)).toBeTruthy()
  })

  it('keeps the Legacy Artifact out of the page until revealed', () => {
    render(<Harness classId="worker" rng={indicesRng([31])} />)
    fireEvent.click(button(LEGACY_OPT_IN_LABEL))

    expect(latest().legacyArtifact).toEqual({ index: 31, isSecret: true, revealed: false })
    expect(screen.queryByText(/Gran Gran's Grimoire/)).toBeNull()
    expect(screen.queryByText(/Cooking/)).toBeNull()

    fireEvent.click(button(REVEAL_LABEL))
    expect(screen.getByText(/Gran Gran's Grimoire/)).toBeTruthy()
    expect(latest().legacyArtifact?.revealed).toBe(true)

    fireEvent.click(button('Hide (Secret)'))
    expect(screen.queryByText(/Gran Gran's Grimoire/)).toBeNull()
  })

  it('each d100 roll is final: its Roll button disappears and the result sticks', () => {
    render(<Harness classId="worker" rng={indicesRng([5, 40])} />)
    for (let i = 0; i < 3; i++) fireEvent.click(rollButtons()[0])
    fireEvent.click(button(LEGACY_OPT_IN_LABEL))

    expect(screen.queryByRole('button', { name: /Roll d100/ })).toBeNull()
    expect(screen.queryByRole('button', { name: LEGACY_OPT_IN_LABEL })).toBeNull()
    expect(screen.queryByRole('button', { name: /Remove/ })).toBeNull()
    expect(latest()).toMatchObject({
      broochIndex: 5,
      trinketIndex: 40,
      coinStoryIndex: 5,
      legacyArtifact: { index: 40 },
    })
  })
})
