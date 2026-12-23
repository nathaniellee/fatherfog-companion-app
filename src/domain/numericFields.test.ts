import { describe, expect, it } from 'vitest'
import { applyClass, createCharacter } from './creation'
import { type NumericField, getNumericField, parseIntegerEntry, setNumericField } from './numericFields'
import { constantRng } from './testing/rng'
import type { Character } from './types'

const FIELDS: readonly NumericField[] = [
  'strength', 'intellect', 'will',
  'body', 'mind', 'spirit',
  'currentHealth', 'maxHealth', 'currentHope', 'maxHope',
]

const character = (overrides: Partial<Character> = {}): Character => ({
  ...applyClass(createCharacter({ id: 'c1' }, constantRng(0.45)), 'worker'),
  stats: { strength: 40, intellect: 30, will: 30 },
  saves: { body: 25, mind: 25, spirit: 25 },
  health: { current: 35, max: 40 },
  hope: { current: 90, max: 100 },
  ...overrides,
})

describe('setNumericField', () => {
  it.each(FIELDS)('sets %s on a new character without mutating the input', (field) => {
    const before = character()
    const snapshot = structuredClone(before)
    const after = setNumericField(before, field, 12)
    expect(getNumericField(after, field)).toBe(12)
    expect(after).not.toBe(before)
    expect(before).toEqual(snapshot)
  })

  it.each(FIELDS)('floors %s at 0', (field) => {
    expect(getNumericField(setNumericField(character(), field, -5), field)).toBe(0)
  })

  it.each(FIELDS)('ignores non-integer values for %s', (field) => {
    const before = character()
    for (const value of [1.5, NaN, Infinity, -Infinity, '12' as unknown as number]) {
      expect(setNumericField(before, field, value)).toBe(before)
    }
  })

  it.each(['intellect', 'will', 'body', 'mind', 'spirit'] as const)('leaves the vitals alone when %s changes', (field) => {
    const { health, hope } = character()
    expect(setNumericField(character(), field, 1)).toMatchObject({ health, hope })
  })

  it('caps current values at their maximum', () => {
    expect(setNumericField(character(), 'currentHealth', 99).health).toEqual({ current: 40, max: 40 })
    expect(setNumericField(character(), 'currentHope', 999).hope).toEqual({ current: 100, max: 100 })
  })

  it('lowers the current value with its maximum, but never raises it', () => {
    expect(setNumericField(character(), 'maxHealth', 20).health).toEqual({ current: 20, max: 20 })
    expect(setNumericField(character(), 'maxHealth', 60).health).toEqual({ current: 35, max: 60 })
    expect(setNumericField(character(), 'maxHope', 50).hope).toEqual({ current: 50, max: 50 })
    expect(setNumericField(character(), 'maxHope', 120).hope).toEqual({ current: 90, max: 120 })
  })

  it('leaves Strength alone when maximum Health changes', () => {
    expect(setNumericField(character(), 'maxHealth', 20).stats.strength).toBe(40)
  })

  it('makes maximum Health follow Strength and caps current Health', () => {
    expect(setNumericField(character(), 'strength', 20).health).toEqual({ current: 20, max: 20 })
    expect(setNumericField(character(), 'strength', 55).health).toEqual({ current: 35, max: 55 })
    expect(setNumericField(character(), 'strength', -1).health).toEqual({ current: 0, max: 0 })
  })

  it('keeps a separately edited maximum Health when Strength is unchanged', () => {
    const before = character({ health: { current: 35, max: 50 } })
    expect(setNumericField(before, 'strength', 40)).toBe(before)
  })
})

describe('parseIntegerEntry', () => {
  it('reads whole numbers', () => {
    expect(parseIntegerEntry('0')).toBe(0)
    expect(parseIntegerEntry(' 42 ')).toBe(42)
    expect(parseIntegerEntry('-3')).toBe(-3)
  })

  it.each(['', '  ', '1.5', '1e2', '0x10', 'abc', '4a', '-', '99999999999999999999'])('rejects %j', (raw) => {
    expect(parseIntegerEntry(raw)).toBeNull()
  })
})
