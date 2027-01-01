import { describe, expect, it } from 'vitest'
import { createCharacterFromBase } from './creation'
import { type FlavorField, FLAVOR_TABLES, getFlavorEntry, setFlavorField } from './flavorFields'

const FIELDS: readonly FlavorField[] = ['cloak', 'brooch', 'trinket']
const unset = createCharacterFromBase(
  { id: 't' },
  { strength: 30, intellect: 30, will: 30 },
  { body: 25, mind: 25, spirit: 25 },
)

describe.each(FIELDS)('setFlavorField (%s)', (field) => {
  const table = FLAVOR_TABLES[field]

  it('sets every table entry, replacing the previous one', () => {
    expect(getFlavorEntry(unset, field)).toBeNull()
    let character = unset
    for (const entry of table) {
      character = setFlavorField(character, field, entry.index)
      expect(getFlavorEntry(character, field)).toBe(entry)
    }
  })

  it('changes no other field and does not mutate the character', () => {
    const before = structuredClone(unset)
    const next = setFlavorField(unset, field, 3)
    expect(unset).toEqual(before)
    for (const other of FIELDS.filter((f) => f !== field)) expect(getFlavorEntry(next, other)).toBeNull()
  })

  it('returns the same character when nothing changes', () => {
    const character = setFlavorField(unset, field, 3)
    for (const index of [3, -1, 1.5, table.length]) expect(setFlavorField(character, field, index)).toBe(character)
  })
})
