import { describe, expect, it } from 'vitest'
import { applyClass, createCharacter } from './creation'
import {
  bitOfHopeLoss,
  formatD100,
  isCritical,
  isSuccess,
  performRoll,
  resolveOutcome,
  rollD100,
  rollD100Dice,
  selectDie,
  targetNumber,
} from './roll'
import { constantRng, indicesRng, seededRng } from './testing/rng'
import type { Character } from './types'

/** Base stats 30, saves 25; Worker adds Strength +10 and every save +5. */
const worker = (): Character => applyClass(createCharacter({ id: 'c1', name: 'Wren' }, constantRng(0.45)), 'worker')

describe('rollD100', () => {
  it('reads the die as 00–99', () => {
    expect(rollD100(constantRng(0))).toBe(0)
    expect(rollD100(constantRng(0.999999))).toBe(99)
    const rng = seededRng(7)
    for (let i = 0; i < 500; i += 1) {
      const roll = rollD100(rng)
      expect(roll).toBeGreaterThanOrEqual(0)
      expect(roll).toBeLessThanOrEqual(99)
    }
  })
})

describe('rollD100Dice / selectDie', () => {
  it('rolls one die normally and two with advantage or disadvantage', () => {
    expect(rollD100Dice('none', indicesRng([42, 7]))).toEqual([42])
    expect(rollD100Dice('advantage', indicesRng([42, 7]))).toEqual([42, 7])
    expect(rollD100Dice('disadvantage', indicesRng([42, 7]))).toEqual([42, 7])
  })

  it('takes the lowest with advantage and the highest with disadvantage', () => {
    expect(selectDie([42, 7], 'advantage')).toBe(7)
    expect(selectDie([42, 7], 'disadvantage')).toBe(42)
    expect(selectDie([42], 'none')).toBe(42)
  })
})

describe('resolution', () => {
  it('succeeds below the target and fails at or above it', () => {
    expect(isSuccess(39, 40)).toBe(true)
    expect(isSuccess(40, 40)).toBe(false)
    expect(isSuccess(41, 40)).toBe(false)
  })

  it('always succeeds on 00 and always fails on 99', () => {
    expect(isSuccess(0, 0)).toBe(true)
    expect(isSuccess(99, 150)).toBe(false)
  })

  it('flags doubles as critical', () => {
    for (let d = 0; d <= 9; d += 1) expect(isCritical(d * 11)).toBe(true)
    expect(isCritical(10)).toBe(false)
    expect(isCritical(4)).toBe(false)
  })

  it('combines success and critical into an outcome', () => {
    expect(resolveOutcome(22, 40)).toBe('criticalSuccess')
    expect(resolveOutcome(23, 40)).toBe('success')
    expect(resolveOutcome(41, 40)).toBe('failure')
    expect(resolveOutcome(44, 40)).toBe('criticalFailure')
    expect(resolveOutcome(0, 0)).toBe('criticalSuccess')
    expect(resolveOutcome(99, 150)).toBe('criticalFailure')
  })
})

describe('targetNumber / performRoll', () => {
  it('adds the selected skill bonus to the stat', () => {
    const c = worker()
    expect(targetNumber(c, { kind: 'stat', stat: 'strength', modifier: 'none' })).toBe(40)
    expect(
      targetNumber(c, {
        kind: 'stat',
        stat: 'intellect',
        modifier: 'none',
        skill: { skillId: 'Athletics', source: 'purchase' },
      }),
    ).toBe(40)
  })

  it('rolls against the target without changing the character', () => {
    const c = worker()
    const before = structuredClone(c)
    const result = performRoll(c, { kind: 'stat', stat: 'strength', modifier: 'advantage' }, indicesRng([55, 33]))
    expect(result).toMatchObject({ dice: [55, 33], roll: 33, targetNumber: 40, outcome: 'criticalSuccess' })
    expect(c).toEqual(before)
  })
})

describe('display helpers', () => {
  it('formats rolls as two digits', () => {
    expect(formatD100(0)).toBe('00')
    expect(formatD100(4)).toBe('04')
    expect(formatD100(42)).toBe('42')
  })

  it('computes Bit of Hope loss from the ones digit', () => {
    expect(bitOfHopeLoss(47)).toBe(7)
    expect(bitOfHopeLoss(90)).toBe(0)
  })
})
