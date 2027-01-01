/**
 * Editing a saved character's Cloak, Brooch and Trinket (docs/SPEC.md §7). Any table
 * entry may be picked here; creation uses the roll functions in `creation.ts` instead.
 */
import { BROOCHES, CLOAK_COLORS, TRINKETS } from './data/flavor'
import type { Character, TableEntry } from './types'

export type FlavorField = 'cloak' | 'brooch' | 'trinket'

/** Every possible value per field, in table order. */
export const FLAVOR_TABLES: Readonly<Record<FlavorField, readonly TableEntry[]>> = {
  cloak: CLOAK_COLORS,
  brooch: BROOCHES,
  trinket: TRINKETS,
}

/** The character's entry in the field's table, or `null` until chosen or rolled. */
export function getFlavorEntry(character: Character, field: FlavorField): TableEntry | null {
  switch (field) {
    case 'cloak':
      return CLOAK_COLORS.find(({ title }) => title === character.cloakColor) ?? null
    case 'brooch':
      return character.broochIndex === null ? null : BROOCHES[character.broochIndex]
    case 'trinket':
      return character.trinketIndex === null ? null : TRINKETS[character.trinketIndex]
  }
}

/**
 * Sets one field to the table entry at `index`, as a new character. Returns the
 * same `character` when nothing changes: there is no such entry, or the field
 * already holds it.
 */
export function setFlavorField(character: Character, field: FlavorField, index: number): Character {
  const entry = FLAVOR_TABLES[field][index]
  if (!entry || entry === getFlavorEntry(character, field)) return character
  switch (field) {
    case 'cloak':
      return { ...character, cloakColor: CLOAK_COLORS[index].title }
    case 'brooch':
      return { ...character, broochIndex: index }
    case 'trinket':
      return { ...character, trinketIndex: index }
  }
}
