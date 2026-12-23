/**
 * Editing a saved character's numeric fields (docs/SPEC.md §7): integer
 * validation, bounds, and the Strength → Health and maximum → current couplings.
 */
import { SAVE_KEYS, STAT_KEYS } from './creation'
import type { Character, Pool, SaveKey, StatKey } from './types'

export type VitalField = 'currentHealth' | 'maxHealth' | 'currentHope' | 'maxHope'
export type NumericField = StatKey | SaveKey | VitalField

export const MIN_NUMERIC_FIELD_VALUE = 0

/** A typed whole number (bounds are applied by `setNumericField`), or `null` if it is not one. */
export function parseIntegerEntry(raw: string): number | null {
  const text = raw.trim()
  if (!/^-?\d+$/.test(text)) return null
  const value = Number(text)
  return Number.isSafeInteger(value) ? value : null
}

const isStat = (field: NumericField): field is StatKey => (STAT_KEYS as readonly string[]).includes(field)
const isSave = (field: NumericField): field is SaveKey => (SAVE_KEYS as readonly string[]).includes(field)

const withCurrent = ({ max }: Pool, value: number): Pool => ({ current: Math.min(value, max), max })
const withMax = ({ current }: Pool, max: number): Pool => ({ current: Math.min(current, max), max })

export function getNumericField(character: Character, field: NumericField): number {
  if (isStat(field)) return character.stats[field]
  if (isSave(field)) return character.saves[field]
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

function applyNumericField(character: Character, field: NumericField, value: number): Character {
  if (isStat(field)) {
    const stats = { ...character.stats, [field]: value }
    return field === 'strength'
      ? { ...character, stats, health: withMax(character.health, value) }
      : { ...character, stats }
  }
  if (isSave(field)) return { ...character, saves: { ...character.saves, [field]: value } }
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
 * already holds it (so re-entering Strength keeps a separately edited maximum Health).
 *
 * `baseStats` / `baseSaves` keep the original rolls.
 */
export function setNumericField(character: Character, field: NumericField, value: number): Character {
  if (!Number.isSafeInteger(value)) return character
  const next = applyNumericField(character, field, Math.max(MIN_NUMERIC_FIELD_VALUE, value))
  return getNumericField(next, field) === getNumericField(character, field) ? character : next
}
