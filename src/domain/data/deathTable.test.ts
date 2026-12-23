import { describe, expect, it } from 'vitest'
import { DEATH_TABLE, lookupDeathTable } from './deathTable'

describe('DEATH_TABLE', () => {
  it('covers 0–74 in ascending order with no gaps or overlaps', () => {
    const covered = DEATH_TABLE.flatMap(({ min, max }) => Array.from({ length: max - min + 1 }, (_, i) => min + i))
    expect(covered).toEqual(Array.from({ length: 75 }, (_, i) => i))
  })
})

describe('lookupDeathTable', () => {
  it.each([
    [0, 'Rebirth'],
    [1, 'Scratch'],
    [2, 'Scratch'],
    [3, 'Teeth'],
    [38, 'Your Lies'],
    [39, 'Your Lies'],
    [63, 'Right Arm'],
    [64, 'Left Femur'],
    [65, 'Left Femur'],
    [66, 'Cheat Death'],
    [74, 'Spontaneous Explosion'],
  ])('maps %i to %s', (roll, price) => {
    expect(lookupDeathTable(roll).price).toBe(price)
  })

  it('clamps rolls outside the table to its first and last rows', () => {
    expect(lookupDeathTable(75).price).toBe('Spontaneous Explosion')
    expect(lookupDeathTable(98).price).toBe('Spontaneous Explosion')
    expect(lookupDeathTable(-1).price).toBe('Rebirth')
  })
})
