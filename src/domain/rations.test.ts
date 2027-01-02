import { describe, expect, it } from 'vitest'
import { createCharacterFromBase } from './creation'
import { setRations } from './rations'

const withRations = (rations: number) => ({
  ...createCharacterFromBase(
    { id: 't' },
    { strength: 30, intellect: 30, will: 30 },
    { body: 25, mind: 25, spirit: 25 },
  ),
  rations,
})

describe('setRations', () => {
  it.each([
    [5, 12, 12],
    [5, 0, 0],
    [5, -4, 0],
    [0, 1, 1],
  ])('changes %i to %i as %i, changing nothing else', (rations, value, expected) => {
    const character = withRations(rations)
    expect(setRations(character, value)).toEqual({ ...character, rations: expected })
    expect(character.rations).toBe(rations)
  })

  it.each([5, 1.5, NaN, Infinity])('returns the same character for %d', (value) => {
    const character = withRations(5)
    expect(setRations(character, value)).toBe(character)
  })

  it('returns the same character when a negative value is raised to the current 0', () => {
    const character = withRations(0)
    expect(setRations(character, -1)).toBe(character)
  })
})
