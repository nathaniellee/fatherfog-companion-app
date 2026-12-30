/**
 * Editing a saved character's Vitals (docs/SPEC.md §7): integer validation,
 * bounds, and the maximum → current coupling.
 */
import type { Character, Pool } from './types'

export type VitalField = 'currentHealth' | 'maxHealth' | 'currentHope' | 'maxHope'

export const MIN_NUMERIC_FIELD_VALUE = 0

/** A typed whole number (bounds are applied by `setNumericField`), or `null` if it is not one. */
export function parseIntegerEntry(raw: string): number | null {
  const text = raw.trim()
  if (!/^-?\d+$/.test(text)) return null
  const value = Number(text)
  return Number.isSafeInteger(value) ? value : null
}

const withCurrent = ({ max }: Pool, value: number): Pool => ({ current: Math.min(value, max), max })
const withMax = ({ current }: Pool, max: number): Pool => ({ current: Math.min(current, max), max })

export function getNumericField(character: Character, field: VitalField): number {
  switch (field) {
    case 'currentHealth':
      return character.health.current
    case 'maxHealth':
      return character.health.max
    case 'currentHope':
      return character.hope.current
    case 'maxHope':
      return character.hope.max
  }
}

function applyNumericField(character: Character, field: VitalField, value: number): Character {
  switch (field) {
    case 'currentHealth':
      return { ...character, health: withCurrent(character.health, value) }
    case 'maxHealth':
      return { ...character, health: withMax(character.health, value) }
    case 'currentHope':
      return { ...character, hope: withCurrent(character.hope, value) }
    case 'maxHope':
      return { ...character, hope: withMax(character.hope, value) }
  }
}

/**
 * Sets one field, clamped to its bounds, as a new character. Returns the same
 * `character` when nothing changes: `value` is not an integer, or the field
 * already holds it.
 */
export function setNumericField(character: Character, field: VitalField, value: number): Character {
  if (!Number.isSafeInteger(value)) return character
  const next = applyNumericField(character, field, Math.max(MIN_NUMERIC_FIELD_VALUE, value))
  return getNumericField(next, field) === getNumericField(character, field) ? character : next
}
