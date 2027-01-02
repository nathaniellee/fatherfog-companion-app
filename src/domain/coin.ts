/** Adjusting a saved character's Coin. */
import type { Character } from './types'

/** Furthest the balance can be from zero, in either direction. */
export const MAX_COIN = 999_999

/**
 * Adds `delta` (negative to subtract) to the character's coin, as a new character.
 * The balance may go below zero, and is clamped to between `-MAX_COIN` and `MAX_COIN`.
 * Returns the same `character` when nothing changes: `delta` is zero or not an integer,
 * or the balance is already at the limit it would move towards.
 */
export function adjustCoin(character: Character, delta: number): Character {
  if (!Number.isInteger(delta) || delta === 0) return character
  const coin = Math.max(-MAX_COIN, Math.min(MAX_COIN, character.coin + delta))
  if (coin === character.coin) return character
  return { ...character, coin }
}
