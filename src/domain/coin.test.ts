import { describe, expect, it } from 'vitest'
import { MAX_COIN, adjustCoin } from './coin'
import { createCharacterFromBase } from './creation'

const withCoin = (coin: number) => ({
  ...createCharacterFromBase(
    { id: 't' },
    { strength: 30, intellect: 30, will: 30 },
    { body: 25, mind: 25, spirit: 25 },
  ),
  coin,
})

describe('adjustCoin', () => {
  it.each([
    [100, 23, 123],
    [100, -40, 60],
    [10, -25, -15],
    [-99, 100, 1],
    [MAX_COIN - 1, 1, MAX_COIN],
    [MAX_COIN - 1, 2, MAX_COIN],
    [1 - MAX_COIN, -2, -MAX_COIN],
    [5, Number.MAX_SAFE_INTEGER, MAX_COIN],
    [MAX_COIN, -1, MAX_COIN - 1],
  ])('takes %i by %i to %i, changing nothing else', (coin, delta, expected) => {
    const character = withCoin(coin)
    expect(adjustCoin(character, delta)).toEqual({ ...character, coin: expected })
    expect(character.coin).toBe(coin)
  })

  it.each([0, -0, 1.5, NaN, Infinity])('returns the same character for %d', (delta) => {
    const character = withCoin(5)
    expect(adjustCoin(character, delta)).toBe(character)
  })

  it.each([1, -1])('returns the same character when already at the limit (direction %i)', (sign) => {
    const character = withCoin(sign * MAX_COIN)
    expect(adjustCoin(character, sign)).toBe(character)
  })
})
