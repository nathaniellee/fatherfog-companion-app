import { describe, expect, it } from 'vitest'
import { DESPAIR_TABLE, lookupDespairResult } from './despairTable'

describe('DESPAIR_TABLE', () => {
  it('covers 0–99 in ascending order with no gaps or overlaps', () => {
    const covered = DESPAIR_TABLE.flatMap(({ min, max }) => Array.from({ length: max - min + 1 }, (_, i) => min + i))
    expect(covered).toEqual(Array.from({ length: 100 }, (_, i) => i))
  })
})

describe('lookupDespairResult', () => {
  it.each([
    [0, 'The Fog Within'],
    [1, 'A Heart Without Hope'],
    [6, 'Fog Mind'],
    [7, "This Isn't Me"],
    [17, "This Isn't Me"],
    [18, 'Spontaneous Embrace'],
    [71, 'False Literacy'],
    [72, 'False Literacy'],
    [73, 'Independence'],
    [98, 'Triumph'],
    [99, 'Overwhelming Despair'],
  ])('maps %i to %s', (roll, name) => {
    expect(lookupDespairResult(roll).name).toBe(name)
  })

  it('clamps rolls outside the table to its first and last rows', () => {
    expect(lookupDespairResult(-1).name).toBe('The Fog Within')
    expect(lookupDespairResult(100).name).toBe('Overwhelming Despair')
  })
})
