/** Changing a saved character's Rations. */
import type { Character } from './types'

export const MIN_RATIONS = 0

/**
 * Sets the character's rations, raised to `MIN_RATIONS` if below it, as a new character.
 * Returns the same `character` when nothing changes: `value` is not an integer, or is
 * already the number of rations.
 */
export function setRations(character: Character, value: number): Character {
  if (!Number.isSafeInteger(value)) return character
  const rations = Math.max(MIN_RATIONS, value)
  return rations === character.rations ? character : { ...character, rations }
}
